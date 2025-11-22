import { Composition } from 'remotion';
import { CaptionVideo } from './CaptionVideo';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="CaptionVideo"
        component={CaptionVideo as any}
        durationInFrames={300}
        fps={60}
        width={1920}
        height={1080}
        defaultProps={{
          videoUrl: '',
          captions: [],
          style: 'bottom-centered',
        }}
      />
    </>
  );
};

