
export async function exportVideoWithCaptions(
  videoFile: File,
  captions: Array<{ text: string; start: number; end: number; words?: Array<{ text: string; start: number; end: number }> }>,
  style: 'bottom-centered' | 'top-bar' | 'karaoke',
  onProgress?: (progress: number) => void
): Promise<Blob> {
  return recordVideoWithCaptions(videoFile, captions, style, onProgress);
}

async function recordVideoWithCaptions(
  videoFile: File,
  captions: Array<{ text: string; start: number; end: number; words?: Array<{ text: string; start: number; end: number }> }>,
  style: 'bottom-centered' | 'top-bar' | 'karaoke',
  onProgress?: (progress: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const videoUrl = URL.createObjectURL(videoFile);
    video.src = videoUrl;
    video.crossOrigin = 'anonymous';
    video.muted = false;
    video.volume = 1;
    video.playsInline = true;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      reject(new Error('Canvas context not available'));
      URL.revokeObjectURL(videoUrl);
      return;
    }

    let mediaRecorder: MediaRecorder | null = null;
    const chunks: Blob[] = [];

    video.addEventListener('loadedmetadata', () => {
      canvas.width = video.videoWidth || 1920;
      canvas.height = video.videoHeight || 1080;

      // Use WebM for recording (browser native)
      const stream = canvas.captureStream(30); // 30 FPS
      mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'video/webm;codecs=vp9',
        videoBitsPerSecond: 5000000,
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        resolve(blob);
        URL.revokeObjectURL(videoUrl);
      };

      mediaRecorder.onerror = (event) => {
        reject(new Error('MediaRecorder error'));
        URL.revokeObjectURL(videoUrl);
      };

      const duration = video.duration || (captions.length > 0 ? Math.max(...captions.map(c => c.end)) + 1 : 10);
      let currentTime = 0;
      let animationFrameId: number;
      let lastFrameTime = 0;

      const drawFrame = (timestamp: number) => {
        if (currentTime >= duration) {
          if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
          }
          if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
          }
          return;
        }

        // Throttle to 30 FPS
        const elapsed = timestamp - lastFrameTime;
        if (elapsed < 33.33) {
          animationFrameId = requestAnimationFrame(drawFrame);
          return;
        }
        lastFrameTime = timestamp;

        // Seek video to current time if needed
        if (Math.abs(video.currentTime - currentTime) > 0.1) {
          video.currentTime = currentTime;
          return; // Wait for seeked event
        }

        // Draw video frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Find current caption
        const currentCaption = captions.find(
          (c) => currentTime >= c.start && currentTime <= c.end
        );

        if (currentCaption) {
          const progress = (currentTime - currentCaption.start) / (currentCaption.end - currentCaption.start);
          const opacity = Math.min(1, Math.max(0, 
            progress < 0.1 ? progress * 10 : 
            progress > 0.9 ? (1 - progress) * 10 : 1
          ));

          ctx.save();
          const fontSize = Math.floor(canvas.width * 0.025);
          ctx.font = `600 ${fontSize}px 'Noto Sans', 'Noto Sans Devanagari', sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          switch (style) {
            case 'bottom-centered':
              ctx.fillStyle = `rgba(0, 0, 0, ${0.75 * opacity})`;
              const padding = fontSize * 0.5;
              const textMetrics = ctx.measureText(currentCaption.text);
              const textWidth = textMetrics.width;
              const textHeight = fontSize * 1.4;
              ctx.fillRect(
                (canvas.width - textWidth) / 2 - padding,
                canvas.height * 0.9 - textHeight / 2 - padding,
                textWidth + padding * 2,
                textHeight + padding * 2
              );
              ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
              ctx.fillText(
                currentCaption.text,
                canvas.width / 2,
                canvas.height * 0.9
              );
              break;

            case 'top-bar':
              ctx.fillStyle = `rgba(0, 0, 0, ${0.85 * opacity})`;
              ctx.fillRect(0, 0, canvas.width, canvas.height * 0.15);
              ctx.fillStyle = `rgba(14, 165, 233, ${opacity})`;
              ctx.fillRect(0, canvas.height * 0.12, canvas.width, 3);
              ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
              ctx.fillText(
                currentCaption.text,
                canvas.width / 2,
                canvas.height * 0.075
              );
              break;

            case 'karaoke':
              if (currentCaption.words && currentCaption.words.length > 0) {
                let totalWidth = 0;
                currentCaption.words.forEach((word) => {
                  totalWidth += ctx.measureText(word.text + ' ').width;
                });
                let x = (canvas.width - totalWidth) / 2;
                const y = canvas.height * 0.9;

                currentCaption.words.forEach((word) => {
                  const wordProgress = (currentTime - word.start) / (word.end - word.start);
                  const isHighlighted = wordProgress >= 0 && wordProgress <= 1;
                  const highlightIntensity = Math.max(0, Math.min(1, wordProgress));

                  ctx.fillStyle = isHighlighted
                    ? `rgba(14, 165, 233, ${Math.min(1, 0.5 + highlightIntensity * 0.5)})`
                    : `rgba(255, 255, 255, ${opacity})`;
                  
                  ctx.fillText(word.text + ' ', x, y);
                  x += ctx.measureText(word.text + ' ').width;
                });
              } else {
                ctx.fillStyle = `rgba(0, 0, 0, ${0.75 * opacity})`;
                ctx.fillRect(
                  canvas.width * 0.1,
                  canvas.height * 0.85,
                  canvas.width * 0.8,
                  canvas.height * 0.1
                );
                ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
                ctx.fillText(
                  currentCaption.text,
                  canvas.width / 2,
                  canvas.height * 0.9
                );
              }
              break;
          }
          ctx.restore();
        }

        // Update progress
        if (onProgress) {
          onProgress((currentTime / duration) * 100);
        }

        currentTime += 1 / 30; // 30 FPS

        if (currentTime < duration) {
          animationFrameId = requestAnimationFrame(drawFrame);
        }
      };

      video.addEventListener('seeked', () => {
        if (currentTime < duration) {
          animationFrameId = requestAnimationFrame(drawFrame);
        }
      });

      // Start recording
      if (mediaRecorder) {
        mediaRecorder.start(100); // Collect data every 100ms
        video.currentTime = 0;
        video.play().catch((err) => {
          console.error('Video play error:', err);
          reject(err);
        });
        lastFrameTime = performance.now();
        animationFrameId = requestAnimationFrame(drawFrame);
      }
    });

    video.addEventListener('error', (error) => {
      reject(new Error(`Video loading error: ${error.message || 'Unknown error'}`));
      URL.revokeObjectURL(videoUrl);
    });

    video.load();
  });
}
