import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  Maximize, 
  Minimize,
  RotateCcw,
  RotateCw,
  Download,
  BookOpen,
  Eye
} from "lucide-react";

interface PDFViewerProps {
  pdfUrl: string;
  title: string;
  pageCount?: number;
  onPageChange?: (page: number) => void;
}

export default function PDFViewer({ pdfUrl, title, pageCount = 0, onPageChange }: PDFViewerProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showBookAnimation, setShowBookAnimation] = useState(true);
  const [isFlipping, setIsFlipping] = useState(false);
  const [jumpToPage, setJumpToPage] = useState('');
  const [viewMode, setViewMode] = useState<'book' | 'normal'>('book');
  
  const viewerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Book-like animation styles
  const bookStyles = `
    .pdf-book-container {
      perspective: 1200px;
      transform-style: preserve-3d;
      transition: all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    }
    
    .pdf-page {
      transform-style: preserve-3d;
      transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      box-shadow: 0 8px 25px rgba(0,0,0,0.3);
      border-radius: 8px;
      overflow: hidden;
    }
    
    .pdf-page.flipping {
      transform: rotateY(-15deg) scale(0.95);
      animation: pageFlip 0.8s ease-in-out;
    }
    
    @keyframes pageFlip {
      0% { transform: rotateY(0deg) scale(1); }
      25% { transform: rotateY(-90deg) scale(0.8); }
      75% { transform: rotateY(-90deg) scale(0.8); }
      100% { transform: rotateY(0deg) scale(1); }
    }
    
    .book-spine {
      position: absolute;
      left: -2px;
      top: 0;
      width: 4px;
      height: 100%;
      background: linear-gradient(to bottom, #8B4513, #A0522D, #8B4513);
      border-radius: 2px;
      box-shadow: inset 0 0 2px rgba(0,0,0,0.3);
    }
    
    .page-curl {
      position: absolute;
      top: 0;
      right: 0;
      width: 20px;
      height: 20px;
      background: linear-gradient(135deg, rgba(255,255,255,0.8), rgba(240,240,240,0.6));
      clip-path: polygon(0 0, 100% 0, 0 100%);
      transition: all 0.3s ease;
    }
    
    .pdf-page:hover .page-curl {
      width: 40px;
      height: 40px;
    }
    
    .book-cover {
      background: linear-gradient(135deg, #2C1810, #4A2C1A, #6B4226);
      color: white;
      padding: 20px;
      text-align: center;
      border-radius: 8px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.4);
      border: 2px solid #8B4513;
    }
  `;

  // Page navigation with animation
  const goToPage = (page: number) => {
    if (page < 1 || page > pageCount) return;
    
    setIsFlipping(true);
    setTimeout(() => {
      setCurrentPage(page);
      onPageChange?.(page);
      setIsFlipping(false);
    }, 400);
  };

  const nextPage = () => {
    if (currentPage < pageCount) {
      goToPage(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      goToPage(currentPage - 1);      
    }
  };

  const handleJumpToPage = () => {
    const page = parseInt(jumpToPage);
    if (page && page >= 1 && page <= pageCount) {
      goToPage(page);
      setJumpToPage('');
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      viewerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleZoom = (newZoom: number[]) => {
    setZoom(newZoom[0]);
  };

  const rotate = (direction: 'left' | 'right') => {
    const newRotation = direction === 'left' 
      ? rotation - 90 
      : rotation + 90;
    setRotation(newRotation);
  };

  // Embed URL construction for different platforms
  const getEmbedUrl = () => {
    if (pdfUrl.includes('drive.google.com')) {
      // Google Drive PDF
      const fileId = pdfUrl.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1];
      return `https://drive.google.com/file/d/${fileId}/preview`;
    } else if (pdfUrl.includes('onedrive.live.com') || pdfUrl.includes('1drv.ms')) {
      // OneDrive PDF  
      return pdfUrl.replace('/view', '/embed');
    } else if (pdfUrl.includes('mozilla.github.io/pdf.js')) {
      // Already a PDF.js viewer URL
      return pdfUrl;
    } else if (pdfUrl.includes('docs.google.com/viewer')) {
      // Already a Google Docs viewer URL
      return pdfUrl;
    } else {
      // For direct PDF URLs, use PDF.js viewer for better rendering
      return `https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(pdfUrl)}`;
    }
  };

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = bookStyles;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-gray-100 dark:bg-gray-900">
      <style dangerouslySetInnerHTML={{ __html: bookStyles }} />
      
      {/* PDF Viewer Area - A4 Vertical Format */}
      <div className="flex-1 flex items-center justify-center p-2 lg:p-4">
        <div 
          ref={viewerRef}
          className={`bg-white dark:bg-gray-800 shadow-2xl border border-gray-200 dark:border-gray-700 ${isFullscreen ? 'fixed inset-2 lg:inset-4 z-50' : 'w-full max-w-4xl'}`}
          style={{ 
            aspectRatio: '210/297', // A4 ratio
            height: isFullscreen ? 'calc(100vh - 1rem)' : typeof window !== 'undefined' && window.innerWidth < 1024 ? '70vh' : '85vh'
          }}
        >
          {/* Header Controls */}
          <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-700 p-2 lg:p-3 border-b border-gray-200 dark:border-gray-600">
            <div className="flex items-center space-x-2 lg:space-x-3 flex-1 min-w-0">
              <BookOpen className="h-4 w-4 lg:h-5 lg:w-5 text-blue-600 flex-shrink-0" />
              <h3 className="font-semibold text-sm lg:text-base text-gray-800 dark:text-white truncate">{title}</h3>
            </div>
            
            <div className="flex items-center space-x-1 lg:space-x-2 flex-shrink-0">
              {/* Rotation Controls - Hidden on mobile */}
              <Button variant="ghost" size="sm" onClick={() => rotate('left')} className="hidden sm:flex">
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => rotate('right')} className="hidden sm:flex">
                <RotateCw className="h-4 w-4" />
              </Button>
              
              {/* Fullscreen Toggle */}
              <Button variant="ghost" size="sm" onClick={toggleFullscreen}>
                {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </Button>
              
              {/* Download Button */}
              <Button variant="ghost" size="sm" asChild>
                <a href={pdfUrl} download target="_blank" rel="noopener noreferrer">
                  <Download className="h-4 w-4" />
                </a>
              </Button>
            </div>
          </div>

          {/* PDF Content Area */}
          <div className="relative w-full h-full bg-white dark:bg-gray-800">
            <iframe
              ref={iframeRef}
              src={getEmbedUrl()}
              className="w-full h-full border-0"
              style={{
                transform: `rotate(${rotation}deg) scale(${zoom / 100})`,
                transformOrigin: 'center center',
                transition: 'transform 0.3s ease'
              }}
              title={title}
              allow="autoplay"
            />
          </div>
        </div>
      </div>

      {/* Controls Panel - Mobile Bottom, Desktop Right */}
      <div className="w-full lg:w-80 bg-white dark:bg-gray-800 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-gray-700 p-2 lg:p-4 overflow-y-auto max-h-60 lg:max-h-none">
        <Card className="shadow-lg">
          <CardContent className="p-3 lg:p-6">
            <h4 className="font-semibold text-base lg:text-lg mb-3 lg:mb-4 text-gray-800 dark:text-white">PDF Controls</h4>
            
            {/* Page Navigation */}
            <div className="space-y-3 lg:space-y-4">
              <div>
                <label className="text-xs lg:text-sm font-medium text-gray-600 dark:text-gray-300 mb-2 block">
                  Page Navigation
                </label>
                <div className="flex items-center justify-between mb-2 lg:mb-3">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={prevPage}
                    disabled={currentPage <= 1}
                    className="flex-1 mr-1 lg:mr-2 text-xs lg:text-sm"
                  >
                    <ChevronLeft className="h-3 w-3 lg:h-4 lg:w-4 lg:mr-1" />
                    <span className="hidden sm:inline">Previous</span>
                  </Button>
                  
                  <span className="text-xs lg:text-sm font-medium px-2 lg:px-3 py-1 lg:py-2 bg-gray-100 dark:bg-gray-700 rounded text-center min-w-[60px] lg:min-w-[80px]">
                    {currentPage} / {pageCount}
                  </span>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={nextPage}
                    disabled={currentPage >= pageCount}
                    className="flex-1 ml-1 lg:ml-2 text-xs lg:text-sm"
                  >
                    <span className="hidden sm:inline">Next</span>
                    <ChevronRight className="h-3 w-3 lg:h-4 lg:w-4 lg:ml-1" />
                  </Button>
                </div>

                {/* Jump to Page - Compact on mobile */}
                <div className="flex items-center space-x-1 lg:space-x-2">
                  <Input
                    type="number"
                    placeholder="Page"
                    value={jumpToPage}
                    onChange={(e) => setJumpToPage(e.target.value)}
                    className="flex-1 text-xs lg:text-sm h-8 lg:h-auto"
                    min={1}
                    max={pageCount}
                  />
                  <Button size="sm" onClick={handleJumpToPage} className="text-xs lg:text-sm">
                    Go
                  </Button>
                </div>
              </div>

              {/* Page Progress */}
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2 block">
                  Progress
                </label>
                <Slider
                  value={[currentPage]}
                  max={pageCount}
                  min={1}
                  step={1}
                  onValueChange={(value) => goToPage(value[0])}
                  className="w-full mb-2"
                />
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  {Math.round((currentPage / pageCount) * 100)}% Complete
                </div>
              </div>

              {/* Zoom Controls */}
              <div>
                <label className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2 block">
                  Zoom Level
                </label>
                <div className="flex items-center justify-between mb-3">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setZoom(Math.max(25, zoom - 25))}
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                  <span className="text-sm font-medium px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded text-center min-w-[70px]">
                    {zoom}%
                  </span>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setZoom(Math.min(200, zoom + 25))}
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                </div>

                <Slider
                  value={[zoom]}
                  max={200}
                  min={25}
                  step={5}
                  onValueChange={handleZoom}
                  className="w-full"
                />
              </div>

              {/* File Information */}
              <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
                <label className="text-sm font-medium text-gray-600 dark:text-gray-300 mb-2 block">
                  File Information
                </label>
                <div className="space-y-1 text-sm text-gray-500 dark:text-gray-400">
                  <div>Title: {title}</div>
                  <div>Pages: {pageCount}</div>
                  <div>Current: Page {currentPage}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}