import { useEffect, useRef } from 'react';

interface YouTubeProtectionOverlayProps {
  containerRef: React.RefObject<HTMLDivElement>;
}

export default function YouTubeProtectionOverlay({ containerRef }: YouTubeProtectionOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preventAllInteractions = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      return false;
    };

    const preventKeyboardShortcuts = (e: KeyboardEvent) => {
      // Block all copy, link sharing, and developer shortcuts
      if (
        e.key === 'F12' || e.key === 'F11' ||
        (e.ctrlKey && ['c', 'C', 'u', 'U', 'i', 'I', 'j', 'J', 'shift', 'Shift'].includes(e.key)) ||
        (e.metaKey && ['c', 'C', 'u', 'U', 'i', 'I', 'j', 'J'].includes(e.key)) ||
        (e.ctrlKey && e.shiftKey) ||
        (e.metaKey && e.shiftKey)
      ) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        return false;
      }
    };

    const overlay = overlayRef.current;
    const container = containerRef.current;

    if (overlay && container) {
      // Add comprehensive event blocking
      const events = [
        'click', 'dblclick', 'mousedown', 'mouseup', 'mousemove',
        'contextmenu', 'selectstart', 'dragstart', 'drag', 'dragend',
        'copy', 'cut', 'paste', 'keydown', 'keyup', 'keypress'
      ];

      events.forEach(eventType => {
        overlay.addEventListener(eventType, preventAllInteractions, true);
        container.addEventListener(eventType, preventAllInteractions, true);
      });

      // Global keyboard protection
      document.addEventListener('keydown', preventKeyboardShortcuts, true);
      document.addEventListener('copy', preventAllInteractions, true);
      document.addEventListener('cut', preventAllInteractions, true);

      return () => {
        events.forEach(eventType => {
          overlay.removeEventListener(eventType, preventAllInteractions, true);
          container.removeEventListener(eventType, preventAllInteractions, true);
        });
        document.removeEventListener('keydown', preventKeyboardShortcuts, true);
        document.removeEventListener('copy', preventAllInteractions, true);
        document.removeEventListener('cut', preventAllInteractions, true);
      };
    }
  }, [containerRef]);

  return (
    <div
      ref={overlayRef}
      className="absolute inset-0 pointer-events-auto"
      style={{ zIndex: 10000 }}
    >
      {/* Complete coverage overlays */}
      <div className="absolute inset-0 bg-transparent pointer-events-auto" />
      
      {/* Specific area overlays */}
      <div className="absolute top-0 right-0 w-full h-48 bg-transparent pointer-events-auto" />
      <div className="absolute top-0 right-0 w-80 h-full bg-transparent pointer-events-auto" />
      
      {/* Visual notification blocker */}
      <div 
        className="absolute top-24 right-12 w-72 h-20 bg-black bg-opacity-95 rounded-lg border-2 border-white border-opacity-20 backdrop-blur-md flex items-center justify-center text-white text-sm font-semibold pointer-events-auto"
        style={{ zIndex: 10001 }}
      >
        🔒 PROTECTED EDUCATIONAL CONTENT
      </div>
      
      {/* Additional coverage for mobile */}
      <div className="absolute top-20 right-4 w-64 h-24 bg-black bg-opacity-90 rounded-lg flex items-center justify-center text-white text-xs pointer-events-auto" style={{ zIndex: 10001 }}>
        Content Security Active
      </div>
    </div>
  );
}