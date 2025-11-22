import { NextRequest, NextResponse } from 'next/server';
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

    return NextResponse.json(
      {
        message: 'Video export initiated',
        instructions: {
          local: 'Run: yarn render',
          note: 'For server-side rendering, set up Remotion Lambda or use a rendering service',
        },
        data: {
          captions,
          style,
          videoName: videoFile.name,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error exporting video:', error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : 'Failed to export video',
      },
      { status: 500 }
    );
  }
}

