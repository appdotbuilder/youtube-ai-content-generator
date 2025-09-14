import { db } from '../db';
import { contentGenerationsTable } from '../db/schema';
import { type ContentGeneration } from '../schema';
import { desc } from 'drizzle-orm';

export async function getAllContent(): Promise<ContentGeneration[]> {
  try {
    // Fetch all content generation records, ordered by creation date (most recent first)
    const results = await db.select()
      .from(contentGenerationsTable)
      .orderBy(desc(contentGenerationsTable.created_at))
      .execute();

    // Return results - no numeric conversions needed as all fields are text/timestamp
    return results;
  } catch (error) {
    console.error('Failed to fetch content generations:', error);
    throw error;
  }
}