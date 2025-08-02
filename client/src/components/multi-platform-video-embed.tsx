import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Play, Pause, Volume2, VolumeX, SkipForward, SkipBack, Maximize } from "lucide-react";
import VideoProtectionSystem from "@/components/video-protection-system";

export type VideoPlatform = 'youtube' | 'vimeo' | 'facebook' | 'dailymotion' | 'twitch' | 'peertube';

interface MultiPlatformVideoEmbedProps {
  platform: VideoPlatform;
  videoId: string;
  videoUrl: string;
  title: string;
  className?: string;
  autoplay?: boolean;
  onTimeUpdate?: (currentTime: number) => void;
  onDuration?: (duration: number) => void;
  onProgress?: (progress: number) => void;
}

// Platform-specific embed URL generators
const getEmbedUrl = (platform: VideoPlatform, videoId: string): string => {
  switch (platform) {
    case 'youtube':
      return `https://www.youtube-nocookie.com/embed/${videoId}?enablejsapi=1&rel=0&modestbranding=1&fs=1&cc_load_policy=0&iv_load_policy=3&autohide=1`;
    
    case 'vimeo':
      return `https://player.vimeo.com/video/${videoId}?h=0&amp;badge=0&amp;autopause=0&amp;player_id=0&amp;app_id=58479`;
    
    case 'facebook':
      // Facebook video embed requires the full URL
      return `https://www.facebook.com/plugins/video.php?height=314&href=${encodeURIComponent(videoId)}&show_text=false&width=560&t=0`;
    
    case 'dailymotion':
      return `https://www.dailymotion.com/embed/video/${videoId}?ui-logo=0&ui-start-screen-info=0&ui-highlight=0&ui-theme=dark`;
    
    case 'twitch':
      // For Twitch clips or videos
      if (videoId.includes('clip/')) {
        return `https://clips.twitch.tv/embed?clip=${videoId.replace('clip/', '')}&parent=localhost`;
      }
      return `https://player.twitch.tv/?video=${videoId}&parent=localhost&autoplay=false`;
    
    case 'peertube':
      // PeerTube instances - videoId should include the instance domain
      const [instance, id] = videoId.split('/');
      return `https://${instance}/videos/embed/${id}`;
    
    default:
      return '';
  }
};

// Extract video ID from various platform URLs
export const extractVideoId = (platform: VideoPlatform, url: string): string => {
  switch (platform) {
    case 'youtube':
      const youtubeRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
      const youtubeMatch = url.match(youtubeRegex);
      return youtubeMatch ? youtubeMatch[1] : '';
    
    case 'vimeo':
      const vimeoRegex = /vimeo\.com\/(?:.*\/)?(\d+)/;
      const vimeoMatch = url.match(vimeoRegex);
      return vimeoMatch ? vimeoMatch[1] : '';
    
    case 'facebook':
      // Facebook videos use the full URL as ID
      return url;
    
    case 'dailymotion':
      const dailymotionRegex = /dailymotion\.com\/video\/([^_\?]+)/;
      const dailymotionMatch = url.match(dailymotionRegex);
      return dailymotionMatch ? dailymotionMatch[1] : '';
    
    case 'twitch':
      const twitchRegex = /twitch\.tv\/(?:videos\/(\d+)|clip\/([^?]+))/;
      const twitchMatch = url.match(twitchRegex);
      return twitchMatch ? (twitchMatch[1] || `clip/${twitchMatch[2]}`) : '';
    
    case 'peertube':
      const peertubeRegex = /https?:\/\/([^\/]+)\/(?:videos\/watch\/|w\/)([^?]+)/;
      const peertubeMatch = url.match(peertubeRegex);
      return peertubeMatch ? `${peertubeMatch[1]}/${peertubeMatch[2]}` : '';
    
    default:
      return '';
  }
};

// Platform display names and icons
const getPlatformInfo = (platform: VideoPlatform) => {
  const platformMap = {
    youtube: { name: 'YouTube', color: '#FF0000', icon: '▶️' },
    vimeo: { name: 'Vimeo', color: '#1AB7EA', icon: '🎬' },
    facebook: { name: 'Facebook', color: '#1877F2', icon: '📘' },
    dailymotion: { name: 'Dailymotion', color: '#0066DC', icon: '🎥' },
    twitch: { name: 'Twitch', color: '#9146FF', icon: '🎮' },
    peertube: { name: 'PeerTube', color: '#F1680D', icon: '🔗' }
  };
  
  return platformMap[platform] || { name: platform, color: '#666', icon: '📹' };
};

export default function MultiPlatformVideoEmbed({
  platform,
  videoId,
  videoUrl,
  title,
  className = "",
  autoplay = false,
  onTimeUpdate,
  onDuration,
  onProgress
}: MultiPlatformVideoEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [showControls, setShowControls] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const embedUrl = getEmbedUrl(platform, videoId);
  const platformInfo = getPlatformInfo(platform);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
    // Platform-specific play/pause logic would go here
    // This would require postMessage communication with the iframe
  };

  const handleSeek = (seconds: number) => {
    const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
    setCurrentTime(newTime);
    onTimeUpdate?.(newTime);
  };

  const handleFullscreen = () => {
    if (containerRef.current) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div 
      ref={containerRef}
      className={`relative w-full bg-black rounded-lg overflow-hidden group ${className}`}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      {/* Platform Badge */}
      <div className="absolute top-2 left-2 z-20 bg-black bg-opacity-80 text-white px-2 py-1 rounded text-xs flex items-center space-x-1">
        <span>{platformInfo.icon}</span>
        <span>{platformInfo.name}</span>
      </div>

      {/* Video Embed */}
      <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
        <iframe
          ref={iframeRef}
          src={embedUrl}
          title={title}
          className="absolute top-0 left-0 w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
        
        {/* Video Protection System */}
        <VideoProtectionSystem />
      </div>

      {/* Custom Controls Overlay */}
      <div 
        className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black via-black/50 to-transparent p-4 transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* Progress Bar */}
        <div className="mb-3">
          <div className="w-full bg-white bg-opacity-30 rounded-full h-1">
            <div 
              className="bg-white h-1 rounded-full transition-all duration-100"
              style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
            />
          </div>
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-between text-white">
          <div className="flex items-center space-x-3">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20 p-2"
              onClick={handlePlayPause}
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20 p-2"
              onClick={() => handleSeek(-10)}
            >
              <SkipBack className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20 p-2"
              onClick={() => handleSeek(10)}
            >
              <SkipForward className="h-4 w-4" />
            </Button>

            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20 p-2"
              onClick={() => setIsMuted(!isMuted)}
            >
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>

            <span className="text-sm">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/20 p-2"
            onClick={handleFullscreen}
          >
            <Maximize className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}