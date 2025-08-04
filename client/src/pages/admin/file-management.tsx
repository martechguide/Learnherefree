import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { FileText, Presentation, Trash2, Eye, Search, Filter, Download, FolderTree, File } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface FileItem {
  id: string;
  title: string;
  description: string | null;
  platform: string;
  pageCount: number;
  fileUrl: string;
  embedUrl: string;
  batchTitle?: string;
  courseTitle?: string;
  subjectTitle?: string;
  createdAt: string;
  updatedAt: string;
  fileType: 'pdf' | 'ppt';
}

export default function FileManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<'all' | 'pdf' | 'ppt'>('all');
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);

  // Fetch all PDF files
  const { data: pdfFiles = [], isLoading: pdfLoading } = useQuery({
    queryKey: ["/api/admin/pdf/all-files"],
  });

  // Fetch all PPT files  
  const { data: pptFiles = [], isLoading: pptLoading } = useQuery({
    queryKey: ["/api/admin/ppt/all-files"],
  });

  // Combine and format all files
  const allFiles: FileItem[] = [
    ...pdfFiles.map((file: any) => ({ ...file, fileType: 'pdf' as const })),
    ...pptFiles.map((file: any) => ({ ...file, fileType: 'ppt' as const }))
  ];

  // Filter files based on search and type
  const filteredFiles = allFiles.filter((file) => {
    const matchesSearch = file.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.batchTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.courseTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         file.subjectTitle?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || file.fileType === filterType;
    
    return matchesSearch && matchesType;
  });

  // Delete file mutation
  const deleteFileMutation = useMutation({
    mutationFn: async ({ fileId, fileType }: { fileId: string; fileType: 'pdf' | 'ppt' }) => {
      await apiRequest("DELETE", `/api/${fileType}/files/${fileId}`);
    },
    onSuccess: (_, { fileType }) => {
      queryClient.invalidateQueries({ queryKey: [`/api/admin/${fileType}/all-files`] });
      toast({ 
        title: "Success", 
        description: `${fileType.toUpperCase()} file deleted successfully` 
      });
    },
    onError: () => {
      toast({ 
        title: "Error", 
        description: "Failed to delete file", 
        variant: "destructive" 
      });
    }
  });

  const handleDeleteFile = (file: FileItem) => {
    deleteFileMutation.mutate({ fileId: file.id, fileType: file.fileType });
  };

  const handlePreviewFile = (file: FileItem) => {
    setSelectedFile(file);
  };

  const getFileIcon = (fileType: 'pdf' | 'ppt') => {
    return fileType === 'pdf' ? FileText : Presentation;
  };

  const getFileIconColor = (fileType: 'pdf' | 'ppt') => {
    return fileType === 'pdf' ? 'text-red-600' : 'text-blue-600';
  };

  const getBadgeColor = (fileType: 'pdf' | 'ppt') => {
    return fileType === 'pdf' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800';
  };

  const isLoading = pdfLoading || pptLoading;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold flex items-center">
            <FolderTree className="h-8 w-8 mr-3 text-purple-600" />
            File Management Center
          </h1>
          <p className="text-gray-600 mt-2">Manage all PDF and PPT files in one place</p>
        </div>
        <Badge variant="secondary" className="text-lg px-4 py-2">
          {filteredFiles.length} Files Total
        </Badge>
      </div>

      {/* Search and Filter Controls */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center">
            <Search className="h-5 w-5 mr-2" />
            Search & Filter Files
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search files by title, description, or folder..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={filterType === 'all' ? 'default' : 'outline'}
                onClick={() => setFilterType('all')}
                className="min-w-[80px]"
              >
                <Filter className="h-4 w-4 mr-1" />
                All ({allFiles.length})
              </Button>
              <Button
                variant={filterType === 'pdf' ? 'default' : 'outline'}
                onClick={() => setFilterType('pdf')}
                className="min-w-[80px]"
              >
                <FileText className="h-4 w-4 mr-1" />
                PDF ({pdfFiles.length})
              </Button>
              <Button
                variant={filterType === 'ppt' ? 'default' : 'outline'}
                onClick={() => setFilterType('ppt')}
                className="min-w-[80px]"
              >
                <Presentation className="h-4 w-4 mr-1" />
                PPT ({pptFiles.length})
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Files Grid */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading files...</p>
        </div>
      ) : filteredFiles.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <File className="h-16 w-16 mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 mb-2">No Files Found</h3>
            <p className="text-gray-500">
              {searchTerm || filterType !== 'all' 
                ? "Try adjusting your search or filter criteria" 
                : "No files have been uploaded yet"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredFiles.map((file) => {
            const Icon = getFileIcon(file.fileType);
            return (
              <Card key={file.id} className="hover:shadow-lg transition-shadow group">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center">
                      <Icon className={`h-6 w-6 mr-2 ${getFileIconColor(file.fileType)}`} />
                      <Badge className={`text-xs ${getBadgeColor(file.fileType)}`}>
                        {file.fileType.toUpperCase()}
                      </Badge>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handlePreviewFile(file)}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteFile(file)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        disabled={deleteFileMutation.isPending}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  
                  <h3 className="font-semibold text-sm mb-2 line-clamp-2">{file.title}</h3>
                  
                  {file.description && (
                    <p className="text-xs text-gray-600 mb-3 line-clamp-2">{file.description}</p>
                  )}
                  
                  {/* File Location Path */}
                  <div className="text-xs text-gray-500 mb-3 space-y-1">
                    {file.batchTitle && (
                      <div className="flex items-center">
                        <span className="font-medium">Category:</span>
                        <span className="ml-1 truncate">{file.batchTitle}</span>
                      </div>
                    )}
                    {file.courseTitle && (
                      <div className="flex items-center">
                        <span className="font-medium">Module:</span>
                        <span className="ml-1 truncate">{file.courseTitle}</span>
                      </div>
                    )}
                    {file.subjectTitle && (
                      <div className="flex items-center">
                        <span className="font-medium">Section:</span>
                        <span className="ml-1 truncate">{file.subjectTitle}</span>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{file.platform}</span>
                    <span>{file.pageCount} {file.fileType === 'pdf' ? 'pages' : 'slides'}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* File Preview Dialog */}
      <Dialog open={!!selectedFile} onOpenChange={() => setSelectedFile(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              {selectedFile && (
                <>
                  {selectedFile.fileType === 'pdf' ? (
                    <FileText className="h-5 w-5 mr-2 text-red-600" />
                  ) : (
                    <Presentation className="h-5 w-5 mr-2 text-blue-600" />
                  )}
                  {selectedFile.title}
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              File preview and details
            </DialogDescription>
          </DialogHeader>
          
          {selectedFile && (
            <div className="space-y-4">
              {/* File Details */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Type:</span>
                    <span className="ml-2">{selectedFile.fileType.toUpperCase()}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Platform:</span>
                    <span className="ml-2">{selectedFile.platform}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Pages/Slides:</span>
                    <span className="ml-2">{selectedFile.pageCount}</span>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Created:</span>
                    <span className="ml-2">{new Date(selectedFile.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                {selectedFile.description && (
                  <div className="mt-3">
                    <span className="font-medium text-gray-700">Description:</span>
                    <p className="mt-1 text-gray-600">{selectedFile.description}</p>
                  </div>
                )}

                {/* File Location */}
                <div className="mt-3">
                  <span className="font-medium text-gray-700">Location:</span>
                  <div className="mt-1 text-sm text-gray-600">
                    {selectedFile.batchTitle && (
                      <span>{selectedFile.batchTitle}</span>
                    )}
                    {selectedFile.courseTitle && (
                      <span> → {selectedFile.courseTitle}</span>
                    )}
                    {selectedFile.subjectTitle && (
                      <span> → {selectedFile.subjectTitle}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* File Preview */}
              {(selectedFile.embedUrl || selectedFile.fileUrl) && (
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-gray-100 px-4 py-2 border-b">
                    <span className="font-medium text-gray-700">File Preview</span>
                  </div>
                  <div className="aspect-video">
                    <iframe
                      src={selectedFile.embedUrl || selectedFile.fileUrl}
                      className="w-full h-full"
                      title={selectedFile.title}
                      frameBorder="0"
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => {
                    if (selectedFile.fileUrl) {
                      window.open(selectedFile.fileUrl, '_blank');
                    }
                  }}
                  disabled={!selectedFile.fileUrl}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Open Original
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    handleDeleteFile(selectedFile);
                    setSelectedFile(null);
                  }}
                  disabled={deleteFileMutation.isPending}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete File
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}