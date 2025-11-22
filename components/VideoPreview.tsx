'use client';

import { useState, useMemo, useCallback } from 'react';
import { Player } from '@remotion/player';
import { Download, Settings } from 'lucide-react';
import { CaptionData, CaptionStyle } from '@/types';
import { CaptionVideo } from '@/remotion/CaptionVideo';
import CaptionStyleSelector from './CaptionStyleSelector';
import VideoExporter from './VideoExporter';
import CaptionFileExporter from './CaptionFileExporter';

interface VideoPreviewProps {
  videoUrl: string;
  captions: CaptionData[];
  selectedStyle: CaptionStyle;
  onStyleChange: (style: CaptionStyle) => void;
  videoFile: File;
}

export default function VideoPreview({
  videoUrl,
  captions,
  selectedStyle,
  onStyleChange,
  videoFile,
}: VideoPreviewProps) {
  const [isExporting, setIsExporting] = useState(false);

  const videoDuration = useMemo(() => {
    if (captions.length === 0) return 10;
    return Math.max(...captions.map((c) => c.end)) + 2;
  }, [captions]);

  const inputProps = useMemo(
    () => ({
      videoUrl,
      captions,
      style: selectedStyle,
    }),
    [videoUrl, captions, selectedStyle]
  );

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4 sm:p-6 space-y-4 sm:space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Preview & Export
        </h2>
      </div>

      {captions.length === 0 ? (
        <div className="aspect-video bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
          <p className="text-gray-500 dark:text-gray-400">
            Generate captions to see preview
          </p>
        </div>
      ) : (
        <>
          <div className="bg-black rounded-lg overflow-hidden">
            <Player
              component={CaptionVideo as any}
              durationInFrames={Math.ceil(videoDuration * 30)}
              compositionWidth={1920}
              compositionHeight={1080}
              fps={30}
              controls
              inputProps={inputProps}
              style={{
                width: '100%',
                maxWidth: '100%',
              }}
              loop
              clickToPlay
              doubleClickToFullscreen
            />
          </div>

          <CaptionStyleSelector
            selectedStyle={selectedStyle}
            onStyleChange={onStyleChange}
          />

          <CaptionFileExporter captions={captions} />

          <VideoExporter
            videoFile={videoFile}
            captions={captions}
            selectedStyle={selectedStyle}
            isExporting={isExporting}
            setIsExporting={setIsExporting}
          />
        </>
      )}
    </div>
  );
}

