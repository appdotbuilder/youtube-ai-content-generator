import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { extractYoutubeMetadata } from '../handlers/extract_youtube_metadata';

describe('extractYoutubeMetadata', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  // Mock successful YouTube page response
  const mockSuccessfulResponse = (title: string, description: string) => {
    const mockHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>${title} - YouTube</title>
        <meta name="description" content="${description}" />
        <meta property="og:title" content="${title}" />
        <meta property="og:description" content="${description}" />
      </head>
      <body>
        <script>
          var ytInitialData = {
            "contents": {
              "videoDetails": {
                "title": "${title}",
                "shortDescription": "${description}"
              }
            }
          };
        </script>
      </body>
      </html>
    `;

    (global as any).fetch = mock(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        text: () => Promise.resolve(mockHtml),
      } as Response)
    );
  };

  // Mock failed response
  const mockFailedResponse = (status: number = 404) => {
    (global as any).fetch = mock(() =>
      Promise.resolve({
        ok: false,
        status,
        statusText: status === 404 ? 'Not Found' : 'Error',
        text: () => Promise.resolve(''),
      } as Response)
    );
  };

  it('should extract metadata from standard YouTube URL', async () => {
    const testTitle = 'Amazing Test Video';
    const testDescription = 'This is a test video description with useful content.';
    mockSuccessfulResponse(testTitle, testDescription);

    const result = await extractYoutubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

    expect(result.title).toEqual(testTitle);
    expect(result.description).toEqual(testDescription);
    expect(result.url).toEqual('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('should extract metadata from youtu.be URL format', async () => {
    const testTitle = 'Short URL Test Video';
    const testDescription = 'Testing short URL format extraction.';
    mockSuccessfulResponse(testTitle, testDescription);

    const result = await extractYoutubeMetadata('https://youtu.be/dQw4w9WgXcQ');

    expect(result.title).toEqual(testTitle);
    expect(result.description).toEqual(testDescription);
    expect(result.url).toEqual('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('should extract metadata from embed URL format', async () => {
    const testTitle = 'Embed URL Test';
    const testDescription = 'Testing embed URL format.';
    mockSuccessfulResponse(testTitle, testDescription);

    const result = await extractYoutubeMetadata('https://www.youtube.com/embed/dQw4w9WgXcQ');

    expect(result.title).toEqual(testTitle);
    expect(result.description).toEqual(testDescription);
    expect(result.url).toEqual('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('should handle URLs with additional parameters', async () => {
    const testTitle = 'Video with Timestamp';
    const testDescription = 'Testing URL with timestamp parameter.';
    mockSuccessfulResponse(testTitle, testDescription);

    const result = await extractYoutubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=30s');

    expect(result.title).toEqual(testTitle);
    expect(result.description).toEqual(testDescription);
    expect(result.url).toEqual('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('should decode HTML entities in title and description', async () => {
    const encodedTitle = 'Test &quot;Video&quot; &amp; More';
    const encodedDescription = 'Description with &lt;html&gt; entities &amp; symbols';
    const expectedTitle = 'Test "Video" & More';
    const expectedDescription = 'Description with <html> entities & symbols';

    const mockHtml = `
      <html>
      <head>
        <title>${encodedTitle} - YouTube</title>
        <meta name="description" content="${encodedDescription}" />
      </head>
      </html>
    `;

    (global as any).fetch = mock(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        text: () => Promise.resolve(mockHtml),
      } as Response)
    );

    const result = await extractYoutubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

    expect(result.title).toEqual(expectedTitle);
    expect(result.description).toEqual(expectedDescription);
  });

  it('should handle missing title gracefully', async () => {
    const testDescription = 'Description without title';
    const mockHtml = `
      <html>
      <head>
        <meta name="description" content="${testDescription}" />
      </head>
      </html>
    `;

    (global as any).fetch = mock(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        text: () => Promise.resolve(mockHtml),
      } as Response)
    );

    const result = await extractYoutubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

    expect(result.title).toBeNull();
    expect(result.description).toEqual(testDescription);
    expect(result.url).toEqual('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('should handle missing description gracefully', async () => {
    const testTitle = 'Title without description';
    const mockHtml = `
      <html>
      <head>
        <title>${testTitle} - YouTube</title>
      </head>
      </html>
    `;

    (global as any).fetch = mock(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        text: () => Promise.resolve(mockHtml),
      } as Response)
    );

    const result = await extractYoutubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

    expect(result.title).toEqual(testTitle);
    expect(result.description).toBeNull();
    expect(result.url).toEqual('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('should handle both title and description missing', async () => {
    const mockHtml = '<html><head></head><body></body></html>';

    (global as any).fetch = mock(() =>
      Promise.resolve({
        ok: true,
        status: 200,
        text: () => Promise.resolve(mockHtml),
      } as Response)
    );

    const result = await extractYoutubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

    expect(result.title).toBeNull();
    expect(result.description).toBeNull();
    expect(result.url).toEqual('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  });

  it('should throw error for invalid YouTube URL', async () => {
    await expect(extractYoutubeMetadata('https://invalid-url.com/watch?v=123'))
      .rejects.toThrow(/Invalid YouTube URL/i);
  });

  it('should throw error for malformed URL', async () => {
    await expect(extractYoutubeMetadata('not-a-url'))
      .rejects.toThrow(/Invalid YouTube URL/i);
  });

  it('should throw error for YouTube URL without video ID', async () => {
    await expect(extractYoutubeMetadata('https://www.youtube.com/'))
      .rejects.toThrow(/Invalid YouTube URL/i);
  });

  it('should throw error when YouTube page is not found', async () => {
    mockFailedResponse(404);

    await expect(extractYoutubeMetadata('https://www.youtube.com/watch?v=nonexistent'))
      .rejects.toThrow(/Failed to fetch YouTube page: 404/i);
  });

  it('should throw error when YouTube returns server error', async () => {
    mockFailedResponse(500);

    await expect(extractYoutubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ'))
      .rejects.toThrow(/Failed to fetch YouTube page: 500/i);
  });

  it('should handle network failure gracefully', async () => {
    (global as any).fetch = mock(() => Promise.reject(new Error('Network error')));

    await expect(extractYoutubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ'))
      .rejects.toThrow(/Network error/i);
  });

  it('should extract video ID correctly from various URL formats', async () => {
    const testTitle = 'URL Format Test';
    const testDescription = 'Testing various URL formats';
    mockSuccessfulResponse(testTitle, testDescription);

    const urls = [
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/dQw4w9WgXcQ',
      'https://www.youtube.com/embed/dQw4w9WgXcQ',
      'https://www.youtube.com/v/dQw4w9WgXcQ'
    ];

    for (const url of urls) {
      const result = await extractYoutubeMetadata(url);
      expect(result.url).toEqual('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
      expect(result.title).toEqual(testTitle);
    }
  });

  it('should handle empty video ID gracefully', async () => {
    await expect(extractYoutubeMetadata('https://www.youtube.com/watch?v='))
      .rejects.toThrow(/Invalid YouTube URL/i);
  });

  it('should handle long video descriptions', async () => {
    const testTitle = 'Long Description Video';
    const longDescription = 'A'.repeat(1000) + ' This is a very long description that tests our ability to handle large amounts of text content.';
    mockSuccessfulResponse(testTitle, longDescription);

    const result = await extractYoutubeMetadata('https://www.youtube.com/watch?v=dQw4w9WgXcQ');

    expect(result.title).toEqual(testTitle);
    expect(result.description).toEqual(longDescription);
    expect(result.description!.length).toBeGreaterThan(1000);
  });
});