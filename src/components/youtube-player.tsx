'use client';

import { useState, useEffect } from 'react';
import { Play, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface YouTubePlayerProps {
  videoUrl: string;
  title: string;
  autoPlay?: boolean;
  showControls?: boolean;
}

export function YouTubePlayer({ 
  videoUrl, 
  title, 
  autoPlay = false, 
  showControls = true 
}: YouTubePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoId, setVideoId] = useState<string | null>(null);

  // Extract YouTube video ID from various URL formats
  useEffect(() => {
    if (!videoUrl) return;

    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /youtube\.com\/v\/([^&\n?#]+)/,
      /youtube\.com\/watch\?.*v=([^&\n?#]+)/
    ];

    for (const pattern of patterns) {
      const match = videoUrl.match(pattern);
      if (match) {
        setVideoId(match[1]);
        break;
      }
    }
  }, [videoUrl]);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  const handleExternalLink = () => {
    window.open(videoUrl, '_blank', 'noopener,noreferrer');
  };

  if (!videoId) {
    return (
      <div className="w-full aspect-video bg-secondary/20 rounded-lg flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <p className="mb-2">Invalid YouTube URL</p>
          <Button variant="outline" onClick={handleExternalLink}>
            <ExternalLink className="mr-2 h-4 w-4" />
            Open in YouTube
          </Button>
        </div>
      </div>
    );
  }

  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=${autoPlay ? 1 : 0}&rel=0&modestbranding=1&showinfo=0&controls=${showControls ? 1 : 0}`;

  return (
    <div className="w-full aspect-video bg-secondary/20 rounded-lg overflow-hidden">
      {!isPlaying ? (
        // Thumbnail with play button overlay
        <div className="relative w-full h-full cursor-pointer" onClick={handlePlay}>
          <img
            src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => {
              // Fallback to medium quality thumbnail if maxresdefault fails
              const target = e.target as HTMLImageElement;
              target.src = `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
            }}
          />
          
          {/* Play button overlay */}
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <div className="bg-red-600 hover:bg-red-700 text-white rounded-full p-4 transition-colors">
              <Play className="h-8 w-8 ml-1" />
            </div>
          </div>
          
          {/* Video title overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
            <h3 className="text-white font-medium">{title}</h3>
          </div>
          
          {/* External link button */}
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white border-0"
            onClick={(e) => {
              e.stopPropagation();
              handleExternalLink();
            }}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        // Embedded YouTube player
        <div className="relative w-full h-full">
          <iframe
            src={embedUrl}
            title={title}
            className="w-full h-full"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
    </div>
  );
}
