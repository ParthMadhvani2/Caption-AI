import { NextRequest, NextResponse } from 'next/server';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { writeFile, unlink, mkdir } from 'fs/promises';
import { join } from 'path';
import { tmpdir } from 'os';
import { CaptionData, CaptionStyle } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const videoFile = formData.get('video') as File;
    const captionsJson = formData.get('captions') as string;
    const style = formData.get('style') as CaptionStyle;

    if (!videoFile || !captionsJson) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const captions: CaptionData[] = JSON.parse(captionsJson);

    // Save video file temporarily
    const bytes = await videoFile.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const tempDir = join(tmpdir(), `remotion-${Date.now()}`);
    await mkdir(tempDir, { recursive: true });
    
    const videoPath = join(tempDir, videoFile.name);
    await writeFile(videoPath, buffer);

    // Create render configuration
    const renderConfig = {
      videoPath,
      captions,
      style,
      outputPath: join(tempDir, 'output.mp4'),
    };

    return NextResponse.json({
      message: 'Render configuration prepared',
      instructions: {
        local: 'To render locally, use the downloaded config file with: yarn render',
        production: 'For production rendering, set up Remotion Lambda or a rendering service',
      },
      config: {
        videoFileName: videoFile.name,
        captionsCount: captions.length,
        style,
      },
      note: 'Server-side rendering requires Remotion Lambda or a dedicated rendering infrastructure. The video file has been prepared for rendering.',
    });
  } catch (error) {
    console.error('Error preparing video render:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to prepare video render',
      },
      { status: 500 }
    );
  }
}

