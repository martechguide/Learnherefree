import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import FilePreview from "./file-preview";

interface EnhancedFileFormProps {
  subjectId: string;
  batchId?: string;
  courseId?: string;
  onClose: () => void;
  fileType: 'pdf' | 'ppt';
}

export function EnhancedFileForm({ subjectId, batchId, courseId, onClose, fileType }: EnhancedFileFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [platform, setPlatform] = useState(fileType === 'pdf' ? "google_drive" : "google_slides");
  const [htmlCode, setHtmlCode] = useState("");
  const [pageCount, setPageCount] = useState("");
  const [slideCount, setSlideCount] = useState("");
  const [fileUpload, setFileUpload] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      // If we have a file upload, use FormData to send the file
      if (data.fileUpload) {
        const formData = new FormData();
        formData.append('file', data.fileUpload);
        formData.append('title', data.title);
        formData.append('description', data.description || '');
        formData.append('platform', data.platform);
        formData.append('subjectId', data.subjectId);
        if (data.batchId) formData.append('batchId', data.batchId);
        if (data.courseId) formData.append('courseId', data.courseId);
        
        const response = await fetch(`/api/${fileType}/upload`, {
          method: 'POST',
          body: formData
        });
        
        if (!response.ok) {
          throw new Error(`Upload failed: ${response.statusText}`);
        }
        
        return response.json();
      } else {
        return await apiRequest(`/api/${fileType}/files`, "POST", data);
      }
    },
    onSuccess: () => {
      // Invalidate ALL related caches to ensure fresh data
      queryClient.invalidateQueries({ queryKey: [`/api/${fileType}/batches`] });
      queryClient.invalidateQueries({ queryKey: [`/api/admin/${fileType}/all-files`] });
      
      if (subjectId && subjectId !== "batch-direct" && subjectId !== "course-direct") {
        queryClient.invalidateQueries({ queryKey: [`/api/${fileType}/subjects`, subjectId, "files"] });
      }
      if (batchId) {
        queryClient.invalidateQueries({ queryKey: [`/api/${fileType}/batches`, batchId, "courses"] });
      }
      if (courseId) {
        queryClient.invalidateQueries({ queryKey: [`/api/${fileType}/courses`, courseId, "subjects"] });
      }
      
      toast({ title: "Success", description: `${fileType.toUpperCase()} file uploaded successfully with automatic metadata detection!` });
      onClose();
    },
    onError: (error: Error) => {
      console.error(`Error creating ${fileType} file:`, error);
      toast({ 
        title: "Error", 
        description: `Failed to add ${fileType.toUpperCase()} file. Please try again.`,
        variant: "destructive"
      });
    },
  });

  const getPlatformOptions = () => {
    if (fileType === 'pdf') {
      return [
        { value: "google_drive", label: "Google Drive" },
        { value: "onedrive", label: "OneDrive" },
        { value: "dropbox", label: "Dropbox" },
        { value: "scribd", label: "Scribd" },
        { value: "canva", label: "Canva" },
        { value: "upload", label: "File Upload" },
        { value: "html_embed", label: "HTML Embed Code" }
      ];
    } else {
      return [
        { value: "google_slides", label: "Google Slides" },
        { value: "powerpoint_online", label: "PowerPoint Online" },
        { value: "canva", label: "Canva" },
        { value: "scribd", label: "Scribd" },
        { value: "upload", label: "File Upload" },
        { value: "html_embed", label: "HTML Embed Code" }
      ];
    }
  };

  const getPlaceholder = () => {
    if (platform === 'scribd') {
      return 'https://www.scribd.com/document/...';
    } else if (platform === 'canva') {
      if (fileType === 'pdf') {
        return 'https://www.canva.com/design/.../view';
      } else {
        return 'https://www.canva.com/design/...';
      }
    } else if (platform === 'google_drive') {
      return 'https://drive.google.com/file/d/...';
    } else if (platform === 'onedrive') {
      return 'https://1drv.ms/...';
    } else if (platform === 'dropbox') {
      return 'https://www.dropbox.com/s/...';
    } else if (platform === 'google_slides') {
      return 'https://docs.google.com/presentation/d/...';
    } else if (platform === 'powerpoint_online') {
      return 'https://onedrive.live.com/embed?resid=...';
    } else if (platform === 'upload') {
      return 'Upload file URL...';
    } else if (fileType === 'pdf') {
      return 'https://drive.google.com/file/d/...';
    } else {
      return 'https://docs.google.com/presentation/d/...';
    }
  };

  const getEmbedPlaceholder = () => {
    if (platform === 'scribd') {
      return 'https://www.scribd.com/embeds/...';
    } else if (platform === 'canva') {
      if (fileType === 'pdf') {
        return 'https://www.canva.com/design/.../view?embed';
      } else {
        return 'https://www.canva.com/design/.../edit?embed';
      }
    } else if (platform === 'google_drive') {
      return 'https://drive.google.com/file/d/.../preview';
    } else if (platform === 'onedrive') {
      return 'https://1drv.ms/.../embed';
    } else if (platform === 'dropbox') {
      return 'https://www.dropbox.com/s/.../preview';
    } else if (platform === 'google_slides') {
      return 'https://docs.google.com/presentation/d/.../embed';
    } else if (platform === 'powerpoint_online') {
      return 'https://onedrive.live.com/embed?resid=...';
    } else if (fileType === 'pdf') {
      return 'https://drive.google.com/file/d/.../preview';
    } else {
      return 'https://docs.google.com/presentation/d/.../embed';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fileData: any = {
      title,
      description,
      fileUrl: platform === 'html_embed' ? htmlCode : fileUrl,
      embedUrl,
      platform,
    };

    // For file uploads, include the file
    if (platform === 'upload' && fileUpload) {
      fileData.fileUpload = fileUpload;
    } else {
      // For URL-based uploads, include page count if manually specified
      if (fileType === 'pdf') {
        fileData.pageCount = parseInt(pageCount) || undefined; // Let server auto-detect if not specified
      } else {
        fileData.slideCount = parseInt(slideCount) || undefined; // Let server auto-detect if not specified
      }
    }
    
    // Add appropriate ID based on context
    fileData.subjectId = subjectId;
    
    // Always include hierarchy IDs when available
    if (batchId) {
      fileData.batchId = batchId;
    }
    if (courseId) {
      fileData.courseId = courseId;
    }
    
    createMutation.mutate(fileData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="title">File Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`e.g., ${fileType === 'pdf' ? 'Calculus Basics' : 'Introduction Slides'}`}
            required
          />
        </div>
        <div>
          <Label htmlFor="platform">Platform</Label>
          <Select value={platform} onValueChange={setPlatform}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {getPlatformOptions().map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={`Brief description of this ${fileType.toUpperCase()} file`}
        />
      </div>
      
      {platform === 'html_embed' ? (
        <div>
          <Label htmlFor="htmlCode">HTML Embed Code</Label>
          <Textarea
            id="htmlCode"
            value={htmlCode}
            onChange={(e) => setHtmlCode(e.target.value)}
            placeholder='<iframe src="https://www.scribd.com/embeds/..." width="100%" height="500"></iframe>'
            className="min-h-[100px]"
            required
          />
        </div>
      ) : platform === 'upload' ? (
        <div>
          <Label htmlFor="fileUpload">Upload {fileType.toUpperCase()} File</Label>
          <Input
            id="fileUpload"
            type="file"
            accept={fileType === 'pdf' ? '.pdf' : '.ppt,.pptx'}
            onChange={(e) => setFileUpload(e.target.files?.[0] || null)}
            required
          />
        </div>
      ) : (
        <div>
          <Label htmlFor="fileUrl">
            {platform === 'scribd' ? 'Scribd Document URL' : 
             platform === 'canva' ? 'Canva Document URL' : 'File URL'}
          </Label>
          <Input
            id="fileUrl"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder={getPlaceholder()}
            required
          />
        </div>
      )}
      
      {platform !== 'html_embed' && platform !== 'upload' && (
        <div>
          <Label htmlFor="embedUrl">Embed URL</Label>
          <Input
            id="embedUrl"
            value={embedUrl}
            onChange={(e) => setEmbedUrl(e.target.value)}
            placeholder={getEmbedPlaceholder()}
            required={platform !== 'upload'}
          />
        </div>
      )}
      
      {/* Preview Section */}
      {((fileUrl && platform !== 'html_embed' && platform !== 'upload') || 
        (embedUrl && platform !== 'html_embed' && platform !== 'upload') ||
        (fileUpload && platform === 'upload')) && (
        <div>
          <Label>Preview</Label>
          <FilePreview
            url={platform === 'upload' ? (fileUpload ? URL.createObjectURL(fileUpload) : '') : (embedUrl || fileUrl)}
            title={title || 'File Preview'}
            platform={platform}
            showControls={true}
          />
        </div>
      )}
      
      <div>
        <Label htmlFor={fileType === 'pdf' ? 'pageCount' : 'slideCount'}>
          {fileType === 'pdf' ? 'Page Count' : 'Slide Count'} 
          <span className="text-sm text-gray-500 ml-2">(auto-detected when possible)</span>
        </Label>
        <Input
          id={fileType === 'pdf' ? 'pageCount' : 'slideCount'}
          type="number"
          value={fileType === 'pdf' ? pageCount : slideCount}
          onChange={(e) => {
            if (fileType === 'pdf') {
              setPageCount(e.target.value);
            } else {
              setSlideCount(e.target.value);
            }
          }}
          placeholder={`Leave empty for auto-detection (e.g., ${fileType === 'pdf' ? '25' : '15'})`}
          min="1"
        />
        <p className="text-xs text-gray-500 mt-1">
          System will automatically detect {fileType === 'pdf' ? 'page' : 'slide'} count from supported platforms (Google Drive, OneDrive, etc.)
        </p>
      </div>
      
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Adding..." : `Add ${fileType.toUpperCase()}`}
        </Button>
      </div>
    </form>
  );
}