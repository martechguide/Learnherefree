import React from 'react';

/**
 * Universal Video Protection System
 * This component ensures ALL YouTube embeds have consistent blocking functionality
 * Applied automatically to any video embed component
 */
interface VideoProtectionSystemProps {
  className?: string;
}

export default function VideoProtectionSystem({ className = "" }: VideoProtectionSystemProps) {
  return (
    <>
      {/* Interactive blocking area for top-left YouTube logo and channel info - extended 3cm wider + 1cm taller */}
      <div 
        className={`youtube-logo-blocker absolute top-2 left-2 w-44 h-12 sm:w-52 sm:h-14 md:w-60 md:h-16 bg-black z-[999] pointer-events-auto transition-all duration-300 cursor-pointer hover:bg-gradient-to-r hover:from-gray-900 hover:to-gray-700 hover:scale-105 hover:shadow-lg ${className}`}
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
      
      {/* Hide bottom video ID area - responsive center positioning */}
      <div className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 w-24 h-8 sm:w-32 sm:h-10 md:w-40 md:h-12 bg-black rounded z-20 pointer-events-none ${className}`} />
      
      {/* Bottom-right corner YouTube logo blocker - absolute positioning */}
      <div 
        className={`absolute bottom-0 right-0 w-20 h-12 bg-black z-[999] pointer-events-auto cursor-pointer hover:bg-gray-800 transition-colors duration-300 ${className}`}
        onClick={(e) => { 
          e.preventDefault(); 
          e.stopPropagation(); 
        }}
        onContextMenu={(e) => { 
          e.preventDefault(); 
          e.stopPropagation(); 
        }}
        title="YouTube branding blocked"
      />
    </>
  );
}

/**
 * Hook to automatically apply video protection
 * Use this in any component that embeds YouTube videos
 */
export function useVideoProtection() {
  return {
    ProtectionOverlay: VideoProtectionSystem,
    protectionProps: {
      className: "video-protection-system"
    }
  };
}