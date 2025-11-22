'use client';

import { useState, useCallback, memo } from 'react';
import dynamic from 'next/dynamic';
import VideoUploader from '@/components/VideoUploader';
import CaptionGenerator from '@/components/CaptionGenerator';
import { CaptionData, CaptionStyle } from '@/types';

// Lazy load VideoPreview to improve initial load performance
const VideoPreview = dynamic(() => import('@/components/VideoPreview'), {
  loading: () => (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-6">
      <div className="animate-pulse space-y-4">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
        <div className="aspect-video bg-gray-200 dark:bg-gray-700 rounded"></div>
      </div>
    </div>
  ),
  ssr: false,
});

export default function Home() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [captions, setCaptions] = useState<CaptionData[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<CaptionStyle>('bottom-centered');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleVideoUpload = useCallback((file: File, url: string) => {
    setVideoFile(file);
    setVideoUrl(url);
    setCaptions([]);
  }, []);

  const handleCaptionsGenerated = useCallback((captionData: CaptionData[]) => {
    setCaptions(captionData);
  }, []);

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="container mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8 max-w-7xl">
        <div className="text-center mb-4 sm:mb-6 md:mb-8">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Remotion Captioning Platform
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 px-2">
            Upload your video, generate captions, and export with beautiful styling
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Left Column - Upload & Generate */}
          <div className="space-y-6">
            <VideoUploader onUpload={handleVideoUpload} />
            
            {videoUrl && (
              <CaptionGenerator
                videoFile={videoFile!}
                onCaptionsGenerated={handleCaptionsGenerated}
                isGenerating={isGenerating}
                setIsGenerating={setIsGenerating}
              />
            )}
          </div>

          {/* Right Column - Preview & Export */}
          {videoUrl && (
            <div className="space-y-6">
              <VideoPreview
                videoUrl={videoUrl}
                captions={captions}
                selectedStyle={selectedStyle}
                onStyleChange={setSelectedStyle}
                videoFile={videoFile!}
              />
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

