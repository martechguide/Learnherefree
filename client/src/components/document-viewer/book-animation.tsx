import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, RotateCcw, ZoomIn, ZoomOut, Maximize, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";

interface BookAnimationProps {
  documentUrl: string;
  totalPages: number;
  title: string;
  type: 'pdf' | 'ppt';
  onPageChange?: (page: number) => void;
  initialPage?: number;
}

export function BookAnimation({ 
  documentUrl, 
  totalPages, 
  title, 
  type,
  onPageChange,
  initialPage = 1 
}: BookAnimationProps) {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [isFlipping, setIsFlipping] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [jumpToPage, setJumpToPage] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  // Page navigation handlers
  const nextPage = () => {
    if (currentPage < totalPages && !isFlipping) {
      setIsFlipping(true);
      setTimeout(() => {
        const newPage = currentPage + 1;
        setCurrentPage(newPage);
        onPageChange?.(newPage);
        setIsFlipping(false);
      }, 400);
    }
  };

  const prevPage = () => {
    if (currentPage > 1 && !isFlipping) {
      setIsFlipping(true);
      setTimeout(() => {
        const newPage = currentPage - 1;
        setCurrentPage(newPage);
        onPageChange?.(newPage);
        setIsFlipping(false);
      }, 400);
    }
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages && page !== currentPage && !isFlipping) {
      setIsFlipping(true);
      setTimeout(() => {
        setCurrentPage(page);
        onPageChange?.(page);
        setIsFlipping(false);
      }, 400);
    }
  };

  const handleJumpToPage = () => {
    const page = parseInt(jumpToPage);
    if (!isNaN(page) && page >= 1 && page <= totalPages) {
      goToPage(page);
      setJumpToPage("");
    }
  };

  // Zoom controls
  const zoomIn = () => setZoom(prev => Math.min(prev + 25, 200));
  const zoomOut = () => setZoom(prev => Math.max(prev - 25, 50));
  const resetZoom = () => setZoom(100);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        prevPage();
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        nextPage();
      } else if (e.code === 'Space') {
        e.preventDefault();
        nextPage();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentPage, totalPages, isFlipping]);

  const embedUrl = type === 'pdf' 
    ? `${documentUrl}#page=${currentPage}&zoom=${zoom}&view=FitH`
    : `${documentUrl}`;

  return (
    <div 
      ref={containerRef}
      className={`relative bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 min-h-screen ${
        isFullscreen ? 'fixed inset-0 z-50' : ''
      }`}
    >
      {/* Header Controls */}
      <div className="sticky top-0 z-10 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between flex-wrap gap-4">
            {/* Title */}
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">
                  {type.toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100 line-clamp-1">
                  {title}
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Page {currentPage} of {totalPages}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-2 flex-wrap">
              {/* Page Navigation */}
              <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={prevPage}
                  disabled={currentPage === 1 || isFlipping}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                
                <div className="flex items-center space-x-2 px-2">
                  <Input
                    value={jumpToPage}
                    onChange={(e) => setJumpToPage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleJumpToPage()}
                    placeholder={currentPage.toString()}
                    className="w-16 h-8 text-center text-sm"
                  />
                  <span className="text-sm text-gray-500">of {totalPages}</span>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={nextPage}
                  disabled={currentPage === totalPages || isFlipping}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              {/* Zoom Controls */}
              <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={zoomOut}
                  disabled={zoom <= 50}
                  className="h-8 w-8 p-0"
                >
                  <ZoomOut className="w-4 h-4" />
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={resetZoom}
                  className="h-8 px-2 text-xs font-medium"
                >
                  {zoom}%
                </Button>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={zoomIn}
                  disabled={zoom >= 200}
                  className="h-8 w-8 p-0"
                >
                  <ZoomIn className="w-4 h-4" />
                </Button>
              </div>

              {/* Fullscreen Toggle */}
              <Button
                variant="outline"
                size="sm"
                onClick={toggleFullscreen}
                className="h-8 w-8 p-0"
              >
                {isFullscreen ? (
                  <Minimize className="w-4 h-4" />
                ) : (
                  <Maximize className="w-4 h-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Page Slider */}
          <div className="mt-3">
            <Slider
              value={[currentPage]}
              onValueChange={([page]) => goToPage(page)}
              max={totalPages}
              min={1}
              step={1}
              className="w-full"
              disabled={isFlipping}
            />
          </div>
        </div>
      </div>

      {/* Book Container */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center">
          <div className="relative max-w-5xl w-full">
            {/* 3D Book Effect Container */}
            <motion.div
              className="relative w-full h-[600px] lg:h-[800px] perspective-1000"
              animate={{
                rotateY: isFlipping ? (currentPage % 2 === 0 ? -5 : 5) : 0,
              }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            >
              {/* Book Shadow */}
              <div className="absolute inset-0 bg-black/20 rounded-lg transform translate-x-2 translate-y-2 blur-xl" />
              
              {/* Main Book Container */}
              <motion.div
                className="relative w-full h-full bg-white dark:bg-gray-100 rounded-lg shadow-2xl overflow-hidden border-4 border-amber-200 dark:border-amber-700"
                animate={{
                  scale: isFlipping ? 0.98 : 1,
                  rotateX: isFlipping ? 2 : 0,
                }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
              >
                {/* Page Flip Animation */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPage}
                    initial={{ 
                      rotateY: -90, 
                      opacity: 0,
                      transformOrigin: "left center"
                    }}
                    animate={{ 
                      rotateY: 0, 
                      opacity: 1,
                      transformOrigin: "left center"
                    }}
                    exit={{ 
                      rotateY: 90, 
                      opacity: 0,
                      transformOrigin: "right center"
                    }}
                    transition={{ 
                      duration: 0.4, 
                      ease: "easeInOut",
                      opacity: { duration: 0.2 }
                    }}
                    className="w-full h-full"
                  >
                    {/* Document Embed */}
                    <iframe
                      src={embedUrl}
                      className="w-full h-full border-0 rounded-lg"
                      title={`${title} - Page ${currentPage}`}
                      style={{ 
                        transform: `scale(${zoom / 100})`,
                        transformOrigin: "top left",
                        width: `${10000 / zoom}%`,
                        height: `${10000 / zoom}%`
                      }}
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Book Binding Effect */}
                <div className="absolute left-0 top-0 bottom-0 w-4 bg-gradient-to-r from-amber-600 to-amber-500 border-r-2 border-amber-700">
                  <div className="h-full w-full bg-gradient-to-b from-transparent via-amber-400/30 to-transparent" />
                </div>

                {/* Page Corner Curl Effect */}
                <div className="absolute bottom-4 right-4 w-8 h-8">
                  <div className="w-full h-full bg-gradient-to-tl from-amber-100 to-white dark:from-gray-200 dark:to-gray-100 rounded-tl-full shadow-md transform rotate-12" />
                </div>
              </motion.div>
            </motion.div>

            {/* Navigation Hotspots */}
            <button
              onClick={prevPage}
              disabled={currentPage === 1 || isFlipping}
              className="absolute left-0 top-1/2 transform -translate-y-1/2 w-16 h-32 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200 rounded-r-lg disabled:cursor-not-allowed"
              aria-label="Previous page"
            />
            <button
              onClick={nextPage}
              disabled={currentPage === totalPages || isFlipping}
              className="absolute right-0 top-1/2 transform -translate-y-1/2 w-16 h-32 bg-transparent hover:bg-black/5 dark:hover:bg-white/5 transition-colors duration-200 rounded-l-lg disabled:cursor-not-allowed"
              aria-label="Next page"
            />
          </div>
        </div>
      </div>

      {/* Thumbnail Navigation */}
      <div className="sticky bottom-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-t border-gray-200 dark:border-gray-700">
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-center">
            <div className="flex space-x-2 overflow-x-auto max-w-full scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600">
              {Array.from({ length: Math.min(totalPages, 20) }, (_, i) => {
                const pageNum = i + 1;
                const isActive = pageNum === currentPage;
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => goToPage(pageNum)}
                    disabled={isFlipping}
                    className={`
                      flex-shrink-0 w-12 h-16 rounded-md border-2 transition-all duration-200 
                      flex items-center justify-center text-xs font-medium
                      ${isActive 
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' 
                        : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
                      }
                      disabled:opacity-50 disabled:cursor-not-allowed
                    `}
                  >
                    {pageNum}
                  </button>
                );
              })}
              
              {totalPages > 20 && (
                <div className="flex items-center px-2 text-xs text-gray-500 dark:text-gray-400">
                  +{totalPages - 20} more
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}