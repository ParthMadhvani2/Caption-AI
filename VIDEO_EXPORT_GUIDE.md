# Video Export Guide

## Current Implementation

The video export functionality currently downloads a configuration file (JSON) that contains:
- Video file reference
- Caption data
- Selected style
- Render instructions

## How to Export Your Video

### Option 1: Local Rendering (Recommended for Development)

1. **Download the render config** by clicking "Export Captioned Video"
2. **Copy your video file** to the project directory (e.g., `public/videos/`)
3. **Update `remotion/Root.tsx`** with your video path and captions:

```tsx
<Composition
  id="CaptionVideo"
  component={CaptionVideo}
  durationInFrames={Math.ceil(videoDuration * 30)}
  fps={30}
  width={1920}
  height={1080}
  defaultProps={{
    videoUrl: '/videos/your-video.mp4', // Update this
    captions: [/* paste captions from JSON */],
    style: 'bottom-centered', // or your selected style
  }}
/>
```

4. **Run the render command**:
```bash
yarn render
```

5. **Find your rendered video** in `out/video.mp4`

### Option 2: Server-Side Rendering (Production)

For production use, you have several options:

#### A. Remotion Lambda (Recommended)
- Set up Remotion Lambda on AWS
- Queue render jobs via API
- Get rendered video URLs

#### B. Cloud Rendering Services
- Use services like Mux, Cloudinary, or similar
- Upload video + captions
- Get rendered output

#### C. Self-Hosted Worker
- Set up a worker process with Remotion
- Queue system (Redis/Bull)
- Render videos on-demand

## Current Limitations

- Server-side rendering requires additional infrastructure
- Remotion rendering is CPU-intensive
- Large videos may take significant time to render

## Future Enhancements

- [ ] Integrate Remotion Lambda
- [ ] Add render queue system
- [ ] Progress tracking for renders
- [ ] Direct video download after rendering

