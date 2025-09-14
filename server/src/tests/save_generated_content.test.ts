import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { contentGenerationsTable } from '../db/schema';
import { type YoutubeVideoMetadata, type GeneratedMarketingContent } from '../schema';
import { saveGeneratedContent } from '../handlers/save_generated_content';
import { eq } from 'drizzle-orm';

// Test data
const testMetadata: YoutubeVideoMetadata = {
  url: 'https://youtube.com/watch?v=test123',
  title: 'Amazing Video Tutorial',
  description: 'This is a comprehensive tutorial about web development'
};

const testGeneratedContent: GeneratedMarketingContent = {
  social_media_post: 'Check out this amazing tutorial! 🚀 #webdev',
  email_subject: 'New Tutorial: Amazing Video Tutorial',
  email_body: 'Hi there! We just published an amazing new tutorial that you\'ll love.',
  email_cta: 'Watch Now'
};

describe('saveGeneratedContent', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should save content generation with all fields', async () => {
    const result = await saveGeneratedContent(testMetadata, testGeneratedContent);

    // Verify returned data structure
    expect(result.id).toBeDefined();
    expect(typeof result.id).toBe('number');
    expect(result.youtube_url).toEqual('https://youtube.com/watch?v=test123');
    expect(result.video_title).toEqual('Amazing Video Tutorial');
    expect(result.video_description).toEqual('This is a comprehensive tutorial about web development');
    expect(result.social_media_post).toEqual('Check out this amazing tutorial! 🚀 #webdev');
    expect(result.email_subject).toEqual('New Tutorial: Amazing Video Tutorial');
    expect(result.email_body).toEqual('Hi there! We just published an amazing new tutorial that you\'ll love.');
    expect(result.email_cta).toEqual('Watch Now');
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save content to database correctly', async () => {
    const result = await saveGeneratedContent(testMetadata, testGeneratedContent);

    // Query database to verify saved data
    const saved = await db.select()
      .from(contentGenerationsTable)
      .where(eq(contentGenerationsTable.id, result.id))
      .execute();

    expect(saved).toHaveLength(1);
    expect(saved[0].youtube_url).toEqual('https://youtube.com/watch?v=test123');
    expect(saved[0].video_title).toEqual('Amazing Video Tutorial');
    expect(saved[0].video_description).toEqual('This is a comprehensive tutorial about web development');
    expect(saved[0].social_media_post).toEqual('Check out this amazing tutorial! 🚀 #webdev');
    expect(saved[0].email_subject).toEqual('New Tutorial: Amazing Video Tutorial');
    expect(saved[0].email_body).toEqual('Hi there! We just published an amazing new tutorial that you\'ll love.');
    expect(saved[0].email_cta).toEqual('Watch Now');
    expect(saved[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle null video metadata fields', async () => {
    const metadataWithNulls: YoutubeVideoMetadata = {
      url: 'https://youtube.com/watch?v=test456',
      title: null,
      description: null
    };

    const result = await saveGeneratedContent(metadataWithNulls, testGeneratedContent);

    expect(result.youtube_url).toEqual('https://youtube.com/watch?v=test456');
    expect(result.video_title).toBeNull();
    expect(result.video_description).toBeNull();
    expect(result.social_media_post).toEqual(testGeneratedContent.social_media_post);
    expect(result.email_subject).toEqual(testGeneratedContent.email_subject);
    expect(result.email_body).toEqual(testGeneratedContent.email_body);
    expect(result.email_cta).toEqual(testGeneratedContent.email_cta);
  });

  it('should generate unique IDs for multiple saves', async () => {
    const result1 = await saveGeneratedContent(testMetadata, testGeneratedContent);
    
    const secondMetadata: YoutubeVideoMetadata = {
      url: 'https://youtube.com/watch?v=different123',
      title: 'Different Video',
      description: 'Another description'
    };
    
    const result2 = await saveGeneratedContent(secondMetadata, testGeneratedContent);

    expect(result1.id).not.toEqual(result2.id);
    expect(result1.youtube_url).not.toEqual(result2.youtube_url);
    expect(result1.video_title).not.toEqual(result2.video_title);
  });

  it('should handle long content correctly', async () => {
    const longContent: GeneratedMarketingContent = {
      social_media_post: 'A'.repeat(500), // Very long social media post
      email_subject: 'B'.repeat(200), // Very long subject
      email_body: 'C'.repeat(2000), // Very long email body
      email_cta: 'D'.repeat(100) // Long CTA
    };

    const result = await saveGeneratedContent(testMetadata, longContent);

    expect(result.social_media_post).toEqual('A'.repeat(500));
    expect(result.email_subject).toEqual('B'.repeat(200));
    expect(result.email_body).toEqual('C'.repeat(2000));
    expect(result.email_cta).toEqual('D'.repeat(100));
  });

  it('should preserve special characters and emojis', async () => {
    const specialContent: GeneratedMarketingContent = {
      social_media_post: '🚀 Amazing tutorial with special chars: @#$%^&*()[]{}|\\:";\'<>?,./~`',
      email_subject: 'Tutorial 💡 with émojis & àccénts',
      email_body: 'Email with "quotes", \'apostrophes\', and unicode: 你好世界',
      email_cta: 'Click Here → 🎯'
    };

    const result = await saveGeneratedContent(testMetadata, specialContent);

    expect(result.social_media_post).toEqual('🚀 Amazing tutorial with special chars: @#$%^&*()[]{}|\\:";\'<>?,./~`');
    expect(result.email_subject).toEqual('Tutorial 💡 with émojis & àccénts');
    expect(result.email_body).toEqual('Email with "quotes", \'apostrophes\', and unicode: 你好世界');
    expect(result.email_cta).toEqual('Click Here → 🎯');
  });
});