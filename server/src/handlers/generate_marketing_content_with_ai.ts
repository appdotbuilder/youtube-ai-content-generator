import { type YoutubeVideoMetadata, type GeneratedMarketingContent } from '../schema';

export async function generateMarketingContentWithAI(metadata: YoutubeVideoMetadata): Promise<GeneratedMarketingContent> {
  try {
    // Create a comprehensive prompt based on available metadata
    const prompt = buildMarketingPrompt(metadata);
    
    // Simulate AI content generation with realistic marketing content
    // In a real implementation, this would call Claude AI API
    const generatedContent = await simulateAIContentGeneration(prompt, metadata);
    
    return generatedContent;
  } catch (error) {
    console.error('AI content generation failed:', error);
    throw error;
  }
}

function buildMarketingPrompt(metadata: YoutubeVideoMetadata): string {
  const { title, description, url } = metadata;
  
  let prompt = `Generate marketing content for a YouTube video with the following details:\n`;
  prompt += `URL: ${url}\n`;
  
  if (title) {
    prompt += `Title: ${title}\n`;
  } else {
    prompt += `Title: Not available\n`;
  }
  
  if (description) {
    prompt += `Description: ${description.substring(0, 500)}${description.length > 500 ? '...' : ''}\n`;
  } else {
    prompt += `Description: Not available\n`;
  }
  
  prompt += `\nPlease create:
1. An engaging social media post (suitable for X/Twitter and Facebook)
2. A compelling email subject line
3. A professional email body
4. A clear call-to-action

Focus on creating content that drives engagement and conversions.`;

  return prompt;
}

async function simulateAIContentGeneration(prompt: string, metadata: YoutubeVideoMetadata): Promise<GeneratedMarketingContent> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const title = metadata.title || 'this amazing video';
  const hasDescription = Boolean(metadata.description && metadata.description.length > 0);
  
  // Generate contextual content based on available metadata
  const socialMediaPost = generateSocialMediaPost(title, metadata.url, hasDescription);
  const emailSubject = generateEmailSubject(title);
  const emailBody = generateEmailBody(title, metadata.url, hasDescription);
  const emailCta = generateCallToAction();
  
  return {
    social_media_post: socialMediaPost,
    email_subject: emailSubject,
    email_body: emailBody,
    email_cta: emailCta
  };
}

function generateSocialMediaPost(title: string, url: string, hasDescription: boolean): string {
  const hooks = [
    "🔥 Just discovered something incredible!",
    "✨ This will change how you think about",
    "🚀 Ready to level up? Check this out:",
    "💡 Mind-blowing insights in this video:",
    "🎯 Perfect timing for this content:"
  ];
  
  const hook = hooks[Math.floor(Math.random() * hooks.length)];
  
  if (hasDescription) {
    return `${hook} "${title}" 

This video delivers exactly what you need to know. Don't miss out on these valuable insights!

👉 Watch now: ${url}

#VideoContent #Learning #MustWatch`;
  } else {
    return `${hook} "${title}"

Sometimes the best content comes when you least expect it. This video is worth your time.

👉 Check it out: ${url}

#VideoContent #Discovery #Recommended`;
  }
}

function generateEmailSubject(title: string): string {
  const templates = [
    `Don't Miss: ${title}`,
    `Exclusive Access: ${title}`,
    `Just for You: ${title}`,
    `Limited Time: ${title}`,
    `Must-Watch: ${title}`
  ];
  
  return templates[Math.floor(Math.random() * templates.length)];
}

function generateEmailBody(title: string, url: string, hasDescription: boolean): string {
  const greeting = "Hi there,";
  const opener = hasDescription 
    ? "I wanted to share something valuable that I think you'll find incredibly useful."
    : "I came across this video and immediately thought of you.";
  
  const body = `${greeting}

${opener}

"${title}" is packed with insights that can make a real difference. Whether you're looking to learn something new or solve a specific challenge, this content delivers.

Here's what makes this special:
• Practical, actionable advice
• Expert insights you won't find everywhere
• Content that's immediately applicable

I don't share content lightly, but this one is worth your time.`;

  const closing = `Best regards,
Your Content Curator`;

  return `${body}

${closing}`;
}

function generateCallToAction(): string {
  const ctas = [
    "Watch the full video now →",
    "Get instant access here →",
    "Start watching immediately →",
    "Discover more inside →",
    "Click to watch now →"
  ];
  
  return ctas[Math.floor(Math.random() * ctas.length)];
}