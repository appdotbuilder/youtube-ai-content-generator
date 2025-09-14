import { db } from '../db';
import { contentGenerationsTable } from '../db/schema';
import { type GenerateContentInput, type ContentGeneration } from '../schema';

// Simple YouTube metadata extractor (in a real implementation, you might use YouTube API)
async function extractYouTubeMetadata(url: string) {
  try {
    // For this implementation, we'll simulate metadata extraction
    // In production, you would use YouTube API or web scraping
    const response = await fetch(url);
    const html = await response.text();
    
    // Extract title from HTML (basic regex - in production use proper HTML parser)
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(' - YouTube', '').trim() : null;
    
    // Extract description from meta tags
    const descriptionMatch = html.match(/<meta name="description" content="([^"]+)"/i);
    const description = descriptionMatch ? descriptionMatch[1] : null;
    
    return { title, description };
  } catch (error) {
    console.error('Failed to extract YouTube metadata:', error);
    // Return null values if extraction fails
    return { title: null, description: null };
  }
}

// Generate marketing content using AI (simulated - in production use Claude AI SDK)
function generateMarketingContent(videoTitle: string | null, videoDescription: string | null) {
  // This simulates AI-generated content based on video metadata
  // In production, you would use Claude AI SDK to analyze content and generate marketing materials
  
  const contentBase = videoTitle || 'this amazing video';
  
  return {
    social_media_post: `🔥 Just discovered ${contentBase}! This is exactly what you need to see. Don't miss out on these incredible insights! #MustWatch #VideoContent`,
    email_subject: `You won't believe what I found: ${contentBase}`,
    email_body: `Hi there!\n\nI just came across ${contentBase} and had to share it with you immediately.\n\n${videoDescription ? videoDescription.substring(0, 200) + '...' : 'This video contains valuable insights that could transform your perspective.'}\n\nThe content is packed with actionable advice that you can implement right away. I highly recommend taking a few minutes to watch it.\n\nBest regards,\nYour Content Team`,
    email_cta: `Watch the Video Now`
  };
}

export async function generateContent(input: GenerateContentInput): Promise<ContentGeneration> {
  try {
    // Step 1: Extract YouTube video metadata
    const { title, description } = await extractYouTubeMetadata(input.youtube_url);
    
    // Step 2: Generate marketing content using AI (simulated)
    const marketingContent = generateMarketingContent(title, description);
    
    // Step 3: Save the generated content to the database
    const result = await db.insert(contentGenerationsTable)
      .values({
        youtube_url: input.youtube_url,
        video_title: title,
        video_description: description,
        social_media_post: marketingContent.social_media_post,
        email_subject: marketingContent.email_subject,
        email_body: marketingContent.email_body,
        email_cta: marketingContent.email_cta
      })
      .returning()
      .execute();
    
    // Step 4: Return the complete content generation record
    return result[0];
  } catch (error) {
    console.error('Content generation failed:', error);
    throw error;
  }
}