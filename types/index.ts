export type CaptionStyle = 'bottom-centered' | 'top-bar' | 'karaoke';

export interface CaptionData {
  text: string;
  start: number;
  end: number;
  words?: WordData[];
}

export interface WordData {
  text: string;
  start: number;
  end: number;
}

export interface VideoMetadata {
  duration: number;
  width: number;
  height: number;
}

