import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Search, FileText, Presentation, Eye, Trash2, Folder, Calendar, Filter, FolderTree, ChevronRight } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface FileWithStructure {
  id: string;
  title: string;
  description: string | null;
  platform: string;
  embedUrl: string;
  fileUrl: string;
  pageCount?: number;
  slideCount?: number;
  createdAt: string;
  batchTitle: string | null;
  courseTitle: string | null;
  subjectTitle: string | null;
  batchId?: string;
  courseId?: string;
  subjectId?: string;
}

export default function FileManagement() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFile, setSelectedFile] = useState<FileWithStructure | null>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedFolder, setSelectedFolder] = useState<string>("all");

  // Fetch all PDF files with structure
  const { data: pdfFiles = [], isLoading: pdfLoading } = useQuery<FileWithStructure[]>({
    queryKey: ["/api/admin/pdf/all-files"],
  });

  // Fetch all PPT files with structure
  const { data: pptFiles = [], isLoading: pptLoading } = useQuery<FileWithStructure[]>({
    queryKey: ["/api/admin/ppt/all-files"],
  });

  // Combine all files
  const allFiles = [
    ...pdfFiles.map(file => ({ ...file, type: "pdf" as const })),
    ...pptFiles.map(file => ({ ...file, type: "ppt" as const }))
  ];

  // Get unique categories and folders for filters
  const categories = Array.from(new Set(allFiles.map(file => file.batchTitle).filter(Boolean)));
  const folders = Array.from(new Set(allFiles.map(file => file.courseTitle).filter(Boolean)));

  // Filter files based on search term, tab, category and folder
  const filteredFiles = allFiles.filter(file => {
    const matchesSearch = 
      file.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.batchTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.courseTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      file.subjectTitle?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesTab = 
      activeTab === "all" || 
      (activeTab === "pdf" && file.type === "pdf") ||
      (activeTab === "ppt" && file.type === "ppt");
    
    const matchesCategory = 
      selectedCategory === "all" || 
      file.batchTitle === selectedCategory;
    
    const matchesFolder = 
      selectedFolder === "all" || 
      file.courseTitle === selectedFolder;
    
    return matchesSearch && matchesTab && matchesCategory && matchesFolder;
  });

  // Group files by folder structure for organized display
  const groupedFiles = filteredFiles.reduce((acc, file) => {
    const categoryKey = file.batchTitle || "अज्ञात श्रेणी";
    const folderKey = file.courseTitle || "अज्ञात फ़ोल्डर";
    const sectionKey = file.subjectTitle || "मुख्य फ़ोल्डर";
    
    if (!acc[categoryKey]) acc[categoryKey] = {};
    if (!acc[categoryKey][folderKey]) acc[categoryKey][folderKey] = {};
    if (!acc[categoryKey][folderKey][sectionKey]) acc[categoryKey][folderKey][sectionKey] = [];
    
    acc[categoryKey][folderKey][sectionKey].push(file);
    return acc;
  }, {} as Record<string, Record<string, Record<string, (FileWithStructure & { type: "pdf" | "ppt" })[]>>>);

  // Delete mutations
  const deletePdfFile = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf/files/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pdf/all-files"] });
      toast({ title: "सफलता", description: "PDF फ़ाइल सफलतापूर्वक हटा दी गई" });
    },
    onError: () => {
      toast({ title: "त्रुटि", description: "PDF फ़ाइल हटाने में असफल", variant: "destructive" });
    }
  });

  const deletePptFile = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/ppt/files/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ppt/all-files"] });
      toast({ title: "सफलता", description: "PPT फ़ाइल सफलतापूर्वक हटा दी गई" });
    },
    onError: () => {
      toast({ title: "त्रुटि", description: "PPT फ़ाइल हटाने में असफल", variant: "destructive" });
    }
  });

  const handleDeleteFile = (file: FileWithStructure & { type: "pdf" | "ppt" }) => {
    if (file.type === "pdf") {
      deletePdfFile.mutate(file.id);
    } else {
      deletePptFile.mutate(file.id);
    }
  };

  const getFileLocation = (file: FileWithStructure) => {
    const parts = [];
    if (file.batchTitle) parts.push(file.batchTitle);
    if (file.courseTitle) parts.push(file.courseTitle);
    if (file.subjectTitle) parts.push(file.subjectTitle);
    return parts.join(" / ") || "अज्ञात स्थान";
  };

  if (pdfLoading || pptLoading) {
    return (
      <div className="p-6">
        <div className="text-center">लोड हो रहा है...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">फ़ाइल प्रबंधन केंद्र</h1>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span>कुल PDF: {pdfFiles.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <Presentation className="h-4 w-4" />
            <span>कुल PPT: {pptFiles.length}</span>
          </div>
          <div className="flex items-center gap-2">
            <Folder className="h-4 w-4" />
            <span>कुल फ़ाइलें: {allFiles.length}</span>
          </div>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="फ़ाइल, फ़ोल्डर या विवरण खोजें..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
            <TabsList>
              <TabsTrigger value="all">सभी फ़ाइलें</TabsTrigger>
              <TabsTrigger value="pdf">PDF फ़ाइलें</TabsTrigger>
              <TabsTrigger value="ppt">PPT फ़ाइलें</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Category and Folder Filters */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">फ़िल्टर:</span>
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="श्रेणी चुनें" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">सभी श्रेणियां</SelectItem>
              {categories.map(category => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedFolder} onValueChange={setSelectedFolder}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="फ़ोल्डर चुनें" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">सभी फ़ोल्डर</SelectItem>
              {folders.map(folder => (
                <SelectItem key={folder} value={folder}>{folder}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          {(selectedCategory !== "all" || selectedFolder !== "all") && (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => {
                setSelectedCategory("all");
                setSelectedFolder("all");
              }}
            >
              फ़िल्टर साफ़ करें
            </Button>
          )}
        </div>
      </div>

      {/* Organized File Display */}
      <div className="space-y-6">
        {Object.entries(groupedFiles).map(([categoryName, categoryFolders]) => (
          <div key={categoryName} className="border rounded-lg p-4 bg-gray-50">
            <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <FolderTree className="h-5 w-5 text-blue-600" />
              {categoryName}
              <Badge variant="secondary" className="ml-2">
                {Object.values(categoryFolders).reduce((acc, folderSections) => 
                  acc + Object.values(folderSections).reduce((secAcc, files) => secAcc + files.length, 0), 0
                )} फ़ाइलें
              </Badge>
            </h2>
            
            <div className="space-y-4">
              {Object.entries(categoryFolders).map(([folderName, folderSections]) => (
                <div key={folderName} className="bg-white rounded-lg p-4 border">
                  <h3 className="text-md font-medium text-gray-700 mb-3 flex items-center gap-2">
                    <Folder className="h-4 w-4 text-orange-600" />
                    {folderName}
                    <ChevronRight className="h-3 w-3 text-gray-400" />
                    <Badge variant="outline" className="ml-1">
                      {Object.values(folderSections).reduce((acc, files) => acc + files.length, 0)} फ़ाइलें
                    </Badge>
                  </h3>
                  
                  <div className="space-y-3">
                    {Object.entries(folderSections).map(([sectionName, files]) => (
                      <div key={sectionName} className="border-l-2 border-gray-200 pl-4">
                        <h4 className="text-sm font-medium text-gray-600 mb-2 flex items-center gap-2">
                          <Folder className="h-3 w-3 text-purple-600" />
                          {sectionName}
                          <Badge variant="outline" size="sm">
                            {files.length}
                          </Badge>
                        </h4>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {files.map((file) => (
                            <Card key={file.id} className="hover:shadow-md transition-shadow border-gray-200">
                              <CardContent className="p-3">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-center gap-2 flex-1 min-w-0">
                                    {file.type === "pdf" ? (
                                      <FileText className="h-4 w-4 text-red-600 flex-shrink-0" />
                                    ) : (
                                      <Presentation className="h-4 w-4 text-orange-600 flex-shrink-0" />
                                    )}
                                    <div className="min-w-0 flex-1">
                                      <h5 className="font-medium text-sm leading-tight truncate">{file.title}</h5>
                                      {file.description && (
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{file.description}</p>
                                      )}
                                    </div>
                                  </div>
                                  <div className="flex gap-1 flex-shrink-0">
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => setSelectedFile(file)}
                                      className="h-6 w-6 p-0"
                                    >
                                      <Eye className="h-3 w-3" />
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="ghost"
                                      onClick={() => handleDeleteFile(file)}
                                      className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                    </Button>
                                  </div>
                                </div>
                                
                                <div className="flex items-center justify-between text-xs">
                                  <Badge variant="secondary" className="text-xs">
                                    {file.platform}
                                  </Badge>
                                  <div className="flex items-center gap-1 text-gray-500">
                                    <Calendar className="h-3 w-3" />
                                    <span>{new Date(file.createdAt).toLocaleDateString('hi-IN')}</span>
                                  </div>
                                </div>
                                
                                {(file.pageCount || file.slideCount) && (
                                  <div className="text-xs text-gray-500 mt-1">
                                    {file.type === "pdf" ? `${file.pageCount} पृष्ठ` : `${file.slideCount} स्लाइड`}
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {filteredFiles.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-500">कोई फ़ाइल नहीं मिली</div>
          <div className="text-sm text-gray-400 mt-1">अपने खोज शब्द बदलें या विभिन्न फ़िल्टर का प्रयास करें</div>
        </div>
      )}

      {/* File Preview Dialog */}
      <Dialog open={!!selectedFile} onOpenChange={() => setSelectedFile(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedFile?.type === "pdf" ? (
                <FileText className="h-5 w-5 text-red-600" />
              ) : (
                <Presentation className="h-5 w-5 text-orange-600" />
              )}
              फ़ाइल विवरण
            </DialogTitle>
          </DialogHeader>
          
          {selectedFile && (
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{selectedFile.title}</h3>
                {selectedFile.description && (
                  <p className="text-gray-600 mt-1">{selectedFile.description}</p>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">फ़ाइल स्थान</label>
                  <p className="text-sm text-gray-600">{getFileLocation(selectedFile)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">प्लेटफ़ॉर्म</label>
                  <p className="text-sm text-gray-600">{selectedFile.platform}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">बनाई गई</label>
                  <p className="text-sm text-gray-600">
                    {new Date(selectedFile.createdAt).toLocaleDateString('hi-IN')}
                  </p>
                </div>
                {(selectedFile.pageCount || selectedFile.slideCount) && (
                  <div>
                    <label className="text-sm font-medium text-gray-700">
                      {selectedFile.type === "pdf" ? "पृष्ठ संख्या" : "स्लाइड संख्या"}
                    </label>
                    <p className="text-sm text-gray-600">
                      {selectedFile.type === "pdf" ? selectedFile.pageCount : selectedFile.slideCount}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="flex gap-2">
                {selectedFile.embedUrl && (
                  <Button 
                    onClick={() => window.open(selectedFile.embedUrl, '_blank')}
                    className="flex-1"
                  >
                    <Eye className="h-4 w-4 mr-2" />
                    फ़ाइल देखें
                  </Button>
                )}
                <Button 
                  variant="destructive"
                  onClick={() => {
                    handleDeleteFile(selectedFile as any);
                    setSelectedFile(null);
                  }}
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  हटाएं
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}