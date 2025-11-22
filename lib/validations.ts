import { z } from 'zod';

export const videoUploadSchema = z.object({
  type: z.string().refine((type) => type.includes('mp4'), {
    message: 'Only MP4 files are allowed',
  }),
  size: z.number().max(100 * 1024 * 1024, {
    message: 'File size must be less than 100MB',
  }),
});

export const captionStyleSchema = z.enum(['bottom-centered', 'top-bar', 'karaoke']);

export function validateVideoFile(file: File): { valid: boolean; error?: string } {
  try {
    videoUploadSchema.parse({
      type: file.type,
      size: file.size,
    });
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { valid: false, error: error.errors[0].message };
    }
    return { valid: false, error: 'Invalid file' };
  }
}

