import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, FileText, Presentation, Download, ExternalLink } from "lucide-react";

interface FilePreviewProps {
  id: string;
  title: string;
  description?: string;
  platform: string;
  fileUrl: string;
  embedUrl?: string;
  pageCount?: number;
  slideCount?: number;
  thumbnailUrl?: string;
  fileSize?: number;
  type: 'pdf' | 'ppt';
  onView: () => void;
}

export default function FilePreview({
  id,
  title,
  description,
  platform,
  fileUrl,
  embedUrl,
  pageCount,
  slideCount,
  thumbnailUrl,
  fileSize,
  type,
  onView
}: FilePreviewProps) {
  const [imageError, setImageError] = useState(false);
  
  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'Unknown size';
    const mb = bytes / (1024 * 1024);
    return mb < 1 ? `${(bytes / 1024).toFixed(1)} KB` : `${mb.toFixed(1)} MB`;
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'google_drive': return 'bg-blue-100 text-blue-800';
      case 'onedrive': return 'bg-purple-100 text-purple-800';
      case 'dropbox': return 'bg-blue-100 text-blue-800';
      case 'scribd': return 'bg-orange-100 text-orange-800';
      case 'canva': return 'bg-pink-100 text-pink-800';
      case 'google_slides': return 'bg-green-100 text-green-800';
      case 'powerpoint_online': return 'bg-red-100 text-red-800';
      case 'upload': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformLabel = (platform: string) => {
    switch (platform) {
      case 'google_drive': return 'Google Drive';
      case 'onedrive': return 'OneDrive';
      case 'dropbox': return 'Dropbox';
      case 'scribd': return 'Scribd';
      case 'canva': return 'Canva';
      case 'google_slides': return 'Google Slides';
      case 'powerpoint_online': return 'PowerPoint Online';
      case 'upload': return 'Direct Upload';
      case 'html_embed': return 'HTML Embed';
      default: return platform;
    }
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-200 border border-gray-200 hover:border-blue-300">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            {type === 'pdf' ? (
              <FileText className="h-5 w-5 text-red-600" />
            ) : (
              <Presentation className="h-5 w-5 text-blue-600" />
            )}
            <div>
              <h3 className="font-semibold text-sm leading-tight">{title}</h3>
              <Badge className={`text-xs mt-1 ${getPlatformColor(platform)}`}>
                {getPlatformLabel(platform)}
              </Badge>
            </div>
          </div>
          <div className="flex space-x-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={onView}
              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => window.open(fileUrl, '_blank')}
              className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        {/* Thumbnail Preview */}
        <div className="relative mb-3 bg-gray-50 rounded-lg overflow-hidden" style={{ aspectRatio: '4/3' }}>
          {thumbnailUrl && !imageError ? (
            <img
              src={thumbnailUrl}
              alt={`${title} preview`}
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
              {type === 'pdf' ? (
                <FileText className="h-12 w-12 text-gray-400" />
              ) : (
                <Presentation className="h-12 w-12 text-gray-400" />
              )}
            </div>
          )}
          
          {/* Overlay with metadata */}
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-70 text-white p-2">
            <div className="flex justify-between items-center text-xs">
              <span>
                {type === 'pdf' ? (
                  pageCount ? `${pageCount} pages` : 'PDF Document'
                ) : (
                  slideCount ? `${slideCount} slides` : 'PPT Presentation'
                )}
              </span>
              {fileSize && (
                <span className="text-gray-300">{formatFileSize(fileSize)}</span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        {description && (
          <p className="text-xs text-gray-600 mb-3 line-clamp-2">{description}</p>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Button
            size="sm"
            onClick={onView}
            className="flex-1 text-xs h-8"
          >
            <Eye className="h-3 w-3 mr-1" />
            View
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => window.open(fileUrl, '_blank')}
            className="flex-1 text-xs h-8"
          >
            <Download className="h-3 w-3 mr-1" />
            Open
          </Button>
        </div>

        {/* Metadata Summary */}
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex justify-between text-xs text-gray-500">
            <span>
              {type === 'pdf' ? 'Pages:' : 'Slides:'} {type === 'pdf' ? (pageCount || 'Auto-detected') : (slideCount || 'Auto-detected')}
            </span>
            <span className="capitalize">{type.toUpperCase()}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}