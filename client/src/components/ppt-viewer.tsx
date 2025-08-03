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
  Presentation,
  Play,
  Pause,
  Grid3X3,
  Eye
} from "lucide-react";

interface PPTViewerProps {
  pptUrl: string;
  title: string;
  slideCount?: number;
  onSlideChange?: (slide: number) => void;
}

export default function PPTViewer({ pptUrl, title, slideCount = 0, onSlideChange }: PPTViewerProps) {
  const [currentSlide, setCurrentSlide] = useState(1);
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [isPresenting, setIsPresenting] = useState(false);
  const [showSlideTransition, setShowSlideTransition] = useState(true);
  const [jumpToSlide, setJumpToSlide] = useState('');
  const [viewMode, setViewMode] = useState<'presentation' | 'grid' | 'normal'>('presentation');
  const [autoPlay, setAutoPlay] = useState(false);
  const [slideInterval, setSlideInterval] = useState(5); // seconds
  
  const viewerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const autoPlayRef = useRef<NodeJS.Timeout>();

  // Presentation-like animation styles
  const presentationStyles = `
    .ppt-presentation-container {
      perspective: 1500px;
      transform-style: preserve-3d;
      transition: all 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    }
    
    .ppt-slide {
      transform-style: preserve-3d;
      transition: all 1s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      box-shadow: 0 15px 35px rgba(0,0,0,0.4);
      border-radius: 12px;
      overflow: hidden;
      border: 3px solid #1e40af;
    }
    
    .ppt-slide.transitioning {
      transform: rotateX(-10deg) scale(0.9);
      animation: slideTransition 1s ease-in-out;
    }
    
    @keyframes slideTransition {
      0% { transform: rotateX(0deg) scale(1); opacity: 1; }
      25% { transform: rotateX(-90deg) scale(0.7); opacity: 0.3; }
      75% { transform: rotateX(-90deg) scale(0.7); opacity: 0.3; }
      100% { transform: rotateX(0deg) scale(1); opacity: 1; }
    }
    
    .presentation-frame {
      background: linear-gradient(135deg, #1e3a8a, #3b82f6, #1e40af);
      padding: 8px;
      border-radius: 16px;
      box-shadow: 0 20px 40px rgba(30, 64, 175, 0.3);
    }
    
    .slide-corner {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 30px;
      height: 30px;
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.8), rgba(30, 64, 175, 0.6));
      clip-path: polygon(100% 0, 100% 100%, 0 100%);
      transition: all 0.3s ease;
    }
    
    .ppt-slide:hover .slide-corner {
      width: 50px;
      height: 50px;
    }
    
    .presentation-border {
      border: 4px solid #3b82f6;
      border-radius: 12px;
      background: rgba(59, 130, 246, 0.1);
      backdrop-filter: blur(10px);
    }
    
    .slide-thumbnail {
      width: 120px;
      height: 90px;
      border-radius: 8px;
      overflow: hidden;
      cursor: pointer;
      transition: all 0.3s ease;
      border: 2px solid transparent;
    }
    
    .slide-thumbnail:hover {
      transform: scale(1.05);
      border-color: #3b82f6;
      box-shadow: 0 8px 25px rgba(59, 130, 246, 0.3);
    }
    
    .slide-thumbnail.active {
      border-color: #1e40af;
      box-shadow: 0 0 20px rgba(30, 64, 175, 0.5);
    }
    
    .grid-view {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 16px;
      padding: 20px;
    }
  `;

  // Slide navigation with animation
  const goToSlide = (slide: number) => {
    if (slide < 1 || slide > slideCount) return;
    
    setShowSlideTransition(true);
    setTimeout(() => {
      setCurrentSlide(slide);
      onSlideChange?.(slide);
      setShowSlideTransition(false);
    }, 500);
  };

  const nextSlide = () => {
    if (currentSlide < slideCount) {
      goToSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 1) {
      goToSlide(currentSlide - 1);      
    }
  };

  const handleJumpToSlide = () => {
    const slide = parseInt(jumpToSlide);
    if (slide && slide >= 1 && slide <= slideCount) {
      goToSlide(slide);
      setJumpToSlide('');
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

  const toggleAutoPlay = () => {
    if (autoPlay) {
      clearInterval(autoPlayRef.current);
      setAutoPlay(false);
    } else {
      setAutoPlay(true);
      autoPlayRef.current = setInterval(() => {
        setCurrentSlide(prev => {
          const next = prev + 1;
          if (next > slideCount) {
            clearInterval(autoPlayRef.current);
            setAutoPlay(false);
            return prev;
          }
          return next;
        });
      }, slideInterval * 1000);
    }
  };

  // Embed URL construction for different platforms
  const getEmbedUrl = () => {
    if (pptUrl.includes('docs.google.com/presentation')) {
      // Google Slides
      const presentationId = pptUrl.match(/\/presentation\/d\/([a-zA-Z0-9-_]+)/)?.[1];
      return `https://docs.google.com/presentation/d/${presentationId}/embed?start=false&loop=false&delayms=3000`;
    } else if (pptUrl.includes('onedrive.live.com') || pptUrl.includes('1drv.ms')) {
      // OneDrive PowerPoint
      return pptUrl.replace('/view', '/embed');
    } else if (pptUrl.includes('office.com')) {
      // Office 365 PowerPoint
      return pptUrl.replace('/view', '/embed');
    } else {
      // Direct PPT URL or SlideShare
      return pptUrl;
    }
  };

  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = presentationStyles;
    document.head.appendChild(style);
    
    return () => {
      document.head.removeChild(style);
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, []);

  useEffect(() => {
    onSlideChange?.(currentSlide);
  }, [currentSlide, onSlideChange]);

  return (
    <div 
      ref={viewerRef}
      className={`relative w-full h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900 ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
    >
      <style dangerouslySetInnerHTML={{ __html: presentationStyles }} />
      
      {/* Header Controls */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
        <div className="flex items-center space-x-3">
          <Presentation className="h-5 w-5 text-blue-600" />
          <h3 className="font-semibold text-gray-800 dark:text-white">{title}</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* View Mode Toggle */}
          <Button
            variant={viewMode === 'presentation' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('presentation')}
          >
            <Presentation className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'grid' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('grid')}
          >
            <Grid3X3 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === 'normal' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setViewMode('normal')}
          >
            <Eye className="h-4 w-4" />
          </Button>
          
          {/* Auto Play Toggle */}
          <Button 
            variant={autoPlay ? 'default' : 'outline'} 
            size="sm" 
            onClick={toggleAutoPlay}
          >
            {autoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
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
            <a href={pptUrl} download target="_blank" rel="noopener noreferrer">
              <Download className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </div>

      {/* Main PPT Viewer Area */}
      <div className="pt-20 pb-20 px-4 h-full">
        {viewMode === 'grid' ? (
          <div className="grid-view h-full overflow-y-auto">
            {Array.from({ length: slideCount }, (_, i) => i + 1).map((slideNum) => (
              <div
                key={slideNum}
                className={`slide-thumbnail ${slideNum === currentSlide ? 'active' : ''}`}
                onClick={() => goToSlide(slideNum)}
              >
                <div className="w-full h-full bg-white rounded-lg shadow-md flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">Slide {slideNum}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`ppt-presentation-container h-full ${viewMode === 'presentation' ? 'presentation-view' : ''}`}>
            <div className={`ppt-slide h-full relative ${showSlideTransition ? 'transitioning' : ''}`}>
              {viewMode === 'presentation' && (
                <div className="presentation-frame h-full">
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
                </div>
              )}
              
              {viewMode === 'normal' && (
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
              )}
              
              {viewMode === 'presentation' && <div className="slide-corner"></div>}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls Panel */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <Card className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm shadow-xl">
          <CardContent className="p-4">
            {/* Slide Navigation */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={prevSlide}
                  disabled={currentSlide <= 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                
                <span className="text-sm font-medium px-3">
                  {currentSlide} / {slideCount}
                </span>
                
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={nextSlide}
                  disabled={currentSlide >= slideCount}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {/* Jump to Slide */}
              <div className="flex items-center space-x-2">
                <Input
                  type="number"
                  placeholder="Slide"
                  value={jumpToSlide}
                  onChange={(e) => setJumpToSlide(e.target.value)}
                  className="w-20 h-8"
                  min={1}
                  max={slideCount}
                />
                <Button size="sm" onClick={handleJumpToSlide}>
                  Go
                </Button>
              </div>
            </div>

            {/* Slide Progress Slider */}
            <div className="mb-4">
              <Slider
                value={[currentSlide]}
                max={slideCount}
                min={1}
                step={1}
                onValueChange={(value) => goToSlide(value[0])}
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

              {/* Progress Info */}
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {Math.round((currentSlide / slideCount) * 100)}% Complete
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}