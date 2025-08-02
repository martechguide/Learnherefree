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
      style={{ zIndex: 50 }}
    >
      {/* Extended coverage area - 2cm around copy link functionality */}
      
      {/* Large blocking area covering entire copy link region */}
      <div className="absolute top-0 right-0 w-80 h-48 bg-transparent pointer-events-auto" 
           onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
           onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
           onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
           onMouseUp={(e) => { e.preventDefault(); e.stopPropagation(); }}
           onDoubleClick={(e) => { e.preventDefault(); e.stopPropagation(); }} />
      
      {/* Additional coverage for notification area */}
      <div className="absolute top-16 right-8 w-72 h-32 bg-transparent pointer-events-auto"
           onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
           onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
           onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
           onMouseUp={(e) => { e.preventDefault(); e.stopPropagation(); }} />
    </div>
  );
}