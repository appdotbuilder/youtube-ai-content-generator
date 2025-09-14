import { db } from '../db';
import { contentGenerationsTable } from '../db/schema';
import { type GetContentByIdInput, type ContentGeneration } from '../schema';
import { eq } from 'drizzle-orm';

export async function getContentById(input: GetContentByIdInput): Promise<ContentGeneration | null> {
  try {
    const result = await db.select()
      .from(contentGenerationsTable)
      .where(eq(contentGenerationsTable.id, input.id))
      .execute();

    if (result.length === 0) {
      return null;
    }

    const contentGeneration = result[0];
    return {
      id: contentGeneration.id,
      youtube_url: contentGeneration.youtube_url,
      video_title: contentGeneration.video_title,
      video_description: contentGeneration.video_description,
      social_media_post: contentGeneration.social_media_post,
      email_subject: contentGeneration.email_subject,
      email_body: contentGeneration.email_body,
      email_cta: contentGeneration.email_cta,
      created_at: contentGeneration.created_at
    };
  } catch (error) {
    console.error('Content retrieval failed:', error);
    throw error;
  }
}