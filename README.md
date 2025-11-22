# Remotion Captioning Platform

A full-stack web application that allows users to upload MP4 videos, automatically generate captions using AssemblyAI, and render those captions onto videos using Remotion with multiple style presets.

## 🎯 Features

- **Video Upload**: Clean UI for uploading MP4 videos with validation
- **Auto-Captioning**: Automatic speech-to-text transcription using AssemblyAI
- **Hinglish Support**: Proper rendering of mixed Hindi (Devanagari) and English text
- **Multiple Caption Styles**:
  - Bottom-centered subtitles (standard)
  - Top-bar captions (news-style)
  - Karaoke-style word-by-word highlighting
- **Real-time Preview**: Preview captioned videos using Remotion Player with audio playback
- **Export Functionality**: Export captioned videos as MP4 with render configuration
- **SRT/VTT Export**: Export captions as SRT or VTT subtitle files
- **Performance Optimized**: Lazy loading, memoization, and code splitting for optimal performance
- **Rate Limiting**: Built-in API rate limiting for security

## 🚀 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript
- **Styling**: Tailwind CSS
- **Video Rendering**: Remotion
- **Speech-to-Text**: AssemblyAI
- **Validation**: Zod
- **Icons**: Lucide React

## 📋 Prerequisites

- Node.js 18+ (recommended: 20.x)
- Yarn or npm
- AssemblyAI API key (get one at [assemblyai.com](https://www.assemblyai.com))

## 🛠️ Setup Instructions

### 1. Clone the Repository

```bash
git clone <repository-url>
cd remotion-captioning-platform
```

### 2. Install Dependencies

```bash
yarn install
# or
npm install
```

### 3. Environment Variables

Create a `.env.local` file in the root directory:

```env
ASSEMBLYAI_API_KEY=your_assemblyai_api_key_here
```

### 4. Run Development Server

```bash
yarn dev
# or
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📦 Project Structure

```
.
├── app/
│   ├── api/
│   │   ├── generate-captions/    # API route for caption generation
│   │   └── export-video/         # API route for video export
│   ├── layout.tsx                 # Root layout
│   ├── page.tsx                   # Main page
│   └── globals.css                # Global styles
├── components/
│   ├── VideoUploader.tsx          # Video upload component
│   ├── CaptionGenerator.tsx       # Caption generation UI
│   ├── VideoPreview.tsx           # Video preview with Remotion Player
│   ├── CaptionStyleSelector.tsx   # Style selection component
│   └── VideoExporter.tsx          # Video export component
├── remotion/
│   ├── Root.tsx                   # Remotion root composition
│   └── CaptionVideo.tsx           # Main video composition with captions
├── lib/
│   ├── validations.ts             # Validation utilities
│   └── utils.ts                   # General utilities
└── types/
    └── index.ts                   # TypeScript type definitions
```

## 🎬 Usage

### Generating Captions

1. Upload an MP4 video file (max 100MB)
2. Click "Auto-generate captions"
3. Wait for transcription to complete (this may take a few moments)
4. Captions will appear in the preview

### Selecting Caption Styles

Choose from three preset styles:
- **Bottom Centered**: Standard subtitles at the bottom of the video
- **Top Bar**: News-style captions at the top
- **Karaoke Style**: Word-by-word highlighting with color transitions

### Exporting Videos

Click "Export Captioned Video" to download the rendered video.

**Note**: For production use, you'll need to set up server-side rendering with Remotion Lambda or use a rendering service. The current export provides instructions for local rendering.

## 🔧 Local Video Rendering

To render videos locally using Remotion:

```bash
yarn render
# or
npm run render
```

This will render the video to `out/video.mp4`. Make sure to update the Remotion composition props with your video URL and captions before rendering.

## 🚢 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables:
   - `ASSEMBLYAI_API_KEY`
4. Deploy

### Render

1. Create a new Web Service
2. Connect your GitHub repository
3. Set build command: `yarn build`
4. Set start command: `yarn start`
5. Add environment variables

### Environment Variables for Production

Make sure to set the following environment variables in your hosting platform:

- `ASSEMBLYAI_API_KEY`: Your AssemblyAI API key

## 🔒 Security Features

- File type validation (MP4 only)
- File size limits (100MB max)
- Input sanitization
- Error handling and validation
- Secure API key management

## 🎨 Caption Generation Details

### Method Used

This project uses **AssemblyAI** for speech-to-text transcription. AssemblyAI provides:

- High accuracy transcription
- Support for multiple languages including Hindi and English
- Word-level timestamps for karaoke-style captions
- Automatic language detection

### Hinglish Support

The application uses:
- **Noto Sans** font for English text
- **Noto Sans Devanagari** font for Hindi text
- Proper text encoding and rendering for mixed-language content

## 📝 API Routes

### POST `/api/generate-captions`

Generates captions from an uploaded video file.

**Request:**
- `video`: File (multipart/form-data)

**Response:**
```json
{
  "captions": [
    {
      "text": "Caption text",
      "start": 0.0,
      "end": 3.5,
      "words": [
        {
          "text": "Caption",
          "start": 0.0,
          "end": 0.5
        }
      ]
    }
  ]
}
```

### POST `/api/export-video`

Initiates video export (returns instructions for local rendering in development).

**Request:**
- `video`: File
- `captions`: JSON string
- `style`: Caption style

## 🐛 Troubleshooting

### Caption Generation Fails

- Check that your AssemblyAI API key is correctly set
- Ensure the video file is a valid MP4
- Check file size (must be under 100MB)
- Verify network connectivity

### Preview Not Working

- Ensure captions have been generated
- Check browser console for errors
- Verify video URL is accessible

### Export Issues

- For local rendering, ensure Remotion is properly configured
- For production, set up Remotion Lambda or a rendering service
- Check that all dependencies are installed

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

**Built with ❤️ using Next.js, Remotion, and AssemblyAI**

