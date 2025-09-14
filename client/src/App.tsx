import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { trpc } from '@/utils/trpc';
import { useState, useEffect, useCallback } from 'react';
import { Copy, Youtube, Mail, MessageCircle, Clock, ExternalLink, Sparkles } from 'lucide-react';
import type { ContentGeneration, GenerateContentInput } from '../../server/src/schema';

function App() {
  const [content, setContent] = useState<ContentGeneration[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<GenerateContentInput>({
    youtube_url: ''
  });

  const loadContent = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await trpc.getAllContent.query();
      setContent(result);
    } catch (error) {
      console.error('Failed to load content:', error);
      // Don't show error on initial load - backend might be starting up
      // Only show error if user explicitly tries to load content
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.youtube_url.trim()) return;

    setIsGenerating(true);
    setError(null);
    setSuccess(null);
    
    try {
      const result = await trpc.generateContent.mutate(formData);
      setContent((prev: ContentGeneration[]) => [result, ...prev]);
      setFormData({ youtube_url: '' });
      setSuccess('🎉 Marketing content generated successfully!');
    } catch (error) {
      console.error('Failed to generate content:', error);
      setError('Failed to generate content. Please check the YouTube URL and try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = async (text: string, type: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setSuccess(`${type} copied to clipboard!`);
      setTimeout(() => setSuccess(null), 3000);
    } catch {
      setError('Failed to copy to clipboard');
    }
  };

  const getYouTubeVideoId = (url: string) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl">
              <Sparkles className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Marketing Agent
            </h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Transform your YouTube videos into powerful marketing content. Generate engaging social media posts 
            and compelling email campaigns with AI-powered insights.
          </p>
        </div>

        {/* Status Messages */}
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertDescription className="text-red-700">
              <div className="flex items-center justify-between">
                <span>{error}</span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setError(null)}
                  className="h-6 w-6 p-0 hover:bg-red-100"
                >
                  ×
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}
        
        {success && (
          <Alert className="mb-6 border-green-200 bg-green-50">
            <AlertDescription className="text-green-700">
              <div className="flex items-center justify-between">
                <span>{success}</span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setSuccess(null)}
                  className="h-6 w-6 p-0 hover:bg-green-100"
                >
                  ×
                </Button>
              </div>
            </AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-1">
            <Card className="sticky top-6 shadow-lg border-0 bg-white/80 backdrop-blur">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-xl">
                  <Youtube className="h-5 w-5 text-red-500" />
                  Generate Content
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleGenerate} className="space-y-4">
                  <div>
                    <Input
                      placeholder="Paste YouTube URL here..."
                      value={formData.youtube_url}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setFormData((prev: GenerateContentInput) => ({ 
                          ...prev, 
                          youtube_url: e.target.value 
                        }))
                      }
                      className="h-12 text-base"
                      required
                    />
                    <p className="text-sm text-gray-500 mt-2">
                      Enter a YouTube video URL (youtube.com or youtu.be)
                    </p>
                  </div>
                  
                  <Button 
                    type="submit" 
                    disabled={isGenerating || !formData.youtube_url.trim()}
                    className="w-full h-12 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    {isGenerating ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                        Generating Content...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Marketing Content
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">What we'll generate:</h3>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li className="flex items-center gap-2">
                      <MessageCircle className="h-3 w-3" />
                      Social media post
                    </li>
                    <li className="flex items-center gap-2">
                      <Mail className="h-3 w-3" />
                      Email campaign with subject & CTA
                    </li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Content List Section */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-semibold text-gray-900">
                Generated Content
              </h2>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="px-3 py-1">
                  {content.length} generations
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setError(null);
                    loadContent();
                  }}
                  disabled={isLoading}
                  className="h-8"
                >
                  {isLoading ? 'Loading...' : 'Refresh'}
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="shadow-lg border-0">
                    <CardContent className="p-6">
                      <Skeleton className="h-4 w-3/4 mb-4" />
                      <Skeleton className="h-20 w-full mb-4" />
                      <div className="grid md:grid-cols-2 gap-4">
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : content.length === 0 ? (
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur">
                <CardContent className="p-12 text-center">
                  <div className="p-4 bg-gray-100 rounded-full w-16 h-16 mx-auto mb-4">
                    <Youtube className="h-8 w-8 text-gray-400 mx-auto" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No content generated yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Enter a YouTube URL above to generate your first marketing content
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {content.map((item: ContentGeneration) => (
                  <Card key={item.id} className="shadow-lg border-0 bg-white/90 backdrop-blur hover:shadow-xl transition-all duration-300">
                    <CardContent className="p-6">
                      {/* Video Info Header */}
                      <div className="flex items-start gap-4 mb-6">
                        {getYouTubeVideoId(item.youtube_url) && (
                          <img
                            src={`https://img.youtube.com/vi/${getYouTubeVideoId(item.youtube_url)}/mqdefault.jpg`}
                            alt="Video thumbnail"
                            className="w-24 h-16 object-cover rounded-lg shadow-md"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2">
                            {item.video_title || 'YouTube Video'}
                          </h3>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {item.created_at.toLocaleDateString('en-US', {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </div>
                            <a
                              href={item.youtube_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors"
                            >
                              <ExternalLink className="h-3 w-3" />
                              View Video
                            </a>
                          </div>
                        </div>
                      </div>

                      <Separator className="my-6" />

                      {/* Generated Content */}
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Social Media Post */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold flex items-center gap-2 text-gray-800">
                              <MessageCircle className="h-4 w-4 text-blue-500" />
                              Social Media Post
                            </h4>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(item.social_media_post, 'Social media post')}
                              className="h-8 w-8 p-0"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-100">
                            <p className="text-sm text-gray-700 whitespace-pre-wrap">
                              {item.social_media_post}
                            </p>
                          </div>
                        </div>

                        {/* Email Campaign */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold flex items-center gap-2 text-gray-800">
                              <Mail className="h-4 w-4 text-green-500" />
                              Email Campaign
                            </h4>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => copyToClipboard(
                                `Subject: ${item.email_subject}\n\n${item.email_body}\n\n${item.email_cta}`, 
                                'Email campaign'
                              )}
                              className="h-8 w-8 p-0"
                            >
                              <Copy className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg border border-green-100 space-y-3">
                            <div>
                              <p className="text-xs font-medium text-green-700 mb-1">SUBJECT:</p>
                              <p className="text-sm font-semibold text-gray-800">{item.email_subject}</p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-green-700 mb-1">BODY:</p>
                              <p className="text-sm text-gray-700 whitespace-pre-wrap">
                                {item.email_body}
                              </p>
                            </div>
                            <div>
                              <p className="text-xs font-medium text-green-700 mb-1">CALL TO ACTION:</p>
                              <p className="text-sm font-medium text-gray-800 bg-white px-3 py-2 rounded border border-green-200">
                                {item.email_cta}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;