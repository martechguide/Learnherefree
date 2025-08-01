import { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface VideoEmbedProps {
  videoId: string;
  title: string;
  onProgress?: (watchTime: number, completed?: boolean) => void;
}

export default function VideoEmbed({ videoId, title, onProgress }: VideoEmbedProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const progressRef = useRef<number>(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // Privacy-enhanced YouTube embed URL
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1&showinfo=0&enablejsapi=1&origin=${window.location.origin}`;

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Handle YouTube player events if needed
      if (event.origin !== "https://www.youtube-nocookie.com") return;
      
      try {
        const data = JSON.parse(event.data);
        if (data.event === "video-ready") {
          setIsLoading(false);
        } else if (data.event === "video-progress") {
          const currentTime = data.info || 0;
          progressRef.current = currentTime;
          onProgress?.(currentTime);
        }
      } catch (e) {
        // Ignore parsing errors
      }
    };

    window.addEventListener("message", handleMessage);
    
    // Simulate progress tracking (since we can't access YouTube player directly without API key)
    intervalRef.current = setInterval(() => {
      if (!isLoading && onProgress) {
        progressRef.current += 5; // Simulate 5 seconds increment
        onProgress(progressRef.current);
      }
    }, 5000);

    return () => {
      window.removeEventListener("message", handleMessage);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [videoId, isLoading, onProgress]);

  const handleLoad = () => {
    setIsLoading(false);
    setError(null);
  };

  const handleError = () => {
    setIsLoading(false);
    setError("Failed to load video. Please try again.");
  };

  return (
    <div className="relative bg-black" style={{ paddingBottom: "56.25%", height: 0 }}>
      {isLoading && (
        <div className="absolute inset-0 bg-black flex items-center justify-center z-10">
          <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p>Loading secure content...</p>
          </div>
        </div>
      )}
      
      {error ? (
        <div className="absolute inset-0 bg-black flex items-center justify-center z-10">
          <Card className="bg-gray-900 border-gray-700 text-white max-w-md mx-4">
            <CardContent className="pt-6 text-center">
              <p className="text-red-400 mb-4">{error}</p>
              <button 
                onClick={() => {
                  setError(null);
                  setIsLoading(true);
                }}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Retry
              </button>
            </CardContent>
          </Card>
        </div>
      ) : (
        <iframe
          src={embedUrl}
          title={title}
          className="absolute top-0 left-0 w-full h-full"
          frameBorder="0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={handleLoad}
          onError={handleError}
        />
      )}
    </div>
  );
}
