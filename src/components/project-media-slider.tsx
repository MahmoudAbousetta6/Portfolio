'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Play, Pause, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface MediaItem {
  type: 'image' | 'video';
  url: string;
  title: string;
  videoId?: string; // For YouTube videos
}

interface ProjectMediaSliderProps {
  images: string[];
  videoUrls?: string[];
  title: string;
  autoPlay?: boolean;
  interval?: number;
}

export function ProjectMediaSlider({ 
  images, 
  videoUrls = [], 
  title, 
  autoPlay = false, 
  interval = 5000 
}: ProjectMediaSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [playingVideos, setPlayingVideos] = useState<Set<number>>(new Set());

  // Create media items array
  const mediaItems: MediaItem[] = [];
  
  // Add videos first if they exist
  videoUrls.forEach((videoUrl, index) => {
    const videoId = extractYouTubeId(videoUrl);
    if (videoId) {
      mediaItems.push({
        type: 'video',
        url: videoUrl,
        title: `${title} - Video ${index + 1}`,
        videoId
      });
    }
  });
  
  // Add images
  images.forEach((imageUrl, index) => {
    mediaItems.push({
      type: 'image',
      url: imageUrl,
      title: `${title} - Image ${index + 1}`
    });
  });

  const goToNext = () => {
    if (mediaItems.length <= 1) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev + 1) % mediaItems.length);
    setTimeout(() => setIsTransitioning(false), 500);
  };

  const goToPrevious = () => {
    if (mediaItems.length <= 1) return;
    setIsTransitioning(true);
    setCurrentIndex((prev) => (prev - 1 + mediaItems.length) % mediaItems.length);
    setTimeout(() => setIsTransitioning(false), 500);
  };

  const goToSlide = (index: number) => {
    if (index === currentIndex) return;
    setIsTransitioning(true);
    setCurrentIndex(index);
    setTimeout(() => setIsTransitioning(false), 500);
  };

  const handleVideoPlay = (videoIndex: number) => {
    setPlayingVideos(prev => new Set([...prev, videoIndex]));
  };

  const handleVideoPause = (videoIndex: number) => {
    setPlayingVideos(prev => {
      const newSet = new Set(prev);
      newSet.delete(videoIndex);
      return newSet;
    });
  };

  // Pause videos when switching slides
  useEffect(() => {
    if (playingVideos.size > 0) {
      setPlayingVideos(new Set());
    }
  }, [currentIndex]);

  const handleExternalLink = () => {
    if (mediaItems[currentIndex]?.type === 'video') {
      window.open(mediaItems[currentIndex].url, '_blank', 'noopener,noreferrer');
    }
  };

  if (!mediaItems || mediaItems.length === 0) {
    return (
      <div className="w-full aspect-video bg-secondary/20 rounded-lg flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <p>No media available</p>
          <p className="text-xs mt-2">Debug: {images.length} images, {videoUrls.length} videos</p>
        </div>
      </div>
    );
  }

  const currentItem = mediaItems[currentIndex];
  const hasMultipleItems = mediaItems.length > 1;
  const isCurrentVideo = currentItem?.type === 'video';
  const isCurrentVideoPlaying = isCurrentVideo && playingVideos.has(currentIndex);

  return (
    <div className="relative w-full">
      {/* Main Slider Container */}
      <div className="relative w-full aspect-video rounded-lg overflow-hidden">
        {/* Main Media Display */}
        <div className="relative w-full h-full overflow-hidden">
          <div className="relative w-full h-full">
            {mediaItems.map((item, index) => (
              <div 
                key={index} 
                className={`absolute inset-0 w-full h-full ${index === currentIndex ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'} transition-opacity duration-300`}
              >
                {item.type === 'video' ? (
                  // Video Display
                  <div className="w-full h-full">
                    {!playingVideos.has(index) ? (
                      // Video Thumbnail with Play Button
                      <div className="relative w-full h-full cursor-pointer group" onClick={() => handleVideoPlay(index)}>
                        <img
                          src={`https://img.youtube.com/vi/${item.videoId}/maxresdefault.jpg`}
                          alt={item.title}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = `https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`;
                          }}
                        />
                        
                        {/* Play button overlay */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-red-600 hover:bg-red-700 text-white rounded-full p-4 transition-all duration-200 group-hover:scale-110">
                            <Play className="h-8 w-8 ml-1" />
                          </div>
                        </div>
                        
                        {/* Video title overlay */}
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <h3 className="text-white font-medium text-sm md:text-base drop-shadow-lg">{item.title}</h3>
                        </div>
                      </div>
                    ) : (
                      // Embedded YouTube Player
                      <div className="relative w-full h-full">
                        <iframe
                          src={`https://www.youtube.com/embed/${item.videoId}?autoplay=1&rel=0&modestbranding=1&showinfo=0&controls=1`}
                          title={item.title}
                          className="w-full h-full"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          onLoad={() => handleVideoPlay(index)}
                        />
                        {/* Close button for video */}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 right-2 text-white border-0 z-10"
                          onClick={() => handleVideoPause(index)}
                        >
                          <span className="text-lg">×</span>
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  // Image Display
                  <div className="relative w-full h-full flex items-center justify-center">
                    <img
                      src={item.url}
                      alt={item.title}
                      className="max-w-full max-h-full object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='800' height='450' viewBox='0 0 800 450'%3E%3Cdefs%3E%3ClinearGradient id='bg' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23f8fafc;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23e2e8f0;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='450' fill='url(%23bg)'/%3E%3Cg fill='%23cbd5e1'%3E%3Cpath d='M400 150c-55.2 0-100 44.8-100 100s44.8 100 100 100 100-44.8 100-100-44.8-100-100-100zm0 160c-33.1 0-60-26.9-60-60s26.9-60 60-60 60 26.9 60 60-26.9 60-60 60z'/%3E%3Cpath d='M400 120c-71.7 0-130 58.3-130 130s58.3 130 130 130 130-58.3 130-130-58.3-130-130-130zm0 240c-60.7 0-110-49.3-110-110s49.3-110 110-110 110 49.3 110 110-49.3 110-110 110z'/%3E%3C/g%3E%3Ctext x='400' y='320' font-family='system-ui, -apple-system, sans-serif' font-size='24' font-weight='500' text-anchor='middle' fill='%2394a3b8'%3EProject Image%3C/text%3E%3C/svg%3E";
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Navigation Arrows */}
        {hasMultipleItems && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2 text-white border-0 z-20"
              onClick={goToPrevious}
            >
              <ChevronLeft className="h-6 w-6" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-white border-0 z-20"
              onClick={goToNext}
            >
              <ChevronRight className="h-6 w-6" />
            </Button>
          </>
        )}

        {/* External Link Button (for videos) */}
        {isCurrentVideo && !isCurrentVideoPlaying && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 text-white border-0 z-20"
            onClick={handleExternalLink}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        )}


      </div>

      {/* Controls Below Slider */}
      {hasMultipleItems && (
        <div className="flex items-center justify-center mt-4 px-2">
          {/* Thumbnails Indicator */}
          <div className="flex gap-2">
            {mediaItems.map((item, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={cn(
                  "w-16 h-12 rounded-lg overflow-hidden border-2 transition-all duration-200 hover:scale-105",
                  index === currentIndex
                    ? "border-primary scale-110"
                    : "border-muted hover:border-muted-foreground"
                )}
              >
                {item.type === 'video' ? (
                  // Video thumbnail
                  <div className="relative w-full h-full bg-gray-200">
                    <img
                      src={`https://img.youtube.com/vi/${item.videoId}/mqdefault.jpg`}
                      alt={item.title}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = `https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`;
                      }}
                    />
                    {/* Play icon overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <div className="bg-red-600 text-white rounded-full p-1">
                        <Play className="h-3 w-3" />
                      </div>
                    </div>
                  </div>
                ) : (
                  // Image thumbnail
                  <div className="w-full h-full bg-gray-200">
                    <img
                      src={item.url}
                      alt={item.title}
                      className="w-full h-full object-contain"
                                             onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='48' viewBox='0 0 64 48'%3E%3Cdefs%3E%3ClinearGradient id='bg' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%23f8fafc;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23e2e8f0;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='64' height='48' fill='url(%23bg)'/%3E%3Cg fill='%23cbd5e1'%3E%3Cpath d='M32 12c-4.4 0-8 3.6-8 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-2.2 0-4-1.8-4-4s1.8-4 4-4 4 1.8 4 4-1.8 4-4 4z'/%3E%3Cpath d='M32 10c-5.7 0-10.4 4.7-10.4 10.4S26.3 30.8 32 30.8s10.4-4.7 10.4-10.4S37.7 10 32 10zm0 19.2c-4.9 0-8.8-3.9-8.8-8.8s3.9-8.8 8.8-8.8 8.8 3.9 8.8 8.8-3.9 8.8-8.8 8.8z'/%3E%3C/g%3E%3C/svg%3E";
                       }}
                    />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Helper function to extract YouTube video ID
function extractYouTubeId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/v\/([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  return null;
}
