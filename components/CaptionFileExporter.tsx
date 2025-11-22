'use client';

import { useMemo } from 'react';
import { Download, FileText } from 'lucide-react';
import { CaptionData } from '@/types';
import { captionsToSRT, captionsToVTT } from '@/lib/srt-utils';

interface CaptionFileExporterProps {
  captions: CaptionData[];
}

export default function CaptionFileExporter({
  captions,
}: CaptionFileExporterProps) {
  const srtContent = useMemo(() => captionsToSRT(captions), [captions]);
  const vttContent = useMemo(() => captionsToVTT(captions), [captions]);

  const downloadSRT = () => {
    const blob = new Blob([srtContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'captions.srt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const downloadVTT = () => {
    const blob = new Blob([vttContent], { type: 'text/vtt' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'captions.vtt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  if (captions.length === 0) return null;

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
        <FileText className="w-4 h-4" />
        Export Caption Files
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <button
          onClick={downloadSRT}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors text-sm font-medium"
        >
          <Download className="w-4 h-4" />
          Download SRT
        </button>
        <button
          onClick={downloadVTT}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg transition-colors text-sm font-medium"
        >
          <Download className="w-4 h-4" />
          Download VTT
        </button>
      </div>
    </div>
  );
}

