import React, { useMemo, memo } from 'react';
import {
  AbsoluteFill,
  useVideoConfig,
  useCurrentFrame,
  interpolate,
  Easing,
  Video,
} from 'remotion';
import { CaptionData, CaptionStyle } from '@/types';

interface CaptionVideoProps {
  videoUrl: string;
  captions: CaptionData[];
  style: CaptionStyle;
}

export const CaptionVideo: React.FC<CaptionVideoProps> = memo(({
  videoUrl,
  captions,
  style,
}) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const currentTime = frame / fps;

  const currentCaption = useMemo(() => {
    if (!captions || captions.length === 0) return null;
    return captions.find(
      (caption) => currentTime >= caption.start && currentTime <= caption.end
    );
  }, [captions, currentTime]);

  const renderCaption = () => {
    if (!currentCaption) return null;

    const progress = (currentTime - currentCaption.start) / (currentCaption.end - currentCaption.start);
    const opacity = interpolate(
      progress,
      [0, 0.1, 0.9, 1],
      [0, 1, 1, 0],
      {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: Easing.ease,
      }
    );

    switch (style) {
      case 'bottom-centered':
        return (
          <AbsoluteFill
            style={{
              justifyContent: 'flex-end',
              alignItems: 'center',
              paddingBottom: 80,
            }}
          >
            <div
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.75)',
                color: 'white',
                padding: '16px 32px',
                borderRadius: 8,
                fontSize: 48,
                fontWeight: 600,
                textAlign: 'center',
                maxWidth: '80%',
                opacity,
                fontFamily: "'Noto Sans', 'Noto Sans Devanagari', sans-serif",
                lineHeight: 1.4,
                textShadow: '2px 2px 4px rgba(0,0,0,0.5)',
              }}
            >
              {currentCaption.text}
            </div>
          </AbsoluteFill>
        );

      case 'top-bar':
        return (
          <AbsoluteFill
            style={{
              justifyContent: 'flex-start',
              alignItems: 'center',
              paddingTop: 40,
            }}
          >
            <div
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.85)',
                color: 'white',
                padding: '20px 40px',
                width: '100%',
                fontSize: 42,
                fontWeight: 500,
                textAlign: 'center',
                opacity,
                fontFamily: "'Noto Sans', 'Noto Sans Devanagari', sans-serif",
                lineHeight: 1.5,
                borderBottom: '3px solid #0ea5e9',
              }}
            >
              {currentCaption.text}
            </div>
          </AbsoluteFill>
        );

      case 'karaoke':
        return (
          <AbsoluteFill
            style={{
              justifyContent: 'flex-end',
              alignItems: 'center',
              paddingBottom: 80,
            }}
          >
            <div
              style={{
                backgroundColor: 'rgba(0, 0, 0, 0.75)',
                color: 'white',
                padding: '16px 32px',
                borderRadius: 8,
                fontSize: 48,
                fontWeight: 600,
                textAlign: 'center',
                maxWidth: '80%',
                opacity,
                fontFamily: "'Noto Sans', 'Noto Sans Devanagari', sans-serif",
                lineHeight: 1.4,
              }}
            >
              {currentCaption.words && currentCaption.words.length > 0
                ? currentCaption.words.map((word, index) => {
                    const wordProgress =
                      (currentTime - word.start) / (word.end - word.start);
                    const isHighlighted = wordProgress >= 0 && wordProgress <= 1;
                    const highlightIntensity = Math.max(0, Math.min(1, wordProgress));

                    return (
                      <span
                        key={index}
                        style={{
                          color: isHighlighted
                            ? `rgba(14, 165, 233, ${0.5 + highlightIntensity * 0.5})`
                            : 'white',
                          fontWeight: isHighlighted ? 700 : 600,
                          transition: 'color 0.1s ease',
                          textShadow: isHighlighted
                            ? '0 0 10px rgba(14, 165, 233, 0.8)'
                            : '2px 2px 4px rgba(0,0,0,0.5)',
                        }}
                      >
                        {word.text}{' '}
                      </span>
                    );
                  })
                : currentCaption.text}
            </div>
          </AbsoluteFill>
        );

      default:
        return null;
    }
  };

  return (
    <AbsoluteFill>
      <AbsoluteFill>
        <Video
          src={videoUrl}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
          }}
          volume={1}
          startFrom={0}
        />
      </AbsoluteFill>
      {renderCaption()}
    </AbsoluteFill>
  );
});

CaptionVideo.displayName = 'CaptionVideo';

