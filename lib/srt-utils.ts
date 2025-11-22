import { CaptionData } from '@/types';

export function formatSRTTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const milliseconds = Math.floor((seconds % 1) * 1000);

  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')},${milliseconds
    .toString()
    .padStart(3, '0')}`;
}

export function captionsToSRT(captions: CaptionData[]): string {
  return captions
    .map((caption, index) => {
      return `${index + 1}\n${formatSRTTime(caption.start)} --> ${formatSRTTime(
        caption.end
      )}\n${caption.text}\n`;
    })
    .join('\n');
}

export function captionsToVTT(captions: CaptionData[]): string {
  const vttHeader = 'WEBVTT\n\n';
  const vttContent = captions
    .map((caption) => {
      return `${formatVTTTime(caption.start)} --> ${formatVTTTime(
        caption.end
      )}\n${caption.text}\n`;
    })
    .join('\n');

  return vttHeader + vttContent;
}

function formatVTTTime(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);
  const milliseconds = Math.floor((seconds % 1) * 1000);

  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${milliseconds
    .toString()
    .padStart(3, '0')}`;
}

export function parseSRT(srtContent: string): CaptionData[] {
  const blocks = srtContent.trim().split(/\n\s*\n/);
  const captions: CaptionData[] = [];

  for (const block of blocks) {
    const lines = block.trim().split('\n');
    if (lines.length < 3) continue;

    const timeLine = lines[1];
    const text = lines.slice(2).join(' ');

    const timeMatch = timeLine.match(
      /(\d{2}):(\d{2}):(\d{2}),(\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2}),(\d{3})/
    );

    if (timeMatch) {
      const start =
        parseInt(timeMatch[1]) * 3600 +
        parseInt(timeMatch[2]) * 60 +
        parseInt(timeMatch[3]) +
        parseInt(timeMatch[4]) / 1000;
      const end =
        parseInt(timeMatch[5]) * 3600 +
        parseInt(timeMatch[6]) * 60 +
        parseInt(timeMatch[7]) +
        parseInt(timeMatch[8]) / 1000;

      captions.push({
        text,
        start,
        end,
      });
    }
  }

  return captions;
}

