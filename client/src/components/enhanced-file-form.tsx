import { useState } from "react";
import { useQueryClient, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Upload, Link, FileText, Presentation } from "lucide-react";

interface EnhancedFileFormProps {
  batchId: string;
  courseId?: string;
  subjectId: string;
  fileType: "pdf" | "ppt";
  onClose: () => void;
}

export function EnhancedFileForm({ batchId, courseId, subjectId, fileType, onClose }: EnhancedFileFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [platform, setPlatform] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [pageCount, setPageCount] = useState(1);
  const [slideCount, setSlideCount] = useState(1);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const endpoint = fileType === "pdf" ? "/api/pdf/files" : "/api/ppt/files";
      return await apiRequest("POST", endpoint, {
        ...data,
        batchId,
        courseId: courseId || null,
        subjectId: subjectId === "batch-direct" || subjectId === "course-direct" ? null : subjectId,
      });
    },
    onSuccess: () => {
      toast({ 
        title: "Success", 
        description: `${fileType.toUpperCase()} file created successfully` 
      });
      queryClient.invalidateQueries({ queryKey: [`/api/${fileType}/batches`] });
      onClose();
    },
    onError: () => {
      toast({ 
        title: "Error", 
        description: `Failed to create ${fileType.toUpperCase()} file`, 
        variant: "destructive" 
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({
      title,
      description,
      platform,
      embedUrl,
      fileUrl,
      ...(fileType === "pdf" ? { pageCount } : { slideCount })
    });
  };

  const platforms = [
    { value: "google-drive", label: "Google Drive", icon: <Link className="h-4 w-4" /> },
    { value: "onedrive", label: "OneDrive", icon: <Link className="h-4 w-4" /> },
    { value: "dropbox", label: "Dropbox", icon: <Link className="h-4 w-4" /> },
    { value: "scribd", label: "Scribd", icon: <Link className="h-4 w-4" /> },
    { value: "canva", label: "Canva", icon: <Link className="h-4 w-4" /> },
    { value: "direct-upload", label: "Direct Upload", icon: <Upload className="h-4 w-4" /> },
    { value: "html-embed", label: "HTML Embed", icon: <FileText className="h-4 w-4" /> },
  ];

  const getPlaceholder = () => {
    switch (platform) {
      case "google-drive":
        return "https://drive.google.com/file/d/FILE_ID/view";
      case "onedrive":
        return "https://onedrive.live.com/embed?cid=...";
      case "dropbox":
        return "https://www.dropbox.com/s/...";
      case "scribd":
        return "https://www.scribd.com/document/...";
      case "canva":
        return "https://www.canva.com/design/...";
      case "direct-upload":
        return "Upload file directly";
      case "html-embed":
        return "<iframe src='...' width='100%' height='600'></iframe>";
      default:
        return "Select platform first";
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {fileType === "pdf" ? <FileText className="h-5 w-5" /> : <Presentation className="h-5 w-5" />}
          Add {fileType.toUpperCase()} File
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={`Enter ${fileType.toUpperCase()} title`}
              required
            />
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter description (optional)"
            />
          </div>

          <div>
            <Label htmlFor="platform">Platform</Label>
            <Select value={platform} onValueChange={setPlatform} required>
              <SelectTrigger>
                <SelectValue placeholder="Select platform" />
              </SelectTrigger>
              <SelectContent>
                {platforms.map((p) => (
                  <SelectItem key={p.value} value={p.value}>
                    <div className="flex items-center gap-2">
                      {p.icon}
                      {p.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {platform && (
            <>
              <div>
                <Label htmlFor="embedUrl">Embed URL</Label>
                <Input
                  id="embedUrl"
                  value={embedUrl}
                  onChange={(e) => setEmbedUrl(e.target.value)}
                  placeholder={getPlaceholder()}
                  required
                />
              </div>

              <div>
                <Label htmlFor="fileUrl">File URL (Optional)</Label>
                <Input
                  id="fileUrl"
                  value={fileUrl}
                  onChange={(e) => setFileUrl(e.target.value)}
                  placeholder="Direct link to file"
                />
              </div>

              <div>
                <Label htmlFor="count">
                  {fileType === "pdf" ? "Page Count" : "Slide Count"}
                </Label>
                <Input
                  id="count"
                  type="number"
                  min="1"
                  value={fileType === "pdf" ? pageCount : slideCount}
                  onChange={(e) => {
                    const value = parseInt(e.target.value) || 1;
                    if (fileType === "pdf") {
                      setPageCount(value);
                    } else {
                      setSlideCount(value);
                    }
                  }}
                  required
                />
              </div>
            </>
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating..." : `Create ${fileType.toUpperCase()} File`}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}