'use client';

import { CaptionStyle } from '@/types';
import { Check } from 'lucide-react';

interface CaptionStyleSelectorProps {
  selectedStyle: CaptionStyle;
  onStyleChange: (style: CaptionStyle) => void;
}

const styles: { value: CaptionStyle; label: string; description: string }[] = [
  {
    value: 'bottom-centered',
    label: 'Bottom Centered',
    description: 'Standard subtitles at the bottom',
  },
  {
    value: 'top-bar',
    label: 'Top Bar',
    description: 'News-style captions at the top',
  },
  {
    value: 'karaoke',
    label: 'Karaoke Style',
    description: 'Word-by-word highlighting',
  },
];

export default function CaptionStyleSelector({
  selectedStyle,
  onStyleChange,
}: CaptionStyleSelectorProps) {
  return (
    <div>
      <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
        Caption Style
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3">
        {styles.map((style) => (
          <button
            key={style.value}
            onClick={() => onStyleChange(style.value)}
            className={`p-4 rounded-lg border-2 transition-all text-left ${
              selectedStyle === style.value
                ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
                : 'border-gray-200 dark:border-gray-700 hover:border-primary-300'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className="font-medium text-gray-900 dark:text-white">
                {style.label}
              </span>
              {selectedStyle === style.value && (
                <Check className="w-5 h-5 text-primary-600" />
              )}
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {style.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}

