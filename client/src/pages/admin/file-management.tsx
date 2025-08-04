import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { FileText, Presentation, Eye, Trash2, Search, Filter, Download, ExternalLink } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface FileItem {
  id: string;
  title: string;
  description?: string;
  platform: string;
  embedUrl: string;
  fileUrl?: string;
  pageCount?: number;
  slideCount?: number;
  createdAt: string;
  batchTitle?: string;
  courseTitle?: string;
  subjectTitle?: string;
}

export default function FileManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFileType, setSelectedFileType] = useState<"all" | "pdf" | "ppt">("all");
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch PDF files
  const { data: pdfFiles = [], isLoading: pdfLoading } = useQuery({
    queryKey: ["/api/admin/pdf/all-files"],
  });

  // Fetch PPT files
  const { data: pptFiles = [], isLoading: pptLoading } = useQuery({
    queryKey: ["/api/admin/ppt/all-files"],
  });

  // Delete mutations
  const deletePdfMutation = useMutation({
    mutationFn: async (fileId: string) => {
      return await apiRequest("DELETE", `/api/pdf/files/${fileId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pdf/all-files"] });
      toast({ title: "Success", description: "PDF file deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PDF file", variant: "destructive" });
    }
  });

  const deletePptMutation = useMutation({
    mutationFn: async (fileId: string) => {
      return await apiRequest("DELETE", `/api/ppt/files/${fileId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ppt/all-files"] });
      toast({ title: "Success", description: "PPT file deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PPT file", variant: "destructive" });
    }
  });

  // Combine and filter files
  const allFiles = [
    ...pdfFiles.map((file: any) => ({ ...file, type: "pdf" })),
    ...pptFiles.map((file: any) => ({ ...file, type: "ppt" }))
  ];

  const filteredFiles = allFiles.filter((file: any) => {
    const matchesSearch = file.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.batchTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.courseTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.subjectTitle?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedFileType === "all" || file.type === selectedFileType;
    
    return matchesSearch && matchesType;
  });

  const handleDeleteFile = (file: FileItem & { type: string }) => {
    if (file.type === "pdf") {
      deletePdfMutation.mutate(file.id);
    } else {
      deletePptMutation.mutate(file.id);
    }
  };

  const handlePreviewFile = (file: FileItem) => {
    setSelectedFile(file);
    setShowPreview(true);
  };

  const getFileIcon = (type: string) => {
    return type === "pdf" ? <FileText className="h-5 w-5 text-red-600" /> : <Presentation className="h-5 w-5 text-blue-600" />;
  };

  const getPlatformColor = (platform: string) => {
    const colors: { [key: string]: string } = {
      "google-drive": "bg-green-100 text-green-800",
      "onedrive": "bg-blue-100 text-blue-800",
      "dropbox": "bg-purple-100 text-purple-800",
      "scribd": "bg-orange-100 text-orange-800",
      "canva": "bg-pink-100 text-pink-800",
      "direct-upload": "bg-gray-100 text-gray-800",
      "html-embed": "bg-indigo-100 text-indigo-800"
    };
    return colors[platform] || "bg-gray-100 text-gray-800";
  };

  const isLoading = pdfLoading || pptLoading;

  return (
    <div className="w-full max-w-full overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div className="min-w-0 flex-1">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 truncate">File Management</h2>
          <p className="text-sm sm:text-base text-gray-600">Manage all PDF and PPT files across batches</p>
        </div>
        <div className="text-sm text-gray-500 flex-shrink-0">
          Total Files: {filteredFiles.length}
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="flex flex-col lg:flex-row gap-4 mb-6">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search files by title, description, or folder..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 w-full"
          />
        </div>
        <div className="flex flex-wrap gap-2 sm:flex-nowrap">
          <Button
            variant={selectedFileType === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedFileType("all")}
            className="flex-1 sm:flex-none"
          >
            <Filter className="h-4 w-4 mr-1" />
            <span className="hidden sm:inline">All Files</span>
            <span className="sm:hidden">All</span>
          </Button>
          <Button
            variant={selectedFileType === "pdf" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedFileType("pdf")}
            className="flex-1 sm:flex-none"
          >
            <FileText className="h-4 w-4 mr-1" />
            PDF
          </Button>
          <Button
            variant={selectedFileType === "ppt" ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedFileType("ppt")}
            className="flex-1 sm:flex-none"
          >
            <Presentation className="h-4 w-4 mr-1" />
            PPT
          </Button>
        </div>
      </div>

      {/* Files Grid */}
      <div className="w-full max-w-full overflow-hidden">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-4">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded mb-4"></div>
                  <div className="flex justify-between">
                    <div className="h-6 w-16 bg-gray-200 rounded"></div>
                    <div className="h-6 w-20 bg-gray-200 rounded"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <FileText className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No files found</h3>
            <p className="text-gray-600 px-4">
              {searchTerm ? "Try adjusting your search terms" : "No files have been uploaded yet"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredFiles.map((file: any) => (
              <Card key={file.id} className="hover:shadow-lg transition-shadow w-full">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      {getFileIcon(file.type)}
                      <h3 className="font-medium text-gray-900 truncate">{file.title}</h3>
                    </div>
                    <div className="flex gap-1 flex-shrink-0 ml-2">
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => handlePreviewFile(file)}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      {file.fileUrl && (
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => window.open(file.fileUrl, '_blank')}
                          className="h-8 w-8 p-0"
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-red-600 h-8 w-8 p-0"
                        onClick={() => handleDeleteFile(file)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>

                  {file.description && (
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2 break-words">{file.description}</p>
                  )}

                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Badge className={`${getPlatformColor(file.platform)} text-xs px-2 py-1 truncate`}>
                        {file.platform.replace("-", " ").toUpperCase()}
                      </Badge>
                      <span className="text-xs text-gray-500 flex-shrink-0">
                        {file.type === "pdf" ? `${file.pageCount || 0} pages` : `${file.slideCount || 0} slides`}
                      </span>
                    </div>

                    <div className="text-xs text-gray-500 space-y-1">
                      <div className="truncate">
                        📁 {file.batchTitle}
                        {file.courseTitle && ` > ${file.courseTitle}`}
                        {file.subjectTitle && ` > ${file.subjectTitle}`}
                      </div>
                      <div>
                        📅 {new Date(file.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* File Preview Modal */}
      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-[95vw] max-w-4xl max-h-[90vh] w-full">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 pr-8">
              {selectedFile && getFileIcon(selectedFile.type === "pdf" ? "pdf" : "ppt")}
              <span className="truncate">{selectedFile?.title}</span>
            </DialogTitle>
            <DialogDescription className="text-sm">
              Platform: {selectedFile?.platform} | 
              {selectedFile?.type === "pdf" ? ` ${selectedFile?.pageCount || 0} pages` : ` ${selectedFile?.slideCount || 0} slides`}
            </DialogDescription>
          </DialogHeader>
          <div className="h-[60vh] sm:h-96 overflow-hidden rounded-lg bg-gray-100">
            {selectedFile?.embedUrl ? (
              <iframe
                src={selectedFile.embedUrl}
                className="w-full h-full border-0"
                title={selectedFile.title}
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center p-4">
                  <FileText className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <p>Preview not available</p>
                </div>
              </div>
            )}
          </div>
          {selectedFile?.fileUrl && (
            <div className="flex justify-end pt-4">
              <Button 
                onClick={() => window.open(selectedFile.fileUrl, '_blank')}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Download File
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}