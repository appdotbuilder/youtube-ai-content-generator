import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { contentGenerationsTable } from '../db/schema';
import { type GenerateContentInput } from '../schema';
import { generateContent } from '../handlers/generate_content';
import { eq } from 'drizzle-orm';

// Test inputs for different YouTube URL formats
const validYouTubeUrls: GenerateContentInput[] = [
  {
    youtube_url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  },
  {
    youtube_url: 'https://youtu.be/dQw4w9WgXcQ'
  },
  {
    youtube_url: 'https://www.youtube.com/watch?v=abc123def456&t=30s'
  }
];

describe('generateContent', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should generate content from YouTube URL', async () => {
    const testInput = validYouTubeUrls[0];
    const result = await generateContent(testInput);

    // Validate basic structure
    expect(result.id).toBeDefined();
    expect(result.youtube_url).toEqual(testInput.youtube_url);
    expect(result.created_at).toBeInstanceOf(Date);

    // Validate generated content fields are present and non-empty
    expect(result.social_media_post).toBeDefined();
    expect(result.social_media_post.length).toBeGreaterThan(0);
    expect(result.email_subject).toBeDefined();
    expect(result.email_subject.length).toBeGreaterThan(0);
    expect(result.email_body).toBeDefined();
    expect(result.email_body.length).toBeGreaterThan(0);
    expect(result.email_cta).toBeDefined();
    expect(result.email_cta.length).toBeGreaterThan(0);

    // Video metadata might be null if extraction fails, but should be defined
    expect(result.video_title).toBeDefined(); // Can be null
    expect(result.video_description).toBeDefined(); // Can be null
  });

  it('should save content generation to database', async () => {
    const testInput = validYouTubeUrls[0];
    const result = await generateContent(testInput);

    // Verify the record was saved to database
    const savedRecords = await db.select()
      .from(contentGenerationsTable)
      .where(eq(contentGenerationsTable.id, result.id))
      .execute();

    expect(savedRecords).toHaveLength(1);
    const savedRecord = savedRecords[0];

    // Validate all fields were saved correctly
    expect(savedRecord.youtube_url).toEqual(testInput.youtube_url);
    expect(savedRecord.social_media_post).toEqual(result.social_media_post);
    expect(savedRecord.email_subject).toEqual(result.email_subject);
    expect(savedRecord.email_body).toEqual(result.email_body);
    expect(savedRecord.email_cta).toEqual(result.email_cta);
    expect(savedRecord.created_at).toBeInstanceOf(Date);
  });

  it('should handle different YouTube URL formats', async () => {
    // Test all valid YouTube URL formats
    for (const testInput of validYouTubeUrls) {
      const result = await generateContent(testInput);
      
      expect(result.youtube_url).toEqual(testInput.youtube_url);
      expect(result.social_media_post).toBeDefined();
      expect(result.email_subject).toBeDefined();
      expect(result.email_body).toBeDefined();
      expect(result.email_cta).toBeDefined();
    }
  });

  it('should generate unique content for each request', async () => {
    const testInput = validYouTubeUrls[0];
    
    // Generate content twice with same URL
    const result1 = await generateContent(testInput);
    const result2 = await generateContent(testInput);

    // Should have different IDs and timestamps
    expect(result1.id).not.toEqual(result2.id);
    expect(result1.created_at.getTime()).not.toEqual(result2.created_at.getTime());
    
    // Content might be the same (since it's based on the same video)
    // but records should be separate in database
    const allRecords = await db.select()
      .from(contentGenerationsTable)
      .execute();

    expect(allRecords).toHaveLength(2);
  });

  it('should handle metadata extraction failure gracefully', async () => {
    // Use a URL that will likely fail metadata extraction
    const testInput: GenerateContentInput = {
      youtube_url: 'https://www.youtube.com/watch?v=nonexistent123'
    };

    const result = await generateContent(testInput);

    // Should still generate content even if metadata extraction fails
    expect(result.youtube_url).toEqual(testInput.youtube_url);
    expect(result.social_media_post).toBeDefined();
    expect(result.email_subject).toBeDefined();
    expect(result.email_body).toBeDefined();
    expect(result.email_cta).toBeDefined();

    // Video metadata should be null if extraction failed
    // but the function should not throw an error
    expect(result.video_title).toBeDefined(); // Can be null
    expect(result.video_description).toBeDefined(); // Can be null
  });

  it('should generate marketing-appropriate content', async () => {
    const testInput = validYouTubeUrls[0];
    const result = await generateContent(testInput);

    // Validate social media post characteristics
    expect(result.social_media_post).toMatch(/[#@🔥]/); // Should contain social media elements
    expect(result.social_media_post.length).toBeLessThan(280); // Twitter-like limit

    // Validate email content characteristics
    expect(result.email_subject.length).toBeGreaterThan(10);
    expect(result.email_subject.length).toBeLessThanOrEqual(100); // Reasonable subject length
    expect(result.email_body).toMatch(/Hi|Hello|Dear/i); // Should have greeting
    expect(result.email_cta.length).toBeGreaterThan(5); // Should have meaningful CTA
    expect(result.email_cta.length).toBeLessThan(50); // CTA should be concise
  });

  it('should handle concurrent content generation requests', async () => {
    const testInput = validYouTubeUrls[0];

    // Generate multiple content records concurrently
    const promises = Array(3).fill(null).map(() => generateContent(testInput));
    const results = await Promise.all(promises);

    // All should succeed and have unique IDs
    expect(results).toHaveLength(3);
    const ids = results.map(r => r.id);
    expect(new Set(ids).size).toEqual(3); // All IDs should be unique

    // Verify all records are in database
    const allRecords = await db.select()
      .from(contentGenerationsTable)
      .execute();

    expect(allRecords).toHaveLength(3);
  });
});