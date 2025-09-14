import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { type YoutubeVideoMetadata } from '../schema';
import { generateMarketingContentWithAI } from '../handlers/generate_marketing_content_with_ai';

// Test metadata samples
const fullMetadata: YoutubeVideoMetadata = {
  title: 'How to Build Amazing Web Applications',
  description: 'Learn the fundamentals of modern web development with practical examples and real-world projects. This comprehensive guide covers everything from basic HTML to advanced JavaScript frameworks.',
  url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
};

const titleOnlyMetadata: YoutubeVideoMetadata = {
  title: 'JavaScript Tips and Tricks',
  description: null,
  url: 'https://youtu.be/abc123'
};

const minimalMetadata: YoutubeVideoMetadata = {
  title: null,
  description: null,
  url: 'https://www.youtube.com/watch?v=xyz789'
};

const longDescriptionMetadata: YoutubeVideoMetadata = {
  title: 'Advanced React Patterns',
  description: 'This is a very long description that goes on and on with lots of details about React patterns, hooks, context, state management, performance optimization, testing strategies, deployment techniques, and much more content that exceeds the typical length limits we might want to impose on descriptions when generating marketing content to ensure readability and engagement.',
  url: 'https://www.youtube.com/watch?v=react123'
};

describe('generateMarketingContentWithAI', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should generate marketing content with full metadata', async () => {
    const result = await generateMarketingContentWithAI(fullMetadata);

    // Verify all required fields are present
    expect(result.social_media_post).toBeDefined();
    expect(result.email_subject).toBeDefined();
    expect(result.email_body).toBeDefined();
    expect(result.email_cta).toBeDefined();

    // Verify content is not empty
    expect(result.social_media_post.length).toBeGreaterThan(0);
    expect(result.email_subject.length).toBeGreaterThan(0);
    expect(result.email_body.length).toBeGreaterThan(0);
    expect(result.email_cta.length).toBeGreaterThan(0);

    // Verify content includes video title
    expect(result.social_media_post).toContain('How to Build Amazing Web Applications');
    expect(result.email_subject).toContain('How to Build Amazing Web Applications');
    expect(result.email_body).toContain('How to Build Amazing Web Applications');

    // Verify URL is included in social media post
    expect(result.social_media_post).toContain(fullMetadata.url);
  });

  it('should generate marketing content with title only', async () => {
    const result = await generateMarketingContentWithAI(titleOnlyMetadata);

    // Verify all required fields are present
    expect(result.social_media_post).toBeDefined();
    expect(result.email_subject).toBeDefined();
    expect(result.email_body).toBeDefined();
    expect(result.email_cta).toBeDefined();

    // Verify content includes available title
    expect(result.social_media_post).toContain('JavaScript Tips and Tricks');
    expect(result.email_subject).toContain('JavaScript Tips and Tricks');
    expect(result.email_body).toContain('JavaScript Tips and Tricks');

    // Verify URL is included
    expect(result.social_media_post).toContain(titleOnlyMetadata.url);
  });

  it('should generate marketing content with minimal metadata', async () => {
    const result = await generateMarketingContentWithAI(minimalMetadata);

    // Verify all required fields are present even with minimal data
    expect(result.social_media_post).toBeDefined();
    expect(result.email_subject).toBeDefined();
    expect(result.email_body).toBeDefined();
    expect(result.email_cta).toBeDefined();

    // Verify content is not empty
    expect(result.social_media_post.length).toBeGreaterThan(0);
    expect(result.email_subject.length).toBeGreaterThan(0);
    expect(result.email_body.length).toBeGreaterThan(0);
    expect(result.email_cta.length).toBeGreaterThan(0);

    // Verify URL is still included
    expect(result.social_media_post).toContain(minimalMetadata.url);
  });

  it('should handle long descriptions appropriately', async () => {
    const result = await generateMarketingContentWithAI(longDescriptionMetadata);

    // Verify content is generated successfully
    expect(result.social_media_post).toBeDefined();
    expect(result.email_subject).toBeDefined();
    expect(result.email_body).toBeDefined();
    expect(result.email_cta).toBeDefined();

    // Verify title is included
    expect(result.email_subject).toContain('Advanced React Patterns');
    expect(result.email_body).toContain('Advanced React Patterns');

    // Verify social media post has reasonable length (not too long)
    expect(result.social_media_post.length).toBeLessThan(500);
  });

  it('should generate contextual social media content', async () => {
    const result = await generateMarketingContentWithAI(fullMetadata);

    const socialPost = result.social_media_post;

    // Should include engaging elements
    expect(socialPost).toMatch(/[🔥✨🚀💡🎯]/); // Should contain emoji
    expect(socialPost).toMatch(/#\w+/); // Should contain hashtags
    expect(socialPost.toLowerCase()).toContain('watch'); // Should have watch CTA
    expect(socialPost).toContain(fullMetadata.url); // Should include URL
  });

  it('should generate professional email content', async () => {
    const result = await generateMarketingContentWithAI(fullMetadata);

    const emailBody = result.email_body;

    // Should have professional structure
    expect(emailBody.toLowerCase()).toContain('hi'); // Should have greeting
    expect(emailBody).toContain('•'); // Should have bullet points
    expect(emailBody.toLowerCase()).toContain('regards'); // Should have closing
    expect(emailBody.length).toBeGreaterThan(200); // Should be substantial
  });

  it('should generate actionable CTAs', async () => {
    const result = await generateMarketingContentWithAI(fullMetadata);

    const cta = result.email_cta;

    // Should be action-oriented
    expect(cta.toLowerCase()).toMatch(/(watch|click|discover|access|start)/);
    expect(cta).toContain('→'); // Should have arrow indicator
    expect(cta.length).toBeGreaterThan(10); // Should be meaningful
    expect(cta.length).toBeLessThan(50); // But not too long
  });

  it('should generate varied content for different inputs', async () => {
    // Generate content multiple times to check for variation
    const result1 = await generateMarketingContentWithAI(fullMetadata);
    const result2 = await generateMarketingContentWithAI(titleOnlyMetadata);

    // Content should be different for different inputs
    expect(result1.social_media_post).not.toEqual(result2.social_media_post);
    expect(result1.email_subject).not.toEqual(result2.email_subject);
    expect(result1.email_body).not.toEqual(result2.email_body);

    // But structure should be consistent
    expect(result1.social_media_post).toContain(fullMetadata.url);
    expect(result2.social_media_post).toContain(titleOnlyMetadata.url);
  });

  it('should handle special characters in titles', async () => {
    const specialMetadata: YoutubeVideoMetadata = {
      title: 'How to Use "Advanced" JavaScript & React (100% Guide)',
      description: 'Special characters: @#$%^&*()[]{}|;:,.<>?',
      url: 'https://www.youtube.com/watch?v=special123'
    };

    const result = await generateMarketingContentWithAI(specialMetadata);

    // Should handle special characters without breaking
    expect(result.social_media_post).toBeDefined();
    expect(result.email_subject).toBeDefined();
    expect(result.email_body).toBeDefined();
    expect(result.email_cta).toBeDefined();

    // Should preserve title content
    expect(result.email_subject).toContain('Advanced');
    expect(result.email_body).toContain('JavaScript');
  });

  it('should process content generation within reasonable time', async () => {
    const startTime = Date.now();
    await generateMarketingContentWithAI(fullMetadata);
    const endTime = Date.now();

    // Should complete within reasonable time (allowing for simulation delay)
    expect(endTime - startTime).toBeLessThan(1000); // Less than 1 second
  });
});