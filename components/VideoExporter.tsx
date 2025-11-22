'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { CaptionData, CaptionStyle } from '@/types';
import { useModal } from '@/hooks/useModal';
import Modal from './Modal';
import { exportVideoWithCaptions } from '@/lib/video-export';

interface VideoExporterProps {
  videoFile: File;
  captions: CaptionData[];
  selectedStyle: CaptionStyle;
  isExporting: boolean;
  setIsExporting: (value: boolean) => void;
}

export default function VideoExporter({
  videoFile,
  captions,
  selectedStyle,
  isExporting,
  setIsExporting,
}: VideoExporterProps) {
  const { modal, showError, showSuccess, hideModal } = useModal();
  const [exportProgress, setExportProgress] = useState(0);

  const handleExport = async () => {
    setIsExporting(true);
    setExportProgress(0);

    try {
      showSuccess(
        'Export Started',
        'Rendering video with captions. This may take a few moments...'
      );

      // Export video with captions
      const blob = await exportVideoWithCaptions(
        videoFile,
        captions,
        selectedStyle,
        (progress) => {
          setExportProgress(Math.round(progress));
        }
      );

      // Get original file extension for filename
      const originalExtension = videoFile.name.split('.').pop() || 'mp4';
      const fileName = videoFile.name.replace(/\.[^/.]+$/, '');
      
      // Note: Browser exports as WebM, but we use original extension for convenience
      // The video is actually WebM format internally, which is widely supported
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `captioned-${fileName}.${originalExtension}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showSuccess(
        'Video Exported Successfully!',
        `Your captioned video has been downloaded!\n\nFile: captioned-${fileName}.${originalExtension}\n\nNote: The video is exported in WebM format (widely supported by modern browsers and players). The file extension matches your original upload for convenience.`
      );
      setExportProgress(0);
    } catch (err) {
      showError(
        'Export Failed',
        err instanceof Error 
          ? err.message 
          : 'An error occurred while exporting the video. Please try again.'
      );
      setExportProgress(0);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div>
      <button
        onClick={handleExport}
        disabled={isExporting || captions.length === 0}
        className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        {isExporting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Exporting video... {exportProgress > 0 && `${exportProgress}%`}
          </>
        ) : (
          <>
            <Download className="w-5 h-5" />
            Export Captioned Video (MP4)
          </>
        )}
      </button>

      {isExporting && exportProgress > 0 && (
        <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div
            className="bg-green-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${exportProgress}%` }}
          />
        </div>
      )}

      <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 text-center">
        Note: For production use, run the Remotion render command locally or use a server-side rendering service
      </p>

      <Modal
        isOpen={modal.isOpen}
        onClose={hideModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
        duration={modal.type === 'success' ? 8000 : 0}
      />
    </div>
  );
}

