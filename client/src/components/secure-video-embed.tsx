import { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Shield } from "lucide-react";
import YouTubeProtectionOverlay from "./youtube-protection-overlay";

interface SecureVideoEmbedProps {
  videoId: string;
  title: string;
  onProgress?: (watchTime: number, completed?: boolean) => void;
}

// Extract YouTube video ID from various URL formats
function extractVideoId(url: string): string {
  if (url.length === 11 && /^[a-zA-Z0-9_-]{11}$/.test(url)) {
    return url;
  }
  
  const patterns = [
    /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }
  
  return url;
}

export default function SecureVideoEmbed({ videoId: rawVideoId, title, onProgress }: SecureVideoEmbedProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const progressRef = useRef<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const videoId = extractVideoId(rawVideoId);

  // Maximum security YouTube embed URL
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?` + 
    `rel=0&modestbranding=1&showinfo=0&fs=0&cc_load_policy=0&iv_load_policy=3&` +
    `autohide=1&controls=1&disablekb=1&enablejsapi=1&playsinline=1&` +
    `origin=${encodeURIComponent(window.location.origin)}&` +
    `widget_referrer=${encodeURIComponent(window.location.origin)}&` +
    `loop=0&autoplay=0`;

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://www.youtube-nocookie.com" && event.origin !== "https://www.youtube.com") return;
      
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        if (data.event === "video-ready" || data.event === "onReady") {
          setIsLoading(false);
          setError(null);
        } else if (data.event === "onStateChange") {
          // 1 = playing, 2 = paused
          if (data.info === 1) {
            setIsPlaying(true);
            containerRef.current?.classList.add('playing');
          } else {
            setIsPlaying(false);
            containerRef.current?.classList.remove('playing');
          }
        }
      } catch (e) {
        // Ignore parsing errors
      }
    };

    window.addEventListener("message", handleMessage);
    
    // Block right-click context menu on the container
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // Block keyboard shortcuts that might reveal YouTube branding
    const handleKeyDown = (e: KeyboardEvent) => {
      // Block common YouTube shortcuts and copy operations
      if (e.key === 'Escape' || e.key === 'Tab' || 
          (e.ctrlKey && (e.key === 'u' || e.key === 'U' || e.key === 'c' || e.key === 'C')) ||
          (e.metaKey && (e.key === 'u' || e.key === 'U' || e.key === 'c' || e.key === 'C')) ||
          e.key === 'F12' || e.key === 'F11' ||
          (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i'))) {
        e.preventDefault();
        return false;
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('contextmenu', handleContextMenu);
      container.addEventListener('keydown', handleKeyDown);
    }

    // Simulate progress tracking
    intervalRef.current = setInterval(() => {
      if (!isLoading && !error && onProgress && isPlaying) {
        progressRef.current += 5;
        onProgress(progressRef.current);
      }
    }, 5000);

    return () => {
      window.removeEventListener("message", handleMessage);
      if (container) {
        container.removeEventListener('contextmenu', handleContextMenu);
        container.removeEventListener('keydown', handleKeyDown);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [videoId, isLoading, onProgress, error, isPlaying]);

  const handleLoad = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleError = () => {
    setIsLoading(false);
    setError("Video could not be loaded. Please check if the YouTube video ID is correct and accessible.");
  };

  // Block iframe navigation attempts
  const handleIframeClick = (e: React.MouseEvent) => {
    // Allow clicks in the center area for play/pause
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Block clicks in corners and edges where YouTube branding appears
    if (
      (x < 150 && y > rect.height - 60) || // Bottom left corner
      (x > rect.width - 150 && y > rect.height - 60) || // Bottom right corner
      (y < 50) || // Top area
      (x > rect.width - 100 && y < rect.height / 2) // Right side
    ) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  };

  return (
    <div 
      ref={containerRef}
      className="relative bg-black secure-video-container" 
      style={{ paddingBottom: "56.25%", height: 0 }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {isLoading && (
        <div className="absolute inset-0 bg-black flex items-center justify-center z-10">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p>Loading secure video content...</p>
            <div className="flex items-center justify-center mt-2 text-sm text-gray-400">
              <Shield className="h-4 w-4 mr-1" />
              <span>Protected Content</span>
            </div>
          </div>
        </div>
      )}
      {error ? (
        <div className="absolute inset-0 bg-black flex items-center justify-center z-10">
          <Card className="bg-gray-900 border-gray-700 text-white max-w-md mx-4">
            <CardContent className="pt-6 text-center">
              <AlertCircle className="h-12 w-12 text-red-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Secure Video Loading Issue</h3>
              <p className="text-gray-300 mb-4 text-sm">{error}</p>
              <div className="text-xs text-gray-400">
                <div className="flex items-center justify-center mb-2">
                  <Shield className="h-4 w-4 mr-1" />
                  <span>Content protection is active</span>
                </div>
                <p>This video is protected from external access</p>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          <iframe
            ref={iframeRef}
            src={embedUrl}
            title={title}
            className="absolute top-0 left-0 w-full h-full border-0 secure-youtube-iframe"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen={false}
            onLoad={handleLoad}
            onError={handleError}
            loading="lazy"
            sandbox="allow-scripts allow-same-origin allow-presentation"
            onClick={handleIframeClick}
          />
          
          {/* Comprehensive YouTube Protection System */}
          <YouTubeProtectionOverlay containerRef={containerRef} />
          
          {/* Responsive visual patches to hide YouTube branding elements across all devices */}
          
          {/* Interactive blocking area for top-left YouTube logo and channel info - extended length */}
          <div 
            className="youtube-logo-blocker absolute top-1 left-1 w-36 h-8 sm:top-2 sm:left-2 sm:w-48 md:w-56 sm:h-10 md:h-12 bg-black rounded z-20 pointer-events-auto transition-all duration-200 cursor-pointer pl-[0px] pr-[0px] ml-[-25px] mr-[-25px]" 
            onClick={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
            }}
            onMouseDown={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
            }}
            onMouseUp={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
            }}
            onContextMenu={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
            }}
            title="Protected YouTube branding area"
          />
          
          {/* Hide top-right copy link area - responsive positioning and sizing */}
          <div className="absolute top-0 right-0 w-20 h-10 sm:w-24 sm:h-12 md:w-32 md:h-16 bg-black z-20 pointer-events-none" />
          
          {/* Hide bottom-left YouTube branding - responsive sizing */}
          <div className="absolute bottom-1 left-1 w-24 h-8 sm:bottom-2 sm:left-2 sm:w-28 md:w-36 sm:h-10 md:h-12 bg-black rounded z-20 pointer-events-none" />
          
          {/* Hide bottom video ID area - responsive center positioning */}
          <div className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-8 sm:w-32 sm:h-10 md:w-40 md:h-12 bg-black rounded z-20 pointer-events-none" />
          
          {/* Interactive blocking area for bottom-right YouTube branding - responsive positioning for all devices */}
          <div 
            className="youtube-logo-blocker absolute w-16 h-10 sm:w-18 sm:h-11 md:w-20 md:h-12 lg:w-22 lg:h-13 xl:w-24 xl:h-14 bg-black z-[100] pointer-events-auto transition-all duration-200 cursor-pointer"
            style={{
              bottom: 'calc(14% + 8px)',
              right: 'calc(22% + 12px)',
              transform: 'translate(50%, 50%)'
            }} 
            onClick={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
            }}
            onMouseDown={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
            }}
            onMouseUp={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
            }}
            onContextMenu={(e) => { 
              e.preventDefault(); 
              e.stopPropagation(); 
            }}
            title="Protected YouTube branding area"
          />
        </>
      )}
    </div>
  );
}