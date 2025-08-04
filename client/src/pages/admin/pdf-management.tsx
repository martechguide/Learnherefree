import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Folder, Plus, Edit, Trash2, ArrowLeft, FileText, Eye, FolderOpen, Upload } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { EnhancedFileForm } from "@/components/enhanced-file-form";

interface PdfBatch {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PdfCourse {
  id: string;
  batchId: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PdfSubject {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PdfFile {
  id: string;
  title: string;
  description: string | null;
  subjectId: string | null;
  courseId: string | null;
  batchId: string;
  fileUrl: string;
  embedUrl: string;
  platform: string;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

type ViewLevel = "batches" | "courses" | "subjects" | "files";

export default function PDFManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Navigation states
  const [currentView, setCurrentView] = useState<ViewLevel>("batches");
  const [selectedBatch, setSelectedBatch] = useState<PdfBatch | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<PdfCourse | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<PdfSubject | null>(null);

  // Dialog states
  const [showBatchDialog, setShowBatchDialog] = useState(false);
  const [showCourseDialog, setShowCourseDialog] = useState(false);
  const [showSubjectDialog, setShowSubjectDialog] = useState(false);
  const [showFileDialog, setShowFileDialog] = useState(false);
  const [showAddToCategoryDialog, setShowAddToCategoryDialog] = useState<string | null>(null);
  const [showAddToModuleDialog, setShowAddToModuleDialog] = useState<string | null>(null);
  const [showAddToSectionDialog, setShowAddToSectionDialog] = useState<string | null>(null);
  const [showAddToCategoriesDialog, setShowAddToCategoriesDialog] = useState(false);
  const [showAddToModulesDialog, setShowAddToModulesDialog] = useState(false);
  const [showAddToSectionsDialog, setShowAddToSectionsDialog] = useState(false);
  const [showVisualEditorDialog, setShowVisualEditorDialog] = useState<string | null>(null);
  const [visualEditorContext, setVisualEditorContext] = useState<{type: string, item: any} | null>(null);

  // Edit states
  const [editingBatch, setEditingBatch] = useState<PdfBatch | null>(null);
  const [editingCourse, setEditingCourse] = useState<PdfCourse | null>(null);
  const [editingSubject, setEditingSubject] = useState<PdfSubject | null>(null);
  const [editingFile, setEditingFile] = useState<PdfFile | null>(null);

  // Queries
  const { data: batches } = useQuery({
    queryKey: ["/api/pdf/batches"],
    enabled: currentView === "batches"
  });

  const { data: courses } = useQuery({
    queryKey: ["/api/pdf/batches", selectedBatch?.id, "courses"],
    enabled: currentView === "courses" && !!selectedBatch
  });

  const { data: subjects } = useQuery({
    queryKey: ["/api/pdf/courses", selectedCourse?.id, "subjects"],
    enabled: currentView === "subjects" && !!selectedCourse
  });

  const { data: files } = useQuery({
    queryKey: ["/api/pdf/subjects", selectedSubject?.id, "files"],
    enabled: currentView === "files" && !!selectedSubject
  });

  // Navigation handlers
  const navigateToCourses = (batch: PdfBatch) => {
    setSelectedBatch(batch);
    setCurrentView("courses");
  };

  const navigateToSubjects = (course: PdfCourse) => {
    setSelectedCourse(course);
    setCurrentView("subjects");
  };

  const navigateToFiles = (subject: PdfSubject) => {
    setSelectedSubject(subject);
    setCurrentView("files");
  };

  const goBack = () => {
    switch (currentView) {
      case "courses":
        setCurrentView("batches");
        setSelectedBatch(null);
        break;
      case "subjects":
        setCurrentView("courses");
        setSelectedCourse(null);
        break;
      case "files":
        setCurrentView("subjects");
        setSelectedSubject(null);
        break;
    }
  };

  // Delete handlers
  const deleteBatch = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf/batches/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
      toast({ title: "Success", description: "PDF Category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PDF category", variant: "destructive" });
    }
  });

