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
      {/* Minimal targeted coverage - only block copy functionality, not video controls */}
      
      {/* Top right corner only - where copy menus appear */}
      <div className="absolute top-0 right-0 w-16 h-16 bg-transparent pointer-events-auto" 
           onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
           onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }} />
    </div>
  );
}