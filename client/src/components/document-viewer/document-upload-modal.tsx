import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Upload, 
  Link as LinkIcon, 
  FileText, 
  Presentation,
  Cloud,
  FolderOpen,
  CheckCircle,
  AlertCircle,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { InsertDocument } from "@shared/schema";

interface DocumentUploadModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentType: 'pdf' | 'ppt';
}

export function DocumentUploadModal({ 
  open, 
  onOpenChange, 
  documentType 
}: DocumentUploadModalProps) {
  const [activeTab, setActiveTab] = useState("upload");
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    platform: "",
    embedUrl: "",
    fileUrl: ""
  });
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Create document mutation
  const createDocumentMutation = useMutation({
    mutationFn: async (documentData: InsertDocument) => {
      return await apiRequest('/api/admin/documents', {
        method: 'POST',
        body: JSON.stringify(documentData),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/documents'] });
      toast({
        title: "Document uploaded successfully!",
        description: `Your ${documentType.toUpperCase()} document has been added to the library.`,
      });
      onOpenChange(false);
      resetForm();
    },
    onError: (error) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload document. Please try again.",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      platform: "",
      embedUrl: "",
      fileUrl: ""
    });
    setUploadProgress(0);
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a title for your document.",
        variant: "destructive",
      });
      return;
    }

    if (activeTab === "embed" && !formData.embedUrl.trim()) {
      toast({
        title: "URL required", 
        description: "Please enter a valid document URL.",
        variant: "destructive",
      });
      return;
    }

    const documentData: InsertDocument = {
      title: formData.title.trim(),
      description: formData.description.trim() || null,
      type: documentType,
      platform: activeTab === "embed" ? formData.platform : "upload",
      embedUrl: activeTab === "embed" ? formData.embedUrl.trim() : null,
      fileUrl: activeTab === "upload" ? formData.fileUrl : null,
      pageCount: null,
      fileSize: null,
      thumbnailUrl: null,
    };

    createDocumentMutation.mutate(documentData);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const validFile = files.find(file => {
      if (documentType === 'pdf') return file.type === 'application/pdf';
      if (documentType === 'ppt') return file.type.includes('presentation') || file.name.endsWith('.ppt') || file.name.endsWith('.pptx');
      return false;
    });

    if (validFile) {
      simulateUpload(validFile);
    } else {
      toast({
        title: "Invalid file type",
        description: `Please upload a valid ${documentType.toUpperCase()} file.`,
        variant: "destructive",
      });
    }
  };

  const simulateUpload = (file: File) => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setFormData(prev => ({
            ...prev,
            title: file.name.replace(/\.[^/.]+$/, ""),
            fileUrl: URL.createObjectURL(file)
          }));
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const platformOptions = [
    { value: "google_drive", label: "Google Drive", icon: Cloud },
    { value: "onedrive", label: "OneDrive", icon: FolderOpen },
    { value: "dropbox", label: "Dropbox", icon: Cloud },
    { value: "other", label: "Other Platform", icon: LinkIcon }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            {documentType === 'pdf' ? (
              <FileText className="w-5 h-5 text-red-600" />
            ) : (
              <Presentation className="w-5 h-5 text-orange-600" />
            )}
            <span>Add {documentType.toUpperCase()} Document</span>
          </DialogTitle>
          <DialogDescription>
            Upload a file or embed from cloud storage platforms like Google Drive or OneDrive.
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload" className="flex items-center space-x-2">
              <Upload className="w-4 h-4" />
              <span>Upload File</span>
            </TabsTrigger>
            <TabsTrigger value="embed" className="flex items-center space-x-2">
              <LinkIcon className="w-4 h-4" />
              <span>Embed URL</span>
            </TabsTrigger>
          </TabsList>

          <div className="mt-6 space-y-4">
            {/* Common Fields */}
            <div className="space-y-2">
              <Label htmlFor="title">Document Title</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder={`Enter ${documentType.toUpperCase()} title...`}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Brief description of the document content..."
                className="w-full min-h-[80px]"
              />
            </div>

            <TabsContent value="upload" className="space-y-4 mt-0">
              {/* File Upload Area */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
                  ${isDragging 
                    ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/20' 
                    : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                  }
                `}
              >
                <motion.div
                  animate={{ scale: isDragging ? 1.05 : 1 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col items-center space-y-4"
                >
                  {uploadProgress > 0 && uploadProgress < 100 ? (
                    <>
                      <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
                      <div className="w-full max-w-xs">
                        <div className="flex justify-between text-sm mb-1">
                          <span>Uploading...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <motion.div
                            className="bg-blue-600 h-2 rounded-full"
                            animate={{ width: `${uploadProgress}%` }}
                            transition={{ duration: 0.2 }}
                          />
                        </div>
                      </div>
                    </>
                  ) : uploadProgress === 100 ? (
                    <>
                      <CheckCircle className="w-12 h-12 text-green-600" />
                      <div>
                        <p className="text-lg font-medium text-green-700 dark:text-green-400">
                          File uploaded successfully!
                        </p>
                        <p className="text-sm text-gray-500">
                          Ready to add to library
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      {documentType === 'pdf' ? (
                        <FileText className="w-12 h-12 text-red-600" />
                      ) : (
                        <Presentation className="w-12 h-12 text-orange-600" />
                      )}
                      <div>
                        <p className="text-lg font-medium">
                          Drop your {documentType.toUpperCase()} file here
                        </p>
                        <p className="text-sm text-gray-500">
                          or click to browse files
                        </p>
                      </div>
                      <Button variant="outline" size="sm">
                        <Upload className="w-4 h-4 mr-2" />
                        Choose File
                      </Button>
                    </>
                  )}
                </motion.div>
              </div>
            </TabsContent>

            <TabsContent value="embed" className="space-y-4 mt-0">
              {/* Platform Selection */}
              <div className="space-y-2">
                <Label>Cloud Platform</Label>
                <Select 
                  value={formData.platform} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, platform: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select platform..." />
                  </SelectTrigger>
                  <SelectContent>
                    {platformOptions.map((option) => {
                      const IconComponent = option.icon;
                      return (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center space-x-2">
                            <IconComponent className="w-4 h-4" />
                            <span>{option.label}</span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>

              {/* URL Input */}
              <div className="space-y-2">
                <Label htmlFor="embedUrl">Document URL</Label>
                <Input
                  id="embedUrl"
                  value={formData.embedUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, embedUrl: e.target.value }))}
                  placeholder="https://drive.google.com/file/d/..."
                  className="w-full"
                />
                <p className="text-xs text-gray-500">
                  Make sure the document is publicly accessible or has proper sharing permissions.
                </p>
              </div>

              {/* Platform-specific Instructions */}
              <AnimatePresence>
                {formData.platform && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4"
                  >
                    <div className="flex items-start space-x-2">
                      <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                      <div className="text-sm">
                        <p className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                          {platformOptions.find(p => p.value === formData.platform)?.label} Instructions:
                        </p>
                        {formData.platform === 'google_drive' && (
                          <ul className="text-blue-800 dark:text-blue-200 space-y-1">
                            <li>• Open your document in Google Drive</li>
                            <li>• Click "Share" and set to "Anyone with the link"</li>
                            <li>• Copy the sharing link and paste it above</li>
                          </ul>
                        )}
                        {formData.platform === 'onedrive' && (
                          <ul className="text-blue-800 dark:text-blue-200 space-y-1">
                            <li>• Open your document in OneDrive</li>
                            <li>• Click "Share" and create a public link</li>
                            <li>• Copy the link and paste it above</li>
                          </ul>
                        )}
                        {(formData.platform === 'dropbox' || formData.platform === 'other') && (
                          <p className="text-blue-800 dark:text-blue-200">
                            Ensure the document URL is publicly accessible and can be embedded in an iframe.
                          </p>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </TabsContent>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-2 mt-6 pt-4 border-t">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={createDocumentMutation.isPending}
              className="min-w-[120px]"
            >
              {createDocumentMutation.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Add Document
                </>
              )}
            </Button>
          </div>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}