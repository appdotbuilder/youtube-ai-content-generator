import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { contentGenerationsTable } from '../db/schema';
import { type GetContentByIdInput } from '../schema';
import { getContentById } from '../handlers/get_content_by_id';
import { eq } from 'drizzle-orm';

// Test data for creating content generation records
const testContentGeneration = {
  youtube_url: 'https://youtube.com/watch?v=test123',
  video_title: 'Test Video Title',
  video_description: 'This is a test video description',
  social_media_post: 'Check out this amazing video! #test',
  email_subject: 'Amazing Video You Must Watch',
  email_body: 'Hi there! I wanted to share this incredible video with you...',
  email_cta: 'Watch Now'
};

const testContentGenerationWithNulls = {
  youtube_url: 'https://youtu.be/test456',
  video_title: null,
  video_description: null,
  social_media_post: 'Another great video! #awesome',
  email_subject: 'Don\'t Miss This Video',
  email_body: 'You really need to see this video...',
  email_cta: 'Click Here'
};

describe('getContentById', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should retrieve content generation by ID', async () => {
    // Create test data
    const insertResult = await db.insert(contentGenerationsTable)
      .values(testContentGeneration)
      .returning()
      .execute();

    const createdRecord = insertResult[0];
    
    const input: GetContentByIdInput = {
      id: createdRecord.id
    };

    const result = await getContentById(input);

    // Verify the result
    expect(result).not.toBeNull();
    expect(result!.id).toEqual(createdRecord.id);
    expect(result!.youtube_url).toEqual('https://youtube.com/watch?v=test123');
    expect(result!.video_title).toEqual('Test Video Title');
    expect(result!.video_description).toEqual('This is a test video description');
    expect(result!.social_media_post).toEqual('Check out this amazing video! #test');
    expect(result!.email_subject).toEqual('Amazing Video You Must Watch');
    expect(result!.email_body).toEqual('Hi there! I wanted to share this incredible video with you...');
    expect(result!.email_cta).toEqual('Watch Now');
    expect(result!.created_at).toBeInstanceOf(Date);
  });

  it('should handle content generation with null video metadata', async () => {
    // Create test data with null video metadata
    const insertResult = await db.insert(contentGenerationsTable)
      .values(testContentGenerationWithNulls)
      .returning()
      .execute();

    const createdRecord = insertResult[0];
    
    const input: GetContentByIdInput = {
      id: createdRecord.id
    };

    const result = await getContentById(input);

    // Verify the result handles null values correctly
    expect(result).not.toBeNull();
    expect(result!.id).toEqual(createdRecord.id);
    expect(result!.youtube_url).toEqual('https://youtu.be/test456');
    expect(result!.video_title).toBeNull();
    expect(result!.video_description).toBeNull();
    expect(result!.social_media_post).toEqual('Another great video! #awesome');
    expect(result!.email_subject).toEqual('Don\'t Miss This Video');
    expect(result!.email_body).toEqual('You really need to see this video...');
    expect(result!.email_cta).toEqual('Click Here');
    expect(result!.created_at).toBeInstanceOf(Date);
  });

  it('should return null for non-existent ID', async () => {
    const input: GetContentByIdInput = {
      id: 99999 // Non-existent ID
    };

    const result = await getContentById(input);

    expect(result).toBeNull();
  });

  it('should retrieve correct record when multiple records exist', async () => {
    // Create multiple test records
    const insertResult1 = await db.insert(contentGenerationsTable)
      .values(testContentGeneration)
      .returning()
      .execute();

    const insertResult2 = await db.insert(contentGenerationsTable)
      .values(testContentGenerationWithNulls)
      .returning()
      .execute();

    const record1Id = insertResult1[0].id;
    const record2Id = insertResult2[0].id;

    // Retrieve first record
    const input1: GetContentByIdInput = { id: record1Id };
    const result1 = await getContentById(input1);

    expect(result1).not.toBeNull();
    expect(result1!.id).toEqual(record1Id);
    expect(result1!.youtube_url).toEqual('https://youtube.com/watch?v=test123');
    expect(result1!.video_title).toEqual('Test Video Title');

    // Retrieve second record
    const input2: GetContentByIdInput = { id: record2Id };
    const result2 = await getContentById(input2);

    expect(result2).not.toBeNull();
    expect(result2!.id).toEqual(record2Id);
    expect(result2!.youtube_url).toEqual('https://youtu.be/test456');
    expect(result2!.video_title).toBeNull();

    // Ensure results are different
    expect(result1!.id).not.toEqual(result2!.id);
    expect(result1!.youtube_url).not.toEqual(result2!.youtube_url);
  });

  it('should verify data is actually saved in database', async () => {
    // Create test data
    const insertResult = await db.insert(contentGenerationsTable)
      .values(testContentGeneration)
      .returning()
      .execute();

    const createdRecord = insertResult[0];
    
    // Retrieve using handler
    const input: GetContentByIdInput = {
      id: createdRecord.id
    };
    const handlerResult = await getContentById(input);

    // Verify against direct database query
    const directQuery = await db.select()
      .from(contentGenerationsTable)
      .where(eq(contentGenerationsTable.id, createdRecord.id))
      .execute();

    expect(directQuery).toHaveLength(1);
    expect(handlerResult).not.toBeNull();
    expect(handlerResult!.id).toEqual(directQuery[0].id);
    expect(handlerResult!.youtube_url).toEqual(directQuery[0].youtube_url);
    expect(handlerResult!.video_title).toEqual(directQuery[0].video_title);
    expect(handlerResult!.social_media_post).toEqual(directQuery[0].social_media_post);
  });
});