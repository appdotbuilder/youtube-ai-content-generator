import { z } from 'zod';

// Content generation schema
export const contentGenerationSchema = z.object({
  id: z.number(),
  youtube_url: z.string(),
  video_title: z.string().nullable(),
  video_description: z.string().nullable(),
  social_media_post: z.string(),
  email_subject: z.string(),
  email_body: z.string(),
  email_cta: z.string(),
  created_at: z.coerce.date()
});

export type ContentGeneration = z.infer<typeof contentGenerationSchema>;

// Input schema for generating content from YouTube URL
export const generateContentInputSchema = z.object({
  youtube_url: z.string().url().refine((url) => {
    return url.includes('youtube.com/watch') || url.includes('youtu.be/');
  }, {
    message: 'Must be a valid YouTube URL'
  })
});

export type GenerateContentInput = z.infer<typeof generateContentInputSchema>;

// Schema for YouTube video metadata
export const youtubeVideoMetadataSchema = z.object({
  title: z.string().nullable(),
  description: z.string().nullable(),
  url: z.string()
});

export type YoutubeVideoMetadata = z.infer<typeof youtubeVideoMetadataSchema>;

// Schema for AI-generated marketing content
export const generatedMarketingContentSchema = z.object({
  social_media_post: z.string(),
  email_subject: z.string(),
  email_body: z.string(),
  email_cta: z.string()
});

export type GeneratedMarketingContent = z.infer<typeof generatedMarketingContentSchema>;

// Input schema for content generation by ID (for retrieval)
export const getContentByIdInputSchema = z.object({
  id: z.number().int().positive()
});

export type GetContentByIdInput = z.infer<typeof getContentByIdInputSchema>;