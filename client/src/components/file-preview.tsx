import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Eye, EyeOff, Download, Loader2 } from 'lucide-react';

interface FilePreviewProps {
  url: string;
  title: string;
  platform: string;
  onClose?: () => void;
  showControls?: boolean;
}

export default function FilePreview({ url, title, platform, onClose, showControls = true }: FilePreviewProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(true);

  const getEmbedUrl = () => {
    if (url.includes('drive.google.com')) {
      // Google Drive PDF
      const fileId = url.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1];
      return `https://drive.google.com/file/d/${fileId}/preview`;
    } else if (url.includes('onedrive.live.com') || url.includes('1drv.ms')) {
      // OneDrive PDF  
      return url.replace('/view', '/embed');
    } else if (url.includes('mozilla.github.io/pdf.js')) {
      // Already a PDF.js viewer URL
      return url;
    } else if (url.includes('docs.google.com/viewer')) {
      // Already a Google Docs viewer URL
      return url;
    } else {
      // For direct PDF URLs, use Google Docs viewer for better rendering
      return `https://docs.google.com/viewer?url=${encodeURIComponent(url)}&embedded=true`;
    }
  };

  return (
    <Card className="w-full h-64 relative overflow-hidden border-2 border-blue-200 dark:border-blue-700">
      <CardContent className="p-0 h-full">
        {/* Preview Header */}
        {showControls && (
          <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between">
            <div className="flex items-center space-x-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg px-3 py-1">
              <FileText className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium text-gray-800 dark:text-white truncate max-w-[200px]">
                {title}
              </span>
            </div>
            
            <div className="flex items-center space-x-1">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowPreview(!showPreview)}
                className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm"
              >
                {showPreview ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
              
              <Button 
                variant="ghost" 
                size="sm" 
                asChild
                className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm"
              >
                <a href={url} target="_blank" rel="noopener noreferrer">
                  <Download className="h-4 w-4" />
                </a>
              </Button>
              
              {onClose && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onClose}
                  className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm"
                >
                  ✕
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Preview Content */}
        {showPreview ? (
          <div className="relative w-full h-full">
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                <div className="flex flex-col items-center space-y-2">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">Loading preview...</span>
                </div>
              </div>
            )}
            
            <iframe
              src={getEmbedUrl()}
              className="w-full h-full border-0"
              title={`Preview of ${title}`}
              onLoad={() => setIsLoading(false)}
              onError={() => setIsLoading(false)}
            />
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
            <div className="text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600 dark:text-gray-300 text-sm">Preview hidden</p>
              <p className="text-gray-500 dark:text-gray-400 text-xs">Click eye icon to show</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}