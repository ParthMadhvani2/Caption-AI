'use client';

import { useState } from 'react';
import { Subtitles, Loader2 } from 'lucide-react';
import { CaptionData } from '@/types';
import { useModal } from '@/hooks/useModal';
import Modal from './Modal';

interface CaptionGeneratorProps {
  videoFile: File;
  onCaptionsGenerated: (captions: CaptionData[]) => void;
  isGenerating: boolean;
  setIsGenerating: (value: boolean) => void;
}

export default function CaptionGenerator({
  videoFile,
  onCaptionsGenerated,
  isGenerating,
  setIsGenerating,
}: CaptionGeneratorProps) {
  const { modal, showError, showSuccess, hideModal } = useModal();

  const generateCaptions = async () => {
    setIsGenerating(true);

    try {
      const formData = new FormData();
      formData.append('video', videoFile);

      const response = await fetch('/api/generate-captions', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to generate captions');
      }

      const data = await response.json();
      onCaptionsGenerated(data.captions);
      showSuccess(
        'Captions Generated!',
        `Successfully generated ${data.captions.length} caption segments.`
      );
    } catch (err) {
      showError(
        'Caption Generation Failed',
        err instanceof Error ? err.message : 'An error occurred while generating captions. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4 sm:p-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
        <Subtitles className="w-5 h-5" />
        Auto-Generate Captions
      </h2>

      <button
        onClick={generateCaptions}
        disabled={isGenerating}
        className="w-full bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Generating captions...
          </>
        ) : (
          <>
            <Subtitles className="w-5 h-5" />
            Auto-generate captions
          </>
        )}
      </button>

      <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
        Uses AssemblyAI for accurate speech-to-text transcription with Hinglish support
      </p>

      <Modal
        isOpen={modal.isOpen}
        onClose={hideModal}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />
    </div>
  );
}

