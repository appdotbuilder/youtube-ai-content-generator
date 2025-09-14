import { type YoutubeVideoMetadata } from '../schema';

export async function extractYoutubeMetadata(youtubeUrl: string): Promise<YoutubeVideoMetadata> {
  try {
    // Normalize the YouTube URL to extract video ID
    const videoId = extractVideoId(youtubeUrl);
    if (!videoId) {
      throw new Error('Invalid YouTube URL: Unable to extract video ID');
    }

    // Use the standard YouTube watch URL format
    const normalizedUrl = `https://www.youtube.com/watch?v=${videoId}`;

    // Fetch the YouTube page HTML
    const response = await fetch(normalizedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch YouTube page: ${response.status} ${response.statusText}`);
    }

    const html = await response.text();

    // Extract title and description using regex patterns
    const title = extractTitle(html);
    const description = extractDescription(html);

    return {
      title,
      description,
      url: normalizedUrl
    };
  } catch (error) {
    console.error('YouTube metadata extraction failed:', error);
    throw error;
  }
}

function extractVideoId(url: string): string | null {
  try {
    const urlObj = new URL(url);
    
    // Handle different YouTube URL formats
    if (urlObj.hostname === 'youtu.be') {
      // Format: https://youtu.be/VIDEO_ID
      return urlObj.pathname.slice(1); // Remove leading slash
    }
    
    if (urlObj.hostname === 'www.youtube.com' || urlObj.hostname === 'youtube.com') {
      // Format: https://www.youtube.com/watch?v=VIDEO_ID
      if (urlObj.pathname === '/watch') {
        return urlObj.searchParams.get('v');
      }
      
      // Format: https://www.youtube.com/embed/VIDEO_ID
      if (urlObj.pathname.startsWith('/embed/')) {
        return urlObj.pathname.split('/embed/')[1];
      }
      
      // Format: https://www.youtube.com/v/VIDEO_ID
      if (urlObj.pathname.startsWith('/v/')) {
        return urlObj.pathname.split('/v/')[1];
      }
    }
    
    return null;
  } catch {
    return null;
  }
}

function extractTitle(html: string): string | null {
  try {
    // Try multiple patterns for extracting title
    const patterns = [
      /<meta name="title" content="([^"]*)"[^>]*>/i,
      /<meta property="og:title" content="([^"]*)"[^>]*>/i,
      /<title>([^<]*)<\/title>/i,
      /"title":"([^"]*)".*?"ownerText"/i
    ];

    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        // Decode HTML entities and clean up
        let title = match[1]
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/\\u0026/g, '&')
          .replace(/\\"/g, '"')
          .trim();

        // Remove " - YouTube" suffix if present
        title = title.replace(/ - YouTube$/, '');
        
        if (title && title.length > 0) {
          return title;
        }
      }
    }

    return null;
  } catch {
    return null;
  }
}

function extractDescription(html: string): string | null {
  try {
    // Try multiple patterns for extracting description
    const patterns = [
      /<meta name="description" content="([^"]*)"[^>]*>/i,
      /<meta property="og:description" content="([^"]*)"[^>]*>/i,
      /"shortDescription":"([^"]*)".*?"isCrawlable"/i,
      /"description":{"simpleText":"([^"]*)"}/i
    ];

    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match && match[1]) {
        // Decode HTML entities and clean up
        let description = match[1]
          .replace(/&quot;/g, '"')
          .replace(/&#39;/g, "'")
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/\\u0026/g, '&')
          .replace(/\\"/g, '"')
          .replace(/\\n/g, '\n')
          .trim();

        if (description && description.length > 0) {
          return description;
        }
      }
    }

    return null;
  } catch {
    return null;
  }
}