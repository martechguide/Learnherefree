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
    <div 
      ref={viewerRef}
      className={`relative w-full h-screen bg-gradient-to-br from-amber-50 to-amber-100 dark:from-gray-900 dark:to-gray-800 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
    >
      <style dangerouslySetInnerHTML={{ __html: bookStyles }} />
      
      {/* Header Controls */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
        <div className="flex items-center space-x-3">
          <BookOpen className="h-5 w-5 text-amber-600" />
          <h3 className="font-semibold text-gray-800 dark:text-white">{title}</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* View Mode Toggle */}
          <Button
            variant={viewMode === 'book' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode(viewMode === 'book' ? 'normal' : 'book')}
          >
            {viewMode === 'book' ? <BookOpen className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
          
          {/* Rotation Controls */}
          <Button variant="outline" size="sm" onClick={() => rotate('left')}>
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={() => rotate('right')}>
            <RotateCw className="h-4 w-4" />
          </Button>
          
          {/* Fullscreen Toggle */}
          <Button variant="outline" size="sm" onClick={toggleFullscreen}>
            {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
          </Button>
          
          {/* Download Button */}
          <Button variant="outline" size="sm" asChild>
            <a href={pdfUrl} download target="_blank" rel="noopener noreferrer">
              <Download className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </div>

      {/* Main PDF Viewer Area */}
      <div className="pt-20 pb-20 px-4 h-full">
        <div className={`pdf-book-container h-full ${viewMode === 'book' ? 'book-view' : ''}`}>
          <div className={`pdf-page h-full relative ${isFlipping ? 'flipping' : ''}`}>
            {viewMode === 'book' && <div className="book-spine"></div>}
            
            <iframe
              ref={iframeRef}
              src={getEmbedUrl()}
              className="w-full h-full border-0 rounded-lg"
              style={{
                transform: `rotate(${rotation}deg) scale(${zoom / 100})`,
                transformOrigin: 'center center',
                transition: 'transform 0.3s ease'
              }}
              title={title}
              allow="autoplay"
            />
            
            {viewMode === 'book' && <div className="page-curl"></div>}
          </div>
        </div>
      </div>

      {/* Bottom Controls Panel */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm shadow-xl">
          <CardContent className="p-4">
            {/* Page Navigation */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={prevPage}
                  disabled={currentPage <= 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <span className="text-sm font-medium px-3">
                  {currentPage} / {pageCount}
                </span>
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={nextPage}
                  disabled={currentPage >= pageCount}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {/* Jump to Page */}
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  placeholder="Page"
                  value={jumpToPage}
                  onChange={(e) => setJumpToPage(e.target.value)}
                  className="w-20 h-8"
                  min={1}
                  max={pageCount}
                />
                <Button size="sm" onClick={handleJumpToPage}>
                  Go
                </Button>
              </div>
            </div>

            {/* Page Progress Slider */}
            <div className="mb-4">
              <Slider
                value={[currentPage]}
                max={pageCount}
                min={1}
                step={1}
                onValueChange={(value) => goToPage(value[0])}
                className="w-full"
              />
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => setZoom(Math.max(25, zoom - 25))}
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium min-w-[60px] text-center">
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

              {/* Zoom Slider */}
              <div className="flex-1 mx-4">
                <Slider
                  value={[zoom]}
                  max={200}
                  min={25}
                  step={5}
                  onValueChange={handleZoom}
                  className="w-full"
                />
              </div>

              {/* Page Info */}
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {Math.round((currentPage / pageCount) * 100)}% Complete
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}