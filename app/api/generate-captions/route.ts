import { NextRequest, NextResponse } from 'next/server';
import { AssemblyAI } from 'assemblyai';
import { writeFile, unlink } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { CaptionData } from '@/types';

const requestCounts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 10; // requests per minute
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = requestCounts.get(ip);

  if (!record || now > record.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= RATE_LIMIT) {
    return false;
  }

  record.count++;
  return true;
}

export async function POST(request: NextRequest) {
  const ASSEMBLYAI_API_KEY = process.env.ASSEMBLYAI_API_KEY;

  if (!ASSEMBLYAI_API_KEY) {
    return NextResponse.json(
      { error: 'ASSEMBLYAI_API_KEY is not set in environment variables' },
      { status: 500 }
    );
  }

  // Rate limiting
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Rate limit exceeded. Please try again later.' },
      { status: 429 }
    );
  }

  const client = new AssemblyAI({
    apiKey: ASSEMBLYAI_API_KEY,
  });

  let tempPath: string | null = null;

  try {
    const formData = await request.formData();
    const videoFile = formData.get('video') as File;

    if (!videoFile) {
      return NextResponse.json(
        { error: 'No video file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    if (!videoFile.type.includes('mp4')) {
      return NextResponse.json(
        { error: 'Only MP4 files are supported' },
        { status: 400 }
      );
    }

    // Validate file size (100MB max)
    if (videoFile.size > 100 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 100MB' },
        { status: 400 }
      );
    }

    // Save file temporarily
    const bytes = await videoFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    tempPath = join(tmpdir(), `video-${Date.now()}-${Math.random().toString(36).substring(7)}.mp4`);
    
    try {
      await writeFile(tempPath, buffer);
    } catch (writeError) {
      console.error('File write error:', writeError);
      return NextResponse.json(
        { error: `Failed to save temporary file: ${writeError instanceof Error ? writeError.message : 'Unknown error'}` },
        { status: 500 }
      );
    }

    try {
      // Upload to AssemblyAI
      let uploadUrl: string;
      try {
        const uploadResponse = await (client as any).files.upload(tempPath);
        uploadUrl = typeof uploadResponse === 'string' ? uploadResponse : (uploadResponse as any).url;
      } catch (uploadError) {
        await unlink(tempPath).catch(() => {});
        console.error('Upload error:', uploadError);
        return NextResponse.json(
          { error: `Failed to upload file to AssemblyAI: ${uploadError instanceof Error ? uploadError.message : 'Unknown error'}` },
          { status: 500 }
        );
      }

      // Start transcription with word-level timestamps for karaoke
      let transcript;
      try {
        transcript = await client.transcripts.transcribe({
          audio: uploadUrl,
          language_detection: true,
          word_boost: ['Hindi', 'English'],
          speaker_labels: false,
        });
      } catch (transcribeError) {
        await unlink(tempPath).catch(() => {});
        console.error('Transcribe error:', transcribeError);
        return NextResponse.json(
          { error: `Failed to start transcription: ${transcribeError instanceof Error ? transcribeError.message : 'Unknown error'}` },
          { status: 500 }
        );
      }

      // Wait for transcription to complete
      let finalTranscript = transcript;
      const maxWaitTime = 300000; // 5 minutes max
      const startTime = Date.now();
      
      while (finalTranscript.status !== 'completed' && finalTranscript.status !== 'error') {
        if (Date.now() - startTime > maxWaitTime) {
          await unlink(tempPath).catch(() => {});
          return NextResponse.json(
            { error: 'Transcription timeout - please try again with a shorter video' },
            { status: 500 }
          );
        }
        
        await new Promise((resolve) => setTimeout(resolve, 2000));
        
        try {
          finalTranscript = await client.transcripts.get(finalTranscript.id);
        } catch (getError) {
          await unlink(tempPath).catch(() => {});
          console.error('Get transcript error:', getError);
          return NextResponse.json(
            { error: `Failed to get transcript status: ${getError instanceof Error ? getError.message : 'Unknown error'}` },
            { status: 500 }
          );
        }
      }

      // Clean up temp file
      await unlink(tempPath).catch(() => {});

      if (finalTranscript.status === 'error') {
        return NextResponse.json(
          { error: finalTranscript.error || 'Transcription failed' },
          { status: 500 }
        );
      }

      // Convert to caption format
      const captions: CaptionData[] = [];

      if (!finalTranscript.text && (!finalTranscript.words || finalTranscript.words.length === 0)) {
        return NextResponse.json(
          { error: 'No transcript text or words found in the response' },
          { status: 500 }
        );
      }

      if (finalTranscript.words && Array.isArray(finalTranscript.words) && finalTranscript.words.length > 0) {
        // Group words into sentences/phrases
        let currentSentence = '';
        let sentenceStart = finalTranscript.words[0].start || 0;
        let sentenceWords: { text: string; start: number; end: number }[] = [];

        for (let i = 0; i < finalTranscript.words.length; i++) {
          const word = finalTranscript.words[i];
          if (!word || !word.text) continue;
          
          currentSentence += word.text + ' ';
          const wordStart = (word.start || 0) / 1000; // Convert to seconds
          const wordEnd = (word.end || wordStart) / 1000;
          
          sentenceWords.push({
            text: word.text,
            start: wordStart,
            end: wordEnd,
          });

          // Create caption every ~3 seconds or at punctuation
          const duration = ((word.end || wordStart) - sentenceStart) / 1000;
          const hasPunctuation = /[.!?।]$/.test(word.text);

          if (duration >= 3 || hasPunctuation || i === finalTranscript.words.length - 1) {
            captions.push({
              text: currentSentence.trim(),
              start: sentenceStart / 1000,
              end: (word.end || wordStart) / 1000,
              words: sentenceWords,
            });

            currentSentence = '';
            sentenceWords = [];
            if (i < finalTranscript.words.length - 1 && finalTranscript.words[i + 1]) {
              sentenceStart = finalTranscript.words[i + 1].start || 0;
            }
          }
        }
      } else if (finalTranscript.text) {
        // Fallback: if no word-level timestamps, create captions from full text
        const sentences = finalTranscript.text.split(/[.!?।]\s+/).filter(s => s.trim().length > 0);
        const estimatedDuration = 10; // Default 10 seconds if we can't determine

        const timePerSentence = estimatedDuration / Math.max(sentences.length, 1);

        sentences.forEach((sentence, index) => {
          captions.push({
            text: sentence.trim(),
            start: index * timePerSentence,
            end: (index + 1) * timePerSentence,
          });
        });
      }

      if (captions.length === 0) {
        return NextResponse.json(
          { error: 'Failed to generate captions from transcript' },
          { status: 500 }
        );
      }

      return NextResponse.json({ captions }, { status: 200 });
    } catch (error) {
      // Clean up temp file on error
      if (tempPath) {
        await unlink(tempPath).catch(() => {});
      }

      throw error;
    }
  } catch (error) {
    console.error('Error generating captions:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Failed to generate captions',
      },
      { status: 500 }
    );
  }
}
