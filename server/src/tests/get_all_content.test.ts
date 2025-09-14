import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { contentGenerationsTable } from '../db/schema';
import { getAllContent } from '../handlers/get_all_content';

describe('getAllContent', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no content exists', async () => {
    const result = await getAllContent();
    expect(result).toEqual([]);
  });

  it('should return all content records', async () => {
    // Create test data
    const testContent1 = {
      youtube_url: 'https://youtube.com/watch?v=test1',
      video_title: 'Test Video 1',
      video_description: 'Description for test video 1',
      social_media_post: 'Check out this amazing video! #test1',
      email_subject: 'Amazing Video Alert!',
      email_body: 'We have an amazing new video for you to watch.',
      email_cta: 'Watch Now!'
    };

    const testContent2 = {
      youtube_url: 'https://youtu.be/test2',
      video_title: 'Test Video 2',
      video_description: 'Description for test video 2',
      social_media_post: 'Another great video! #test2',
      email_subject: 'Another Great Video!',
      email_body: 'Here is another video you will love.',
      email_cta: 'Check It Out!'
    };

    // Insert test records
    await db.insert(contentGenerationsTable)
      .values([testContent1, testContent2])
      .execute();

    const result = await getAllContent();

    expect(result).toHaveLength(2);
    
    // Verify all records are returned with proper structure
    const allUrls = result.map(r => r.youtube_url);
    expect(allUrls).toContain(testContent1.youtube_url);
    expect(allUrls).toContain(testContent2.youtube_url);

    // Verify all records have required fields
    result.forEach(record => {
      expect(record.id).toBeDefined();
      expect(typeof record.id).toBe('number');
      expect(record.youtube_url).toBeDefined();
      expect(record.social_media_post).toBeDefined();
      expect(record.email_subject).toBeDefined();
      expect(record.email_body).toBeDefined();
      expect(record.email_cta).toBeDefined();
      expect(record.created_at).toBeInstanceOf(Date);
    });

    // Verify specific content exists
    const content1 = result.find(r => r.youtube_url === testContent1.youtube_url);
    const content2 = result.find(r => r.youtube_url === testContent2.youtube_url);
    
    expect(content1).toBeDefined();
    expect(content1!.video_title).toBe(testContent1.video_title);
    expect(content1!.social_media_post).toBe(testContent1.social_media_post);
    
    expect(content2).toBeDefined();
    expect(content2!.video_title).toBe(testContent2.video_title);
    expect(content2!.social_media_post).toBe(testContent2.social_media_post);
  });

  it('should return content ordered by creation date (most recent first)', async () => {
    // Create test data with specific timestamps
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    // Insert records in non-chronological order to test sorting
    await db.insert(contentGenerationsTable)
      .values([
        {
          youtube_url: 'https://youtube.com/watch?v=oldest',
          video_title: 'Oldest Video',
          video_description: 'This is the oldest video',
          social_media_post: 'Oldest post',
          email_subject: 'Old Subject',
          email_body: 'Old body',
          email_cta: 'Old CTA',
          created_at: twoHoursAgo
        },
        {
          youtube_url: 'https://youtube.com/watch?v=newest',
          video_title: 'Newest Video',
          video_description: 'This is the newest video',
          social_media_post: 'Newest post',
          email_subject: 'New Subject',
          email_body: 'New body',
          email_cta: 'New CTA',
          created_at: now
        },
        {
          youtube_url: 'https://youtube.com/watch?v=middle',
          video_title: 'Middle Video',
          video_description: 'This is the middle video',
          social_media_post: 'Middle post',
          email_subject: 'Middle Subject',
          email_body: 'Middle body',
          email_cta: 'Middle CTA',
          created_at: oneHourAgo
        }
      ])
      .execute();

    const result = await getAllContent();

    expect(result).toHaveLength(3);
    
    // Verify ordering - newest first
    expect(result[0].video_title).toBe('Newest Video');
    expect(result[1].video_title).toBe('Middle Video');
    expect(result[2].video_title).toBe('Oldest Video');

    // Verify timestamps are in descending order
    expect(result[0].created_at.getTime()).toBeGreaterThan(result[1].created_at.getTime());
    expect(result[1].created_at.getTime()).toBeGreaterThan(result[2].created_at.getTime());
  });

  it('should handle nullable fields correctly', async () => {
    // Create content with null video_title and video_description
    const testContent = {
      youtube_url: 'https://youtube.com/watch?v=nulltest',
      video_title: null,
      video_description: null,
      social_media_post: 'Post with null metadata',
      email_subject: 'Subject with null metadata',
      email_body: 'Body with null metadata',
      email_cta: 'CTA with null metadata'
    };

    await db.insert(contentGenerationsTable)
      .values(testContent)
      .execute();

    const result = await getAllContent();

    expect(result).toHaveLength(1);
    expect(result[0].video_title).toBeNull();
    expect(result[0].video_description).toBeNull();
    expect(result[0].youtube_url).toBe(testContent.youtube_url);
    expect(result[0].social_media_post).toBe(testContent.social_media_post);
  });

  it('should verify records are saved correctly in database', async () => {
    // Create and insert test content
    const testContent = {
      youtube_url: 'https://youtube.com/watch?v=dbtest',
      video_title: 'Database Test Video',
      video_description: 'Testing database persistence',
      social_media_post: 'Testing database! #db',
      email_subject: 'DB Test Subject',
      email_body: 'Database test email body',
      email_cta: 'Test CTA'
    };

    await db.insert(contentGenerationsTable)
      .values(testContent)
      .execute();

    // Use handler to retrieve content
    const result = await getAllContent();

    // Verify content matches what was inserted
    expect(result).toHaveLength(1);
    const content = result[0];
    
    expect(content.youtube_url).toBe(testContent.youtube_url);
    expect(content.video_title).toBe(testContent.video_title);
    expect(content.video_description).toBe(testContent.video_description);
    expect(content.social_media_post).toBe(testContent.social_media_post);
    expect(content.email_subject).toBe(testContent.email_subject);
    expect(content.email_body).toBe(testContent.email_body);
    expect(content.email_cta).toBe(testContent.email_cta);

    // Verify auto-generated fields
    expect(typeof content.id).toBe('number');
    expect(content.id).toBeGreaterThan(0);
    expect(content.created_at).toBeInstanceOf(Date);
    expect(content.created_at.getTime()).toBeLessThanOrEqual(new Date().getTime());
  });
});