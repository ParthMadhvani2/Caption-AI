# Quick Start Guide

Get up and running with the Remotion Captioning Platform

## Prerequisites

- Node.js 18+ installed
- Yarn or npm installed
- AssemblyAI API key ([Get one here](https://www.assemblyai.com))

## Installation

1. **Install dependencies**
   ```bash
   yarn install
   # or
   npm install
   ```

2. **Set up environment variables**
   
   Create a `.env.local` file in the root directory:
   ```env
   ASSEMBLYAI_API_KEY=your_api_key_here
   ```

3. **Start development server**
   ```bash
   yarn dev
   # or
   npm run dev
   ```

4. **Open your browser**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## First Steps

1. **Upload a video**
   - Click the upload area or drag and drop an MP4 file
   - Maximum file size: 100MB

2. **Generate captions**
   - Click "Auto-generate captions"
   - Wait for transcription (usually 30 seconds to 2 minutes)

3. **Preview captions**
   - Captions will appear in the preview player
   - Try different styles: Bottom Centered, Top Bar, or Karaoke

4. **Export video**
   - Click "Export Captioned Video"
   - Follow the instructions for local rendering

## Testing with Sample Video

1. Use any MP4 video file (preferably under 50MB for faster processing)
2. Videos with clear speech work best
3. Hinglish (Hindi + English) content is fully supported

## Troubleshooting

### "ASSEMBLYAI_API_KEY is not set"
- Make sure `.env.local` exists in the root directory
- Verify the API key is correct
- Restart the dev server after adding the key

### Caption generation fails
- Check your AssemblyAI account has credits
- Verify the video file is a valid MP4
- Check the file size (must be under 100MB)

### Preview not showing
- Make sure captions have been generated
- Check browser console for errors
- Try refreshing the page

## Next Steps

- Read the full [README.md](./README.md) for detailed documentation
- Check [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment instructions
- Explore the codebase to customize caption styles

## Need Help?

- Check the README for detailed information
- Review the API documentation in the code
- Open an issue on GitHub

Happy captioning! 🎬

