import { useEffect, useRef } from 'react';

interface YouTubeProtectionOverlayProps {
  containerRef: React.RefObject<HTMLDivElement>;
}

export default function YouTubeProtectionOverlay({ containerRef }: YouTubeProtectionOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preventCopyOperations = (e: ClipboardEvent) => {
      e.preventDefault();
      e.stopPropagation();
      return false;
    };

    const preventKeyboardShortcuts = (e: KeyboardEvent) => {
      // Only block copy-related shortcuts, not all interactions
      if (
        (e.ctrlKey && (e.key === 'c' || e.key === 'C')) ||
        (e.metaKey && (e.key === 'c' || e.key === 'C'))
      ) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    const preventContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    // Only add targeted event blocking, not comprehensive blocking
    document.addEventListener('copy', preventCopyOperations, true);
    document.addEventListener('cut', preventCopyOperations, true);
    document.addEventListener('keydown', preventKeyboardShortcuts, true);
    document.addEventListener('contextmenu', preventContextMenu, true);

    return () => {
      document.removeEventListener('copy', preventCopyOperations, true);
      document.removeEventListener('cut', preventCopyOperations, true);
      document.removeEventListener('keydown', preventKeyboardShortcuts, true);
      document.removeEventListener('contextmenu', preventContextMenu, true);
    };
  }, [containerRef]);

  return (
    <div
      ref={overlayRef}
      className="absolute inset-0 pointer-events-none"
      style={{ zIndex: 100 }}
    >
      {/* Targeted overlays - only block specific areas, not the entire video */}
      
      {/* Top right corner where copy link appears */}
      <div className="absolute top-0 right-0 w-16 h-16 bg-transparent pointer-events-auto" />
      
      {/* Specific copy link notification blocker - positioned at top center */}
      <div 
        className="absolute top-2 left-1/2 transform -translate-x-1/2 w-40 h-12 bg-black bg-opacity-95 rounded-lg border border-white border-opacity-20 backdrop-blur-md flex items-center justify-center text-white text-xs font-medium pointer-events-auto"
        style={{ zIndex: 1000 }}
      >
        🔒 Content Protected
      </div>
      
      {/* Bottom overlays to hide YouTube branding */}
      <div className="absolute bottom-2 left-2 w-32 h-10 bg-black bg-opacity-90 rounded pointer-events-auto" />
      <div className="absolute bottom-2 right-2 w-24 h-10 bg-black bg-opacity-90 rounded pointer-events-auto" />
    </div>
  );
}