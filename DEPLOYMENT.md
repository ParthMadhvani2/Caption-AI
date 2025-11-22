# Deployment Guide

This guide provides step-by-step instructions for deploying the Remotion Captioning Platform to various hosting platforms.

## Prerequisites

- GitHub account (for version control)
- Account on your chosen hosting platform (Vercel, Render, or Netlify)
- AssemblyAI API key

## Deployment Options

### Option 1: Vercel (Recommended)

Vercel provides excellent Next.js support and is the easiest deployment option.

#### Steps:

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Next.js settings

3. **Configure Environment Variables**
   - In Vercel project settings, go to "Environment Variables"
   - Add: `ASSEMBLYAI_API_KEY` with your API key value
   - Redeploy if needed

4. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live at `https://your-project.vercel.app`

#### Vercel Configuration

The project includes a `vercel.json` file with optimal settings:
- Build command: `yarn build`
- Framework: Next.js
- Region: US East (iad1)

### Option 2: Render

Render provides a good alternative with more control over the environment.

#### Steps:

1. **Push to GitHub** (same as Vercel)

2. **Create Web Service on Render**
   - Go to [render.com](https://render.com)
   - Click "New +" → "Web Service"
   - Connect your GitHub repository

3. **Configure Build Settings**
   - **Name**: remotion-captioning-platform
   - **Environment**: Node
   - **Build Command**: `yarn install && yarn build`
   - **Start Command**: `yarn start`
   - **Plan**: Free or Starter (recommended)

4. **Add Environment Variables**
   - Go to "Environment" tab
   - Add: `ASSEMBLYAI_API_KEY` with your API key

5. **Deploy**
   - Click "Create Web Service"
   - Render will build and deploy your app
   - Your app will be live at `https://your-service.onrender.com`

### Option 3: Netlify

Netlify is another excellent option for Next.js applications.

#### Steps:

1. **Push to GitHub** (same as above)

2. **Deploy on Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect your GitHub repository

3. **Configure Build Settings**
   - **Build command**: `yarn build`
   - **Publish directory**: `.next`
   - **Framework preset**: Next.js (auto-detected)

4. **Add Environment Variables**
   - Go to "Site settings" → "Environment variables"
   - Add: `ASSEMBLYAI_API_KEY` with your API key

5. **Deploy**
   - Click "Deploy site"
   - Netlify will build and deploy
   - Your app will be live at `https://your-site.netlify.app`

## Post-Deployment Checklist

- [ ] Environment variables are set correctly
- [ ] App loads without errors
- [ ] Video upload functionality works
- [ ] Caption generation works (test with a small video)
- [ ] Preview player displays correctly
- [ ] All caption styles work
- [ ] Error messages display properly

## Troubleshooting

### Build Fails

- Check that all dependencies are in `package.json`
- Verify Node.js version (18+ required)
- Check build logs for specific errors

### API Errors

- Verify `ASSEMBLYAI_API_KEY` is set correctly
- Check API key has sufficient credits
- Verify API key has correct permissions

### Video Upload Issues

- Check file size limits (100MB max)
- Verify file type validation
- Check network connectivity

### Remotion Player Not Working

- Ensure Remotion dependencies are installed
- Check browser console for errors
- Verify video URL is accessible

## Production Considerations

### Server-Side Video Rendering

For production use, consider setting up:

1. **Remotion Lambda** - Serverless video rendering
2. **Queue System** - For handling multiple render jobs
3. **Storage Service** - For storing uploaded videos and rendered outputs (AWS S3, Cloudinary, etc.)

### Performance Optimization

- Implement video compression before upload
- Add progress indicators for long operations
- Cache transcription results
- Use CDN for static assets

### Security Enhancements

- Add rate limiting to API routes
- Implement user authentication if needed
- Add file scanning for malware
- Use signed URLs for video access

## Monitoring

Set up monitoring for:
- API response times
- Error rates
- Video processing times
- User activity

## Support

For deployment issues, check:
- Platform-specific documentation
- Next.js deployment guide
- Remotion deployment guide
- AssemblyAI API documentation

