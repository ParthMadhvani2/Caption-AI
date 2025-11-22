'use client';

import { useState, useRef } from 'react';
import { Upload, X, Video } from 'lucide-react';
import { z } from 'zod';
import { useModal } from '@/hooks/useModal';
import Modal from './Modal';

const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
const ALLOWED_TYPES = ['video/mp4'];

const videoFileSchema = z.object({
  type: z.string().refine((type) => ALLOWED_TYPES.includes(type), {
    message: 'Only MP4 files are allowed',
  }),
  size: z.number().max(MAX_FILE_SIZE, {
    message: 'File size must be less than 100MB',
  }),
});

interface VideoUploaderProps {
  onUpload: (file: File, url: string) => void;
}

export default function VideoUploader({ onUpload }: VideoUploaderProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { modal, showError, showSuccess, hideModal } = useModal();

  const validateFile = (file: File): string | null => {
    try {
      videoFileSchema.parse({
        type: file.type,
        size: file.size,
      });
      return null;
    } catch (err) {
      if (err instanceof z.ZodError) {
        return err.errors[0].message;
      }
      return 'Invalid file';
    }
  };

  const handleFile = async (file: File) => {
    setUploading(true);

    const validationError = validateFile(file);
    if (validationError) {
      showError('Upload Failed', validationError);
      setUploading(false);
      return;
    }

    try {
      const url = URL.createObjectURL(file);
      onUpload(file, url);
      setUploading(false);
    } catch (err) {
      showError('Upload Failed', 'Failed to process video file. Please try again.');
      setUploading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-4 sm:p-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white flex items-center gap-2">
        <Video className="w-5 h-5" />
        Upload Video
      </h2>

      <div
        className={`border-2 border-dashed rounded-lg p-4 sm:p-6 md:p-8 text-center transition-colors ${
          dragActive
            ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
        } ${uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="video/mp4"
          onChange={handleChange}
          className="hidden"
          disabled={uploading}
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
            <p className="text-gray-600 dark:text-gray-400">Processing video...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <Upload className="w-12 h-12 text-gray-400" />
            <div>
              <p className="text-gray-700 dark:text-gray-300 font-medium">
                Drag and drop your MP4 video here
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                or click to browse
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                Max size: 100MB
              </p>
            </div>
          </div>
        )}
      </div>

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