  const deleteCourse = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf/courses/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", selectedBatch?.id, "courses"] });
      toast({ title: "Success", description: "PDF Module deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PDF module", variant: "destructive" });
    }
  });

  const deleteSubject = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf/subjects/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", selectedCourse?.id, "subjects"] });
      toast({ title: "Success", description: "PDF Section deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PDF section", variant: "destructive" });
    }
  });

  const deleteFile = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf/files/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/subjects", selectedSubject?.id, "files"] });
      toast({ title: "Success", description: "PDF File deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PDF file", variant: "destructive" });
    }
  });

  // Render functions
  const renderBreadcrumb = () => (
    <div className="flex items-center gap-2 mb-6 text-sm text-gray-600">
      <span className="font-medium">PDF Management</span>
      {selectedBatch && (
        <>
          <span>/</span>
          <span>{selectedBatch.title}</span>
        </>
      )}
      {selectedCourse && (
        <>
          <span>/</span>
          <span>{selectedCourse.title}</span>
        </>
      )}
      {selectedSubject && (
        <>
          <span>/</span>
          <span>{selectedSubject.title}</span>
        </>
      )}
    </div>
  );

  const renderBatchesView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center">
          <Folder className="h-6 w-6 mr-3 text-amber-600" />
          PDF Categories - Main Folders
        </h2>
        <div className="flex space-x-2">
          <Dialog open={showBatchDialog} onOpenChange={setShowBatchDialog}>
            <DialogTrigger asChild>
              <Button className="bg-amber-600 hover:bg-amber-700">
                <Plus className="h-4 w-4 mr-2" />
                Create New Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create PDF Category</DialogTitle>
                <DialogDescription>Create a new main category folder for organizing PDF content</DialogDescription>
              </DialogHeader>
              <BatchForm onClose={() => setShowBatchDialog(false)} />
            </DialogContent>
          </Dialog>
          
          <Dialog open={showAddToCategoriesDialog} onOpenChange={setShowAddToCategoriesDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
                <Plus className="h-4 w-4 mr-2" />
                Add PDF File
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add PDF File to Categories</DialogTitle>
                <DialogDescription>Add a PDF file directly to the main categories level</DialogDescription>
              </DialogHeader>
              <EnhancedFileForm 
                batchId=""
                subjectId="categories-direct"
                fileType="pdf" 
                onClose={() => {
                  setShowAddToCategoriesDialog(false);
                  queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {batches && Array.isArray(batches) && batches.map((batch: PdfBatch) => (
          <Card key={batch.id} className="hover:shadow-lg transition-shadow cursor-pointer border-amber-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <FolderOpen className="h-8 w-8 text-amber-600 mr-3" />
                  <div>
                    <h3 className="font-semibold text-lg">{batch.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{batch.description}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={(e) => {
                    e.stopPropagation();
                    setEditingBatch(batch);
                  }}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={(e) => {
                    e.stopPropagation();
                    deleteBatch.mutate(batch.id);
                  }}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Button 
                  onClick={() => navigateToCourses(batch)}
                  className="w-full bg-amber-100 hover:bg-amber-200 text-amber-800"
                  variant="ghost"
                >
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Open Category Folder
                </Button>
                
                <Dialog open={showAddToCategoryDialog === batch.id} onOpenChange={(open) => setShowAddToCategoryDialog(open ? batch.id : null)}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Upload className="h-4 w-4 mr-2" />
                      Add PDF to Category
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add PDF to Category</DialogTitle>
                      <DialogDescription>Add PDF directly to {batch.title} category</DialogDescription>
                    </DialogHeader>
                    <EnhancedFileForm 
                      batchId={batch.id}
                      subjectId="batch-direct"
                      fileType="pdf" 
                      onClose={() => {
                        setShowAddToCategoryDialog(null);
                        queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
                      }}
                    />
                  </DialogContent>
                </Dialog>
                
                <Button 
                  variant="outline" 
                  className="w-full bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                  onClick={() => {
                    setVisualEditorContext({ type: 'batch', item: batch });
                    setShowVisualEditorDialog(batch.id);
                  }}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Visual Editor
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderCoursesView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={goBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Categories
          </Button>
          <h2 className="text-2xl font-bold flex items-center">
            <Folder className="h-6 w-6 mr-3 text-blue-600" />
            PDF Modules in "{selectedBatch?.title}"
          </h2>
        </div>
        <div className="flex space-x-2">
          <Dialog open={showCourseDialog} onOpenChange={setShowCourseDialog}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Create New Module
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create PDF Module</DialogTitle>
                <DialogDescription>Create a new module folder within {selectedBatch?.title}</DialogDescription>
              </DialogHeader>
              <CourseForm batchId={selectedBatch!.id} onClose={() => setShowCourseDialog(false)} />
            </DialogContent>
          </Dialog>
          
          <Dialog open={showAddToModulesDialog} onOpenChange={setShowAddToModulesDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
                <Plus className="h-4 w-4 mr-2" />
                Add PDF File
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add PDF File to Modules</DialogTitle>
                <DialogDescription>Add a PDF file directly to the modules level in {selectedBatch?.title}</DialogDescription>
              </DialogHeader>
              <EnhancedFileForm 
                batchId={selectedBatch!.id}
                subjectId="modules-direct"
                fileType="pdf" 
                onClose={() => {
                  setShowAddToModulesDialog(false);
                  queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", selectedBatch?.id, "courses"] });
                  queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {courses && Array.isArray(courses) && courses.map((course: PdfCourse) => (
          <Card key={course.id} className="hover:shadow-lg transition-shadow cursor-pointer border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <FolderOpen className="h-8 w-8 text-blue-600 mr-3" />
                  <div>
                    <h3 className="font-semibold text-lg">{course.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{course.description}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={(e) => {
                    e.stopPropagation();
                    setEditingCourse(course);
                  }}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={(e) => {
                    e.stopPropagation();
                    deleteCourse.mutate(course.id);
                  }}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Button 
                  onClick={() => navigateToSubjects(course)}
                  className="w-full bg-blue-100 hover:bg-blue-200 text-blue-800"
                  variant="ghost"
                >
                  <FolderOpen className="h-4 w-4 mr-2" />
                  Open Module Folder
                </Button>
                
                <Dialog open={showAddToModuleDialog === course.id} onOpenChange={(open) => setShowAddToModuleDialog(open ? course.id : null)}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Upload className="h-4 w-4 mr-2" />
                      Add PDF to Module
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add PDF to Module</DialogTitle>
                      <DialogDescription>Add PDF directly to {course.title} module</DialogDescription>
                    </DialogHeader>
                    <EnhancedFileForm 
                      batchId={selectedBatch!.id}
                      courseId={course.id}
                      subjectId="course-direct"
                      fileType="pdf" 
                      onClose={() => {
                        setShowAddToModuleDialog(null);
                        queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", selectedBatch?.id, "courses"] });
                        queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
                      }}
                    />
                  </DialogContent>
                </Dialog>
                
                <Button 
                  variant="outline" 
                  className="w-full bg-purple-50 hover:bg-purple-100 text-purple-700 border-purple-200"
                  onClick={() => {
                    setVisualEditorContext({ type: 'course', item: course });
                    setShowVisualEditorDialog(course.id);
                  }}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Visual Editor
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderSubjectsView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={goBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Modules
          </Button>
          <h2 className="text-2xl font-bold flex items-center">
            <Folder className="h-6 w-6 mr-3 text-purple-600" />
            PDF Sections in "{selectedCourse?.title}"
          </h2>
        </div>
        <div className="flex space-x-2">
          <Dialog open={showSubjectDialog} onOpenChange={setShowSubjectDialog}>
            <DialogTrigger asChild>
              <Button className="bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 mr-2" />
                Create New Section
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create PDF Section</DialogTitle>
                <DialogDescription>Create a new section folder within {selectedCourse?.title}</DialogDescription>
              </DialogHeader>
              <SubjectForm courseId={selectedCourse!.id} onClose={() => setShowSubjectDialog(false)} />
            </DialogContent>
          </Dialog>
          
          <Dialog open={showAddToSectionsDialog} onOpenChange={setShowAddToSectionsDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200">
                <Plus className="h-4 w-4 mr-2" />
                Add PDF File
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add PDF File to Sections</DialogTitle>
                <DialogDescription>Add a PDF file directly to the sections level in {selectedCourse?.title}</DialogDescription>
              </DialogHeader>
              <EnhancedFileForm 
                batchId={selectedBatch!.id}
                courseId={selectedCourse!.id}
                subjectId="sections-direct"
                fileType="pdf" 
                onClose={() => {
                  setShowAddToSectionsDialog(false);
                  queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", selectedCourse?.id, "subjects"] });
                  queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
                }}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects && Array.isArray(subjects) && subjects.map((subject: PdfSubject) => (
          <Card key={subject.id} className="hover:shadow-lg transition-shadow cursor-pointer border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <FolderOpen className="h-8 w-8 text-purple-600 mr-3" />
                  <div>
                    <h3 className="font-semibold text-lg">{subject.title}</h3>
                    <p className="text-sm text-gray-600 mt-1">{subject.description}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={(e) => {
                    e.stopPropagation();
                    setEditingSubject(subject);
                  }}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={(e) => {
                    e.stopPropagation();
                    deleteSubject.mutate(subject.id);
                  }}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="space-y-2">
                <Button 
                  onClick={() => navigateToFiles(subject)}
                  className="w-full bg-purple-100 hover:bg-purple-200 text-purple-800"
                  variant="ghost"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  View PDF Files
                </Button>
                
                <Dialog open={showAddToSectionDialog === subject.id} onOpenChange={(open) => setShowAddToSectionDialog(open ? subject.id : null)}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <Upload className="h-4 w-4 mr-2" />
                      Add PDF to Section
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add PDF to Section</DialogTitle>
                      <DialogDescription>Add PDF to {subject.title} section</DialogDescription>
                    </DialogHeader>
                    <EnhancedFileForm 
                      batchId={selectedBatch!.id}
                      courseId={selectedCourse!.id}
                      subjectId={subject.id}
                      fileType="pdf" 
                      onClose={() => {
                        setShowAddToSectionDialog(null);
                        queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", selectedCourse?.id, "subjects"] });
                        queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
                      }}
                    />
                  </DialogContent>
                </Dialog>
                
                <Button 
                  variant="outline" 
                  className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200"
                  onClick={() => {
                    setVisualEditorContext({ type: 'subject', item: subject });
                    setShowVisualEditorDialog(subject.id);
                  }}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Visual Editor
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  const renderFilesView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={goBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Sections
          </Button>
          <h2 className="text-2xl font-bold flex items-center">
            <FileText className="h-6 w-6 mr-3 text-green-600" />
            PDF Files in "{selectedSubject?.title}"
          </h2>
        </div>
        <Dialog open={showFileDialog} onOpenChange={setShowFileDialog}>
          <DialogTrigger asChild>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Add PDF File
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add PDF File</DialogTitle>
              <DialogDescription>Add a new PDF file to {selectedSubject?.title}</DialogDescription>
            </DialogHeader>
            <EnhancedFileForm 
              batchId={selectedBatch!.id}
              courseId={selectedCourse!.id}
              subjectId={selectedSubject!.id}
              fileType="pdf" 
              onClose={() => {
                setShowFileDialog(false);
                queryClient.invalidateQueries({ queryKey: ["/api/pdf/subjects", selectedSubject?.id, "files"] });
                queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
              }}
            />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {files && Array.isArray(files) && files.map((file: PdfFile) => (
          <Card key={file.id} className="hover:shadow-lg transition-shadow border-green-200">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center">
                  <FileText className="h-6 w-6 text-green-600 mr-3" />
                  <div>
                    <h3 className="font-medium">{file.title}</h3>
                    <p className="text-xs text-gray-500 mt-1">{file.description}</p>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="sm" variant="ghost" onClick={() => {
                    toast({ title: "Coming Soon", description: "PDF viewer will be available soon" });
                  }}>
                    <Eye className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditingFile(file)}>
                    <Edit className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600" onClick={() => {
                    deleteFile.mutate(file.id);
                  }}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  <Badge variant="secondary" className="text-xs">
                    {file.platform}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {file.pageCount} pages
                  </Badge>
                </div>
                <Button 
                  size="sm" 
                  variant="outline" 
                  className="bg-orange-50 hover:bg-orange-100 text-orange-700 border-orange-200"
                  onClick={() => {
                    setVisualEditorContext({ type: 'file', item: file });
                    setShowVisualEditorDialog(file.id);
                  }}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Editor
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      {renderBreadcrumb()}
      
      {currentView === "batches" && renderBatchesView()}
      {currentView === "courses" && renderCoursesView()}
      {currentView === "subjects" && renderSubjectsView()}
      {currentView === "files" && renderFilesView()}

      {/* Edit Dialogs */}
      <Dialog open={!!editingBatch} onOpenChange={() => setEditingBatch(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit PDF Category</DialogTitle>
          </DialogHeader>
          {editingBatch && (
            <EditBatchForm batch={editingBatch} onClose={() => setEditingBatch(null)} />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingCourse} onOpenChange={() => setEditingCourse(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit PDF Module</DialogTitle>
          </DialogHeader>
          {editingCourse && (
            <EditCourseForm course={editingCourse} onClose={() => setEditingCourse(null)} />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingSubject} onOpenChange={() => setEditingSubject(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit PDF Section</DialogTitle>
          </DialogHeader>
          {editingSubject && (
            <EditSubjectForm subject={editingSubject} onClose={() => setEditingSubject(null)} />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!editingFile} onOpenChange={() => setEditingFile(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit PDF File</DialogTitle>
          </DialogHeader>
          {editingFile && (
            <EditFileForm file={editingFile} onClose={() => setEditingFile(null)} />
          )}
        </DialogContent>
      </Dialog>

      {/* Visual Editor Dialog */}
      <Dialog open={!!showVisualEditorDialog} onOpenChange={() => {
        setShowVisualEditorDialog(null);
        setVisualEditorContext(null);
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Visual Editor - {visualEditorContext?.item?.title || 'PDF Management'}
            </DialogTitle>
            <DialogDescription>
              {visualEditorContext?.type === 'batch' && `Add or manage PDF files for category: ${visualEditorContext.item.title}`}
              {visualEditorContext?.type === 'course' && `Add or manage PDF files for module: ${visualEditorContext.item.title}`}
              {visualEditorContext?.type === 'subject' && `Add or manage PDF files for section: ${visualEditorContext.item.title}`}
              {visualEditorContext?.type === 'file' && `Edit PDF file: ${visualEditorContext.item.title}`}
            </DialogDescription>
          </DialogHeader>
          
          {visualEditorContext && (
            <div className="space-y-6">
              {/* Add New PDF Section */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h3 className="font-semibold mb-3 text-lg">Add New PDF File</h3>
                <EnhancedFileForm 
                  batchId={
                    visualEditorContext.type === 'batch' ? visualEditorContext.item.id :
                    visualEditorContext.type === 'course' ? selectedBatch?.id :
                    visualEditorContext.type === 'subject' ? selectedBatch?.id :
                    visualEditorContext.type === 'file' ? visualEditorContext.item.batchId : ''
                  }
                  courseId={
                    visualEditorContext.type === 'course' ? visualEditorContext.item.id :
                    visualEditorContext.type === 'subject' ? selectedCourse?.id :
                    visualEditorContext.type === 'file' ? visualEditorContext.item.courseId : undefined
                  }
                  subjectId={
                    visualEditorContext.type === 'batch' ? 'batch-direct' :
                    visualEditorContext.type === 'course' ? 'course-direct' :
                    visualEditorContext.type === 'subject' ? visualEditorContext.item.id :
                    visualEditorContext.type === 'file' ? visualEditorContext.item.subjectId : 'direct'
                  }
                  fileType="pdf" 
                  editingFile={visualEditorContext.type === 'file' ? visualEditorContext.item : undefined}
                  onClose={() => {
                    setShowVisualEditorDialog(null);
                    setVisualEditorContext(null);
                    queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
                    if (selectedBatch) {
                      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", selectedBatch.id, "courses"] });
                    }
                    if (selectedCourse) {
                      queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", selectedCourse.id, "subjects"] });
                    }
                    if (selectedSubject) {
                      queryClient.invalidateQueries({ queryKey: ["/api/pdf/subjects", selectedSubject.id, "files"] });
                    }
                  }}
                />
              </div>

              {/* Context Information */}
              <div className="border rounded-lg p-4 bg-blue-50">
                <h3 className="font-semibold mb-2">Context Information</h3>
                <div className="text-sm text-gray-700">
                  <p><strong>Type:</strong> {visualEditorContext.type.charAt(0).toUpperCase() + visualEditorContext.type.slice(1)}</p>
                  <p><strong>Name:</strong> {visualEditorContext.item.title}</p>
                  {visualEditorContext.item.description && (
                    <p><strong>Description:</strong> {visualEditorContext.item.description}</p>
                  )}
                  {visualEditorContext.type === 'file' && (
                    <>
                      <p><strong>Platform:</strong> {visualEditorContext.item.platform}</p>
                      <p><strong>Pages:</strong> {visualEditorContext.item.pageCount}</p>
                      {visualEditorContext.item.fileUrl && (
                        <p><strong>File URL:</strong> <a href={visualEditorContext.item.fileUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">View File</a></p>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Form Components
function BatchForm({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("POST", "/api/pdf/batches", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
      toast({ title: "Success", description: "PDF Category created successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create PDF category", variant: "destructive" });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Category Name</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Engineering Mathematics"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this category"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Creating..." : "Create Category"}
        </Button>
      </div>
    </form>
  );
}

function CourseForm({ batchId, onClose }: { batchId: string; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: { batchId: string; title: string; description: string }) => {
      return await apiRequest("POST", "/api/pdf/courses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", batchId, "courses"] });
      toast({ title: "Success", description: "PDF Module created successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create PDF module", variant: "destructive" });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ batchId, title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Module Name</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Calculus Fundamentals"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this module"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Creating..." : "Create Module"}
        </Button>
      </div>
    </form>
  );
}

function SubjectForm({ courseId, onClose }: { courseId: string; onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: { courseId: string; title: string; description: string }) => {
      return await apiRequest("POST", "/api/pdf/subjects", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", courseId, "subjects"] });
      toast({ title: "Success", description: "PDF Section created successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create PDF section", variant: "destructive" });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ courseId, title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Section Name</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Differential Equations"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this section"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Creating..." : "Create Section"}
        </Button>
      </div>
    </form>
  );
}

// Edit Forms
function EditBatchForm({ batch, onClose }: { batch: PdfBatch; onClose: () => void }) {
  const [title, setTitle] = useState(batch.title);
  const [description, setDescription] = useState(batch.description || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("PATCH", `/api/pdf/batches/${batch.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches"] });
      toast({ title: "Success", description: "PDF Category updated successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update PDF category", variant: "destructive" });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Category Name</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Updating..." : "Update Category"}
        </Button>
      </div>
    </form>
  );
}

function EditCourseForm({ course, onClose }: { course: PdfCourse; onClose: () => void }) {
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("PATCH", `/api/pdf/courses/${course.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/batches", course.batchId, "courses"] });
      toast({ title: "Success", description: "PDF Module updated successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update PDF module", variant: "destructive" });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Module Name</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Updating..." : "Update Module"}
        </Button>
      </div>
    </form>
  );
}

function EditSubjectForm({ subject, onClose }: { subject: PdfSubject; onClose: () => void }) {
  const [title, setTitle] = useState(subject.title);
  const [description, setDescription] = useState(subject.description || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("PATCH", `/api/pdf/subjects/${subject.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/courses", subject.courseId, "subjects"] });
      toast({ title: "Success", description: "PDF Section updated successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update PDF section", variant: "destructive" });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Section Name</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Updating..." : "Update Section"}
        </Button>
      </div>
    </form>
  );
}

function EditFileForm({ file, onClose }: { file: PdfFile; onClose: () => void }) {
  const [title, setTitle] = useState(file.title);
  const [description, setDescription] = useState(file.description || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("PATCH", `/api/pdf/files/${file.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf/subjects", file.subjectId, "files"] });
      toast({ title: "Success", description: "PDF File updated successfully" });
      onClose();
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update PDF file", variant: "destructive" });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">File Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Updating..." : "Update File"}
        </Button>
      </div>
    </form>
  );
}