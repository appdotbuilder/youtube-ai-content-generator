import { db } from '../db';
import { contentGenerationsTable } from '../db/schema';
import { type YoutubeVideoMetadata, type GeneratedMarketingContent, type ContentGeneration } from '../schema';

export async function saveGeneratedContent(
  metadata: YoutubeVideoMetadata, 
  generatedContent: GeneratedMarketingContent
): Promise<ContentGeneration> {
  try {
    // Insert content generation record
    const result = await db.insert(contentGenerationsTable)
      .values({
        youtube_url: metadata.url,
        video_title: metadata.title,
        video_description: metadata.description,
        social_media_post: generatedContent.social_media_post,
        email_subject: generatedContent.email_subject,
        email_body: generatedContent.email_body,
        email_cta: generatedContent.email_cta
      })
      .returning()
      .execute();

    // Return the saved record
    return result[0];
  } catch (error) {
    console.error('Content generation save failed:', error);
    throw error;
  }
}