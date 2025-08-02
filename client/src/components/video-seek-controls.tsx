import React, { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { SkipBack, SkipForward, Play, Pause, Volume2, VolumeX } from "lucide-react";

interface VideoSeekControlsProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  onPlayPause: () => void;
  onSkipBackward: () => void;
  onSkipForward: () => void;
  className?: string;
}

export default function VideoSeekControls({
  isPlaying,
  currentTime,
  duration,
  onSeek,
  onPlayPause,
  onSkipBackward,
  onSkipForward,
  className = ""
}: VideoSeekControlsProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [localTime, setLocalTime] = useState(currentTime);
  const [volume, setVolume] = useState(75);
  const [isMuted, setIsMuted] = useState(false);

  // Update local time when not dragging
  useEffect(() => {
    if (!isDragging) {
      setLocalTime(currentTime);
    }
  }, [currentTime, isDragging]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSeekChange = (value: number[]) => {
    const newTime = value[0];
    setLocalTime(newTime);
    setIsDragging(true);
  };

  const handleSeekCommit = (value: number[]) => {
    const newTime = value[0];
    onSeek(newTime);
    setIsDragging(false);
  };

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0];
    setVolume(newVolume);
    setIsMuted(newVolume === 0);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (!isMuted) {
      setVolume(0);
    } else {
      setVolume(75);
    }
  };

  return (
    <div className={`bg-black/80 backdrop-blur-sm text-white p-4 rounded-lg transition-all duration-300 ${className}`}>
      {/* Main seek bar */}
      <div className="mb-4">
        <div className="flex items-center space-x-2 text-sm mb-2">
          <span className="min-w-[40px]">{formatTime(localTime)}</span>
          <div className="flex-1">
            <Slider
              value={[localTime]}
              max={duration || 100}
              step={1}
              onValueChange={handleSeekChange}
              onValueCommit={handleSeekCommit}
              className="w-full"
            />
          </div>
          <span className="min-w-[40px]">{formatTime(duration)}</span>
        </div>
      </div>

      {/* Control buttons */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {/* Skip backward 10s */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onSkipBackward}
            className="text-white hover:bg-white/20 p-2"
            title="Skip backward 10 seconds"
          >
            <SkipBack className="h-5 w-5" />
          </Button>

          {/* Play/Pause */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onPlayPause}
            className="text-white hover:bg-white/20 p-2"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
          </Button>

          {/* Skip forward 10s */}
          <Button
            variant="ghost"
            size="sm"
            onClick={onSkipForward}
            className="text-white hover:bg-white/20 p-2"
            title="Skip forward 10 seconds"
          >
            <SkipForward className="h-5 w-5" />
          </Button>
        </div>

        {/* Volume control */}
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleMute}
            className="text-white hover:bg-white/20 p-2"
            title={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
          </Button>
          <div className="w-20">
            <Slider
              value={[isMuted ? 0 : volume]}
              max={100}
              step={1}
              onValueChange={handleVolumeChange}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Progress indicator */}
      <div className="mt-2 text-xs text-gray-400 text-center">
        {duration > 0 && (
          <span>{Math.round((localTime / duration) * 100)}% watched</span>
        )}
      </div>
    </div>
  );
}

/**
 * Hook for video seeking functionality
 * Provides state management and YouTube API integration
 */
export function useVideoSeekControls(iframeRef: React.RefObject<HTMLIFrameElement>) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const sendCommand = (command: string, args?: any[]) => {
    if (iframeRef.current) {
      const message = {
        event: 'command',
        func: command,
        args: args || []
      };
      iframeRef.current.contentWindow?.postMessage(JSON.stringify(message), '*');
    }
  };

  const handleSeek = (time: number) => {
    sendCommand('seekTo', [time, true]);
    setCurrentTime(time);
  };

  const handlePlayPause = () => {
    if (isPlaying) {
      sendCommand('pauseVideo');
    } else {
      sendCommand('playVideo');
    }
    setIsPlaying(!isPlaying);
  };

  const handleSkipBackward = () => {
    const newTime = Math.max(0, currentTime - 10);
    handleSeek(newTime);
  };

  const handleSkipForward = () => {
    const newTime = Math.min(duration, currentTime + 10);
    handleSeek(newTime);
  };

  // Listen for YouTube player events
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://www.youtube-nocookie.com" && event.origin !== "https://www.youtube.com") return;
      
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        
        if (data.event === "onStateChange") {
          setIsPlaying(data.info === 1); // 1 = playing
        } else if (data.event === "onDurationChange") {
          setDuration(data.info || 0);
        } else if (data.event === "onCurrentTimeUpdate") {
          setCurrentTime(data.info || 0);
        }
      } catch (e) {
        // Ignore parsing errors
      }
    };

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  return {
    isPlaying,
    currentTime,
    duration,
    handleSeek,
    handlePlayPause,
    handleSkipBackward,
    handleSkipForward
  };
}