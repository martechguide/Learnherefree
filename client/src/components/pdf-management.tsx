import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit2, Trash2, FolderOpen, ArrowLeft, FileText, Upload, Link } from "lucide-react";
import type { Batch, Course, Subject } from "@shared/schema";

interface PDFManagementProps {
  selectedBatch: Batch | null;
  selectedCourse: Course | null;
  selectedSubject: Subject | null;
  setSelectedBatch: (batch: Batch | null) => void;
  setSelectedCourse: (course: Course | null) => void;
  setSelectedSubject: (subject: Subject | null) => void;
}

export default function PDFManagement({ 
  selectedBatch, 
  selectedCourse, 
  selectedSubject,
  setSelectedBatch,
  setSelectedCourse,
  setSelectedSubject
}: PDFManagementProps) {
  const { toast } = useToast();
  const [isPdfDialogOpen, setIsPdfDialogOpen] = useState(false);
  const [editingPdf, setEditingPdf] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("embed");
  
  const [pdfForm, setPdfForm] = useState({
    title: "",
    description: "",
    fileUrl: "",
    embedUrl: "",
    platform: "googledrive",
    pageCount: 0,
    orderIndex: 0
  });

  // Queries
  const { data: batches = [], isLoading: batchesLoading } = useQuery<Batch[]>({
    queryKey: ["/api/batches"],
  });

  const { data: courses = [], isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/batches", selectedBatch?.id, "courses"],
    enabled: !!selectedBatch?.id,
  });

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery<Subject[]>({
    queryKey: ["/api/courses", selectedCourse?.id, "subjects"],
    enabled: !!selectedCourse?.id,
  });

  const { data: pdfs = [], isLoading: pdfsLoading } = useQuery<any[]>({
    queryKey: ["/api/subjects", selectedSubject?.id, "pdf-documents"],
    enabled: !!selectedSubject?.id,
  });

  // Mutations
  const createPdfMutation = useMutation({
    mutationFn: async (pdfData: any) => {
      await apiRequest("POST", "/api/pdf-documents", pdfData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "PDF document created successfully",
      });
      setIsPdfDialogOpen(false);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", selectedSubject?.id, "pdf-documents"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create PDF document",
        variant: "destructive",
      });
    },
  });

  const updatePdfMutation = useMutation({
    mutationFn: async ({ id, ...pdfData }: any) => {
      await apiRequest("PUT", `/api/pdf-documents/${id}`, pdfData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "PDF document updated successfully",
      });
      setIsPdfDialogOpen(false);
      setEditingPdf(null);
      resetForm();
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", selectedSubject?.id, "pdf-documents"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update PDF document",
        variant: "destructive",
      });
    },
  });

  const deletePdfMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf-documents/${id}`);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "PDF document deleted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", selectedSubject?.id, "pdf-documents"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to delete PDF document",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setPdfForm({
      title: "",
      description: "",
      fileUrl: "",
      embedUrl: "",
      platform: "googledrive",
      pageCount: 0,
      orderIndex: 0
    });
  };

  const handleCreatePdf = () => {
    if (!pdfForm.title.trim()) {
      toast({
        title: "Error",
        description: "Please enter PDF title",
        variant: "destructive",
      });
      return;
    }

    if (activeTab === "embed" && !pdfForm.embedUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter embed URL for embedded files",
        variant: "destructive",
      });
      return;
    }

    if (activeTab === "upload" && !pdfForm.fileUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter file URL for uploaded files",
        variant: "destructive",
      });
      return;
    }

    const pdfData = {
      title: pdfForm.title,
      description: pdfForm.description || null,
      fileUrl: activeTab === "upload" ? pdfForm.fileUrl : null,
      embedUrl: activeTab === "embed" ? pdfForm.embedUrl : null,
      platform: pdfForm.platform,
      pageCount: pdfForm.pageCount || null,
      subjectId: selectedSubject?.id || null,
      courseId: selectedCourse?.id || null,
      batchId: selectedBatch!.id,
      orderIndex: pdfForm.orderIndex,
      isActive: true,
    };

    if (editingPdf) {
      updatePdfMutation.mutate({ id: editingPdf.id, ...pdfData });
    } else {
      createPdfMutation.mutate(pdfData);
    }
  };

  const handleEditPdf = (pdf: any) => {
    setEditingPdf(pdf);
    setPdfForm({
      title: pdf.title,
      description: pdf.description || "",
      fileUrl: pdf.fileUrl || "",
      embedUrl: pdf.embedUrl || "",
      platform: pdf.platform || "googledrive",
      pageCount: pdf.pageCount || 0,
      orderIndex: pdf.orderIndex || 0
    });
    setActiveTab(pdf.embedUrl ? "embed" : "upload");
    setIsPdfDialogOpen(true);
  };

  const handleDeletePdf = (pdf: any) => {
    if (window.confirm(`Are you sure you want to delete "${pdf.title}"?`)) {
      deletePdfMutation.mutate(pdf.id);
    }
  };

  return (
    <div>
      {/* Navigation Breadcrumbs */}
      <div className="flex items-center gap-2 mb-6 text-sm text-gray-600">
        <button 
          className={`hover:text-blue-600 ${!selectedBatch ? 'font-semibold text-gray-900' : ''}`}
          onClick={() => { setSelectedBatch(null); setSelectedCourse(null); setSelectedSubject(null); }}
        >
          Batches
        </button>
        {selectedBatch && (
          <>
            <span>/</span>
            <button 
              className={`hover:text-blue-600 ${!selectedCourse ? 'font-semibold text-gray-900' : ''}`}
              onClick={() => { setSelectedCourse(null); setSelectedSubject(null); }}
            >
              {selectedBatch.name}
            </button>
          </>
        )}
        {selectedCourse && (
          <>
            <span>/</span>
            <button 
              className={`hover:text-blue-600 ${!selectedSubject ? 'font-semibold text-gray-900' : ''}`}
              onClick={() => setSelectedSubject(null)}
            >
              {selectedCourse.name}
            </button>
          </>
        )}
        {selectedSubject && (
          <>
            <span>/</span>
            <span className="font-semibold text-gray-900">{selectedSubject.name}</span>
          </>
        )}
      </div>

      {/* Content based on selection */}
      {!selectedBatch ? (
        <BatchListView 
          batches={batches} 
          batchesLoading={batchesLoading} 
          setSelectedBatch={setSelectedBatch} 
        />
      ) : !selectedCourse ? (
        <CourseListView 
          courses={courses} 
          coursesLoading={coursesLoading} 
          selectedBatch={selectedBatch}
          setSelectedBatch={setSelectedBatch}
          setSelectedCourse={setSelectedCourse}
          setIsPdfDialogOpen={setIsPdfDialogOpen}
        />
      ) : !selectedSubject ? (
        <SubjectListView 
          subjects={subjects} 
          subjectsLoading={subjectsLoading} 
          selectedCourse={selectedCourse}
          setSelectedCourse={setSelectedCourse}
          setSelectedSubject={setSelectedSubject}
          setIsPdfDialogOpen={setIsPdfDialogOpen}
        />
      ) : (
        <PDFListView 
          pdfs={pdfs} 
          pdfsLoading={pdfsLoading} 
          selectedSubject={selectedSubject}
          setSelectedSubject={setSelectedSubject}
          setIsPdfDialogOpen={setIsPdfDialogOpen}
          handleEditPdf={handleEditPdf}
          handleDeletePdf={handleDeletePdf}
          deletePdfMutation={deletePdfMutation}
        />
      )}

      {/* Add/Edit PDF Dialog */}
      <Dialog open={isPdfDialogOpen} onOpenChange={(open) => {
        setIsPdfDialogOpen(open);
        if (!open) {
          setEditingPdf(null);
          resetForm();
        }
      }}>
        <DialogContent className="sm:max-w-[700px]">
          <DialogHeader>
            <DialogTitle>
              {editingPdf ? "Edit PDF Document" : "Add PDF Document"}
            </DialogTitle>
            <DialogDescription>
              {editingPdf 
                ? "Update the PDF document details."
                : "Add a PDF document by uploading a file or embedding from cloud storage."
              }
            </DialogDescription>
          </DialogHeader>
          
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="embed" className="flex items-center gap-2">
                <Link className="h-4 w-4" />
                Embed Files
              </TabsTrigger>
              <TabsTrigger value="upload" className="flex items-center gap-2">
                <Upload className="h-4 w-4" />
                Upload Files
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="embed" className="space-y-4">
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pdf-title" className="text-right">
                    Title *
                  </Label>
                  <Input
                    id="pdf-title"
                    value={pdfForm.title}
                    onChange={(e) => setPdfForm({ ...pdfForm, title: e.target.value })}
                    className="col-span-3"
                    placeholder="e.g., Mathematics Notes Chapter 1"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pdf-description" className="text-right">
                    Description
                  </Label>
                  <Textarea
                    id="pdf-description"
                    value={pdfForm.description}
                    onChange={(e) => setPdfForm({ ...pdfForm, description: e.target.value })}
                    className="col-span-3"
                    placeholder="Brief description of the PDF content..."
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pdf-platform" className="text-right">
                    Platform
                  </Label>
                  <Select 
                    value={pdfForm.platform} 
                    onValueChange={(value) => setPdfForm({ ...pdfForm, platform: value })}
                  >
                    <SelectTrigger className="col-span-3">
                      <SelectValue placeholder="Select platform" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="googledrive">Google Drive</SelectItem>
                      <SelectItem value="onedrive">OneDrive</SelectItem>
                      <SelectItem value="dropbox">Dropbox</SelectItem>
                      <SelectItem value="sharepoint">SharePoint</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pdf-embed-url" className="text-right">
                    Embed URL *
                  </Label>
                  <div className="col-span-3 space-y-2">
                    <Input
                      id="pdf-embed-url"
                      value={pdfForm.embedUrl}
                      onChange={(e) => setPdfForm({ ...pdfForm, embedUrl: e.target.value })}
                      placeholder="Paste the embed URL from the platform"
                    />
                    <p className="text-xs text-gray-500">
                      For Google Drive: Use the preview URL or embed code from the sharing settings
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pdf-pages" className="text-right">
                    Page Count
                  </Label>
                  <Input
                    id="pdf-pages"
                    type="number"
                    value={pdfForm.pageCount}
                    onChange={(e) => setPdfForm({ ...pdfForm, pageCount: parseInt(e.target.value) || 0 })}
                    className="col-span-3"
                    placeholder="Number of pages (optional)"
                  />
                </div>
              </div>
            </TabsContent>
            
            <TabsContent value="upload" className="space-y-4">
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pdf-title-upload" className="text-right">
                    Title *
                  </Label>
                  <Input
                    id="pdf-title-upload"
                    value={pdfForm.title}
                    onChange={(e) => setPdfForm({ ...pdfForm, title: e.target.value })}
                    className="col-span-3"
                    placeholder="e.g., Mathematics Notes Chapter 1"
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pdf-description-upload" className="text-right">
                    Description
                  </Label>
                  <Textarea
                    id="pdf-description-upload"
                    value={pdfForm.description}
                    onChange={(e) => setPdfForm({ ...pdfForm, description: e.target.value })}
                    className="col-span-3"
                    placeholder="Brief description of the PDF content..."
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label className="text-right">
                    File Upload
                  </Label>
                  <div className="col-span-3">
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                      <Upload className="h-8 w-8 mx-auto mb-4 text-gray-400" />
                      <p className="text-gray-600 mb-2">Drag and drop your PDF file here</p>
                      <p className="text-sm text-gray-500">or click to browse</p>
                      <p className="text-xs text-gray-400 mt-2">Supports: PDF, PPT files only (Max: 50MB)</p>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pdf-file-url" className="text-right">
                    File URL *
                  </Label>
                  <div className="col-span-3 space-y-2">
                    <Input
                      id="pdf-file-url"
                      value={pdfForm.fileUrl}
                      onChange={(e) => setPdfForm({ ...pdfForm, fileUrl: e.target.value })}
                      placeholder="Or paste direct file URL"
                    />
                    <p className="text-xs text-gray-500">
                      Direct URL to the PDF file for download/viewing
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="pdf-pages-upload" className="text-right">
                    Page Count
                  </Label>
                  <Input
                    id="pdf-pages-upload"
                    type="number"
                    value={pdfForm.pageCount}
                    onChange={(e) => setPdfForm({ ...pdfForm, pageCount: parseInt(e.target.value) || 0 })}
                    className="col-span-3"
                    placeholder="Number of pages (optional)"
                  />
                </div>
              </div>
            </TabsContent>
          </Tabs>
          
          <DialogFooter>
            <Button 
              variant="outline"
              onClick={() => {
                setIsPdfDialogOpen(false);
                setEditingPdf(null);
                resetForm();
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleCreatePdf}
              disabled={createPdfMutation.isPending || updatePdfMutation.isPending}
            >
              {createPdfMutation.isPending || updatePdfMutation.isPending 
                ? (editingPdf ? "Updating..." : "Adding...")
                : (editingPdf ? "Update PDF" : "Add PDF")
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Component for displaying batch list
function BatchListView({ batches, batchesLoading, setSelectedBatch }: {
  batches: Batch[];
  batchesLoading: boolean;
  setSelectedBatch: (batch: Batch) => void;
}) {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Select Batch for PDF Management</h3>
      </div>
      
      {batchesLoading ? (
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="border border-gray-200">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-64" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {batches.map((batch) => (
            <Card key={batch.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div 
                    className="flex-1 cursor-pointer"
                    onClick={() => setSelectedBatch(batch)}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <FolderOpen className="h-5 w-5 text-blue-600" />
                      <h4 className="text-lg font-medium text-gray-900">{batch.name}</h4>
                    </div>
                    {batch.description && (
                      <p className="text-gray-600 text-sm mb-3">{batch.description}</p>
                    )}
                    <Badge variant={batch.isActive ? "default" : "secondary"}>
                      {batch.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedBatch(batch)}
                  >
                    <FolderOpen className="h-4 w-4 mr-1" />
                    Select
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// Component for displaying course list
function CourseListView({ courses, coursesLoading, selectedBatch, setSelectedBatch, setSelectedCourse, setIsPdfDialogOpen }: {
  courses: Course[];
  coursesLoading: boolean;
  selectedBatch: Batch;
  setSelectedBatch: (batch: Batch | null) => void;
  setSelectedCourse: (course: Course) => void;
  setIsPdfDialogOpen: (open: boolean) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setSelectedBatch(null)}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <h3 className="text-lg font-semibold text-gray-900">
            Courses in {selectedBatch.name}
          </h3>
        </div>
      </div>
      
      {coursesLoading ? (
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="border border-gray-200">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-64" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {courses.map((course) => (
            <Card key={course.id} className="border border-gray-200 hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div 
                    className="flex-1 cursor-pointer"
                    onClick={() => setSelectedCourse(course)}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <FolderOpen className="h-5 w-5 text-purple-600" />
                      <h4 className="text-lg font-medium text-gray-900">{course.name}</h4>
                    </div>
                    {course.description && (
                      <p className="text-gray-600 text-sm mb-3">{course.description}</p>
                    )}
                    <Badge variant={course.isActive ? "default" : "secondary"}>
                      {course.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedCourse(course)}
                    >
                      <FolderOpen className="h-4 w-4 mr-1" />
                      Select
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCourse(course);
                        setIsPdfDialogOpen(true);
                      }}
                    >
                      <FileText className="h-4 w-4 mr-1" />
                      Add PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {courses.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <FolderOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No courses found. Create courses in Content Management first.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Component for displaying subject list
function SubjectListView({ subjects, subjectsLoading, selectedCourse, setSelectedCourse, setSelectedSubject, setIsPdfDialogOpen }: {
  subjects: Subject[];
  subjectsLoading: boolean;
  selectedCourse: Course;
  setSelectedCourse: (course: Course | null) => void;
  setSelectedSubject: (subject: Subject) => void;
  setIsPdfDialogOpen: (open: boolean) => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setSelectedCourse(null)}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <h3 className="text-lg font-semibold text-gray-900">
            Subjects in {selectedCourse.name}
          </h3>
        </div>
      </div>
      
      {subjectsLoading ? (
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="border border-gray-200">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-64" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {subjects.map((subject) => (
            <Card key={subject.id} className="border border-gray-200 hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div 
                    className="flex-1 cursor-pointer"
                    onClick={() => setSelectedSubject(subject)}
                  >
                    <div className="flex items-center space-x-2 mb-2">
                      <FolderOpen className="h-5 w-5 text-green-600" />
                      <h4 className="text-lg font-medium text-gray-900">{subject.name}</h4>
                    </div>
                    {subject.description && (
                      <p className="text-gray-600 text-sm mb-3">{subject.description}</p>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedSubject(subject)}
                    >
                      <FolderOpen className="h-4 w-4 mr-1" />
                      View PDFs
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      className="bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSubject(subject);
                        setIsPdfDialogOpen(true);
                      }}
                    >
                      <FileText className="h-4 w-4 mr-1" />
                      Add PDF
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {subjects.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <FolderOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No subjects found. Create subjects in Content Management first.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Component for displaying PDF list
function PDFListView({ pdfs, pdfsLoading, selectedSubject, setSelectedSubject, setIsPdfDialogOpen, handleEditPdf, handleDeletePdf, deletePdfMutation }: {
  pdfs: any[];
  pdfsLoading: boolean;
  selectedSubject: Subject;
  setSelectedSubject: (subject: Subject | null) => void;
  setIsPdfDialogOpen: (open: boolean) => void;
  handleEditPdf: (pdf: any) => void;
  handleDeletePdf: (pdf: any) => void;
  deletePdfMutation: any;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setSelectedSubject(null)}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back
          </Button>
          <h3 className="text-lg font-semibold text-gray-900">
            PDFs in {selectedSubject.name}
          </h3>
        </div>
        <Button 
          className="bg-green-600 hover:bg-green-700"
          onClick={() => setIsPdfDialogOpen(true)}
        >
          <Plus className="h-4 w-4 mr-2" />
          Add PDF
        </Button>
      </div>
      
      {pdfsLoading ? (
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="border border-gray-200">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-48 mb-2" />
                <Skeleton className="h-4 w-64" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid gap-4">
          {pdfs.map((pdf) => (
            <Card key={pdf.id} className="border border-gray-200 hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <FileText className="h-5 w-5 text-red-600" />
                      <h4 className="text-lg font-medium text-gray-900">{pdf.title}</h4>
                    </div>
                    {pdf.description && (
                      <p className="text-gray-600 text-sm mb-3">{pdf.description}</p>
                    )}
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>Platform: {pdf.platform || 'Unknown'}</span>
                      {pdf.pageCount && <span>Pages: {pdf.pageCount}</span>}
                      <Badge variant={pdf.isActive ? "default" : "secondary"}>
                        {pdf.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    {pdf.embedUrl && (
                      <div className="mt-2">
                        <Badge variant="outline" className="text-xs">
                          Embedded
                        </Badge>
                      </div>
                    )}
                    {pdf.fileUrl && (
                      <div className="mt-2">
                        <Badge variant="outline" className="text-xs">
                          Uploaded
                        </Badge>
                      </div>
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleEditPdf(pdf)}
                    >
                      <Edit2 className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={() => handleDeletePdf(pdf)}
                      disabled={deletePdfMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {pdfs.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p className="mb-2">No PDF documents found.</p>
              <p className="text-sm">Add the first PDF to get started.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}