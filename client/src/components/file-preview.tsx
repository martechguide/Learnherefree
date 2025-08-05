import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Eye, EyeOff, Download, Loader2, Trash2, ExternalLink } from 'lucide-react';

interface FilePreviewProps {
  id?: string;
  url?: string;
  title: string;
  description?: string;
  platform: string;
  fileUrl?: string;
  embedUrl?: string;
  pageCount?: number;
  slideCount?: number;
  thumbnailUrl?: string;
  fileSize?: number;
  type?: "pdf" | "ppt";
  onClose?: () => void;
  onView?: () => void;
  onDelete?: () => void;
  showControls?: boolean;
}

export default function FilePreview({ 
  id, 
  url, 
  title, 
  description, 
  platform, 
  fileUrl, 
  embedUrl, 
  pageCount, 
  slideCount, 
  thumbnailUrl, 
  fileSize, 
  type = "pdf", 
  onClose, 
  onView, 
  onDelete, 
  showControls = true 
}: FilePreviewProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [showPreview, setShowPreview] = useState(true);

  const getEmbedUrl = () => {
    // Use embedUrl if available, otherwise fallback to fileUrl, then url
    const targetUrl = embedUrl || fileUrl || url;
    if (!targetUrl) return '';
    
    if (targetUrl.includes('drive.google.com')) {
      // Google Drive PDF
      const fileId = targetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1];
      return `https://drive.google.com/file/d/${fileId}/preview`;
    } else if (targetUrl.includes('onedrive.live.com') || targetUrl.includes('1drv.ms')) {
      // OneDrive PDF  
      return targetUrl.replace('/view', '/embed');
    } else if (targetUrl.includes('mozilla.github.io/pdf.js')) {
      // Already a PDF.js viewer URL
      return targetUrl;
    } else if (targetUrl.includes('docs.google.com/viewer')) {
      // Already a Google Docs viewer URL
      return targetUrl;
    } else {
      // For direct PDF URLs, use Google Docs viewer for better rendering
      return `https://docs.google.com/viewer?url=${encodeURIComponent(targetUrl)}&embedded=true`;
    }
  };

  return (
    <Card className="w-full h-64 relative overflow-hidden border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors">
      <CardContent className="p-0 h-full">
        {/* Preview Header */}
        {showControls && (
          <div className="absolute top-2 left-2 right-2 z-10 flex items-center justify-between">
            <div className="flex items-center space-x-2 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-lg px-2 py-1 shadow-sm">
              <FileText className="h-3 w-3 text-blue-600 flex-shrink-0" />
              <span className="text-xs font-medium text-gray-800 dark:text-white truncate max-w-[120px]">
                {title}
              </span>
              {(pageCount || slideCount) && (
                <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-1 rounded">
                  {type === 'pdf' ? pageCount : slideCount}
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-1">
              {onView && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onView}
                  className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm p-1 h-auto"
                  title="View File"
                >
                  <ExternalLink className="h-3 w-3" />
                </Button>
              )}
              
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setShowPreview(!showPreview)}
                className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm p-1 h-auto"
                title={showPreview ? "Hide Preview" : "Show Preview"}
              >
                {showPreview ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
              </Button>
              
              {onDelete && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onDelete}
                  className="bg-red-50/95 dark:bg-red-900/95 backdrop-blur-sm p-1 h-auto hover:bg-red-100 dark:hover:bg-red-800"
                  title="Delete File"
                >
                  <Trash2 className="h-3 w-3 text-red-600 dark:text-red-400" />
                </Button>
              )}
              
              {onClose && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onClose}
                  className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm p-1 h-auto"
                  title="Close"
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