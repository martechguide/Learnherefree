import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Crown, 
  Users, 
  PlayCircle, 
  DollarSign, 
  Ban, 
  Check, 
  Info, 
  Plus, 
  Edit2, 
  Trash2, 
  FolderOpen, 
  Video, 
  ArrowLeft, 
  Settings as SettingsIcon,
  FileText,
  Presentation,
  Clock,
  Calendar,
  BarChart3,
  Activity,
  TrendingUp,
  Eye,
  Download,
  Upload,
  ExternalLink
} from "lucide-react";
import AdminAds from "./admin/ads";
import BrandPromotions from "./admin/brand-promotions";
import BannerAdsControl from "@/components/admin/banner-ads-control";
import type { Batch, Course, Subject, Video as VideoType, AdSettings, InsertBatch, InsertCourse, InsertSubject, InsertVideo, MultiPlatformVideo, InsertMultiPlatformVideo, DocumentFolder, DocumentCategory, Document, InsertDocumentFolder, InsertDocumentCategory, InsertDocument, Pdf, Ppt, InsertPdf, InsertPpt } from "@shared/schema";
import { extractYouTubeVideoId } from "@/lib/youtube-utils";

// Content Manager Component with exact video content functionality
function ContentManager({ contentType }: { contentType: 'pdf' | 'ppt' }) {
  const { toast } = useToast();
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [view, setView] = useState<'batches' | 'courses' | 'subjects' | 'content'>('batches');
  
  // Form states
  const [isCreateBatchDialogOpen, setIsCreateBatchDialogOpen] = useState(false);
  const [isCreateCourseDialogOpen, setIsCreateCourseDialogOpen] = useState(false);
  const [isCreateSubjectDialogOpen, setIsCreateSubjectDialogOpen] = useState(false);
  const [isCreateContentDialogOpen, setIsCreateContentDialogOpen] = useState(false);
  
  const [batchForm, setBatchForm] = useState({
    name: "",
    description: "",
    orderIndex: 0,
    isActive: true,
  });
  
  const [courseForm, setCourseForm] = useState({
    name: "",
    description: "",
    orderIndex: 0,
    isActive: true,
  });
  
  const [subjectForm, setSubjectForm] = useState({
    name: "",
    description: "",
    orderIndex: 0,
    isActive: true,
  });
  
  const [contentForm, setContentForm] = useState({
    title: "",
    description: "",
    fileUrl: "",
    orderIndex: 0,
    isActive: true,
  });

  // Edit states
  const [editingItem, setEditingItem] = useState<any>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  // Data fetching
  const { data: batches = [], isLoading: batchesLoading } = useQuery<DocumentFolder[]>({
    queryKey: [`/api/document-folders?type=${contentType}`],
    retry: false,
  });

  const { data: courses = [], isLoading: coursesLoading } = useQuery<DocumentCategory[]>({
    queryKey: [`/api/document-folders/${selectedBatch?.id}/categories`],
    enabled: !!selectedBatch && view === 'courses',
    retry: false,
  });

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery<Document[]>({
    queryKey: [`/api/document-categories/${selectedCourse?.id}/documents`],
    enabled: !!selectedCourse && view === 'subjects',
    retry: false,
  });

  const { data: contentItems = [], isLoading: contentLoading } = useQuery<Document[]>({
    queryKey: [`/api/document-folders/${selectedBatch?.id}/documents`],
    enabled: !!selectedSubject && view === 'content',
    retry: false,
  });

  // Delete mutations
  const deleteBatchMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/document-folders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/document-folders?type=${contentType}`] });
      toast({ title: "Success", description: `${contentType.toUpperCase()} folder deleted successfully!` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete folder.", variant: "destructive" });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/document-categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/document-folders/${selectedBatch?.id}/categories`] });
      toast({ title: "Success", description: `${contentType.toUpperCase()} category deleted successfully!` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete category.", variant: "destructive" });
    },
  });

  const deleteDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest("DELETE", `/api/admin/documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/document-categories/${selectedCourse?.id}/documents`] });
      queryClient.invalidateQueries({ queryKey: [`/api/document-folders/${selectedBatch?.id}/documents`] });
      toast({ title: "Success", description: `${contentType.toUpperCase()} document deleted successfully!` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete document.", variant: "destructive" });
    },
  });

  // Edit mutations
  const editItemMutation = useMutation({
    mutationFn: async ({ id, data, type }: { id: string; data: any; type: string }) => {
      const endpoint = type === 'folder' ? `/api/admin/document-folders/${id}` :
                     type === 'category' ? `/api/admin/document-categories/${id}` :
                     `/api/admin/documents/${id}`;
      return apiRequest("PUT", endpoint, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/document-folders?type=${contentType}`] });
      queryClient.invalidateQueries({ queryKey: [`/api/document-folders/${selectedBatch?.id}/categories`] });
      queryClient.invalidateQueries({ queryKey: [`/api/document-categories/${selectedCourse?.id}/documents`] });
      setIsEditDialogOpen(false);
      setEditingItem(null);
      toast({ title: "Success", description: "Item updated successfully!" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update item.", variant: "destructive" });
    },
  });

  // Mutations
  const createBatchMutation = useMutation({
    mutationFn: async (folderData: { name: string; description?: string; type: 'pdf' | 'ppt' }) => {
      return apiRequest("POST", "/api/admin/document-folders", folderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/document-folders?type=${contentType}`] });
      setIsCreateBatchDialogOpen(false);
      setBatchForm({ name: "", description: "", orderIndex: 0, isActive: true });
      toast({ title: "Success", description: `${contentType.toUpperCase()} folder created successfully!` });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to create batch.", variant: "destructive" });
    },
  });

  const createCourseMutation = useMutation({
    mutationFn: async (categoryData: any) => {
      return apiRequest("POST", "/api/admin/document-categories", {
        ...categoryData, 
        folderId: selectedBatch!.id,
        type: contentType
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/document-folders/${selectedBatch?.id}/categories`] });
      setIsCreateCourseDialogOpen(false);
      setCourseForm({ name: "", description: "", orderIndex: 0, isActive: true });
      toast({ title: "Success", description: `${contentType.toUpperCase()} category created successfully!` });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to create course.", variant: "destructive" });
    },
  });

  const createSubjectMutation = useMutation({
    mutationFn: async (documentData: any) => {
      return apiRequest("POST", "/api/admin/documents", {
        title: documentData.name,
        description: documentData.description,
        folderId: selectedBatch!.id,
        type: contentType,
        fileUrl: documentData.fileUrl || "https://example.com/sample.pdf",
        orderIndex: documentData.orderIndex || 0,
        isActive: documentData.isActive !== false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/document-categories/${selectedCourse?.id}/documents`] });
      queryClient.invalidateQueries({ queryKey: [`/api/document-folders/${selectedBatch?.id}/documents`] });
      queryClient.invalidateQueries({ queryKey: [`/api/documents`] });
      setIsCreateSubjectDialogOpen(false);
      setSubjectForm({ name: "", description: "", orderIndex: 0, isActive: true });
      toast({ title: "Success", description: `${contentType.toUpperCase()} document created successfully!` });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: "Failed to create subject.", variant: "destructive" });
    },
  });

  const createContentMutation = useMutation({
    mutationFn: async (contentData: any) => {
      return apiRequest("POST", "/api/admin/documents", {
        title: contentData.title,
        description: contentData.description,
        folderId: selectedBatch!.id,
        type: contentType,
        fileUrl: contentData.fileUrl || "https://example.com/sample.pdf",
        orderIndex: contentData.orderIndex || 0,
        isActive: contentData.isActive !== false
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/document-folders/${selectedBatch?.id}/documents`] });
      queryClient.invalidateQueries({ queryKey: [`/api/document-categories/${selectedCourse?.id}/documents`] });
      queryClient.invalidateQueries({ queryKey: [`/api/documents`] });
      setIsCreateContentDialogOpen(false);
      setContentForm({ title: "", description: "", fileUrl: "", orderIndex: 0, isActive: true });
      toast({ title: "Success", description: `${contentType.toUpperCase()} file added successfully!` });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: `Failed to add ${contentType.toUpperCase()}.`, variant: "destructive" });
    },
  });

  const handleCreateBatch = () => {
    if (!batchForm.name.trim()) {
      toast({
        title: "Error",
        description: `Please enter a ${contentType} folder name`,
        variant: "destructive",
      });
      return;
    }
    
    createBatchMutation.mutate({
      name: batchForm.name,
      description: batchForm.description || undefined,
      type: contentType,
    });
  };

  const handleCreateCourse = () => {
    if (!courseForm.name.trim()) return;
    createCourseMutation.mutate(courseForm);
  };

  const handleCreateSubject = () => {
    if (!subjectForm.name.trim()) return;
    createSubjectMutation.mutate(subjectForm);
  };

  const handleCreateContent = () => {
    if (!contentForm.title.trim() || !contentForm.fileUrl.trim()) return;
    createContentMutation.mutate(contentForm);
  };

  const renderBreadcrumb = () => (
    <nav className="flex items-center space-x-2 text-sm text-gray-600 mb-6">
      <button 
        onClick={() => setView('batches')}
        className={`hover:text-blue-600 ${view === 'batches' ? 'font-semibold text-blue-600' : ''}`}
      >
        {contentType.toUpperCase()} Contents
      </button>
      {selectedBatch && (
        <>
          <span>/</span>
          <button 
            onClick={() => setView('courses')}
            className={`hover:text-blue-600 ${view === 'courses' ? 'font-semibold text-blue-600' : ''}`}
          >
            {selectedBatch.name}
          </button>
        </>
      )}
      {selectedCourse && (
        <>
          <span>/</span>
          <button 
            onClick={() => setView('subjects')}
            className={`hover:text-blue-600 ${view === 'subjects' ? 'font-semibold text-blue-600' : ''}`}
          >
            {selectedCourse.name}
          </button>
        </>
      )}
      {selectedSubject && (
        <>
          <span>/</span>
          <span className="font-semibold text-blue-600">{selectedSubject.name}</span>
        </>
      )}
    </nav>
  );

  return (
    <div className="space-y-6">
      {renderBreadcrumb()}
      
      {view === 'batches' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                {contentType.toUpperCase()} Content Management
              </h3>
              <p className="text-sm text-gray-600">
                Manage {contentType.toUpperCase()} content organized by Batches → Courses → Subjects → {contentType.toUpperCase()}s
              </p>
            </div>
            <Dialog open={isCreateBatchDialogOpen} onOpenChange={setIsCreateBatchDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Batch
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Create New Batch</DialogTitle>
                  <DialogDescription>
                    Create a new batch for organizing {contentType.toUpperCase()} content.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="batch-name" className="text-right">Name</Label>
                    <Input
                      id="batch-name"
                      value={batchForm.name}
                      onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                      className="col-span-3"
                      placeholder="e.g., Engineering 2024"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="batch-description" className="text-right">Description</Label>
                    <Textarea
                      id="batch-description"
                      value={batchForm.description}
                      onChange={(e) => setBatchForm({ ...batchForm, description: e.target.value })}
                      className="col-span-3"
                      placeholder="Brief description..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreateBatch} disabled={createBatchMutation.isPending}>
                    {createBatchMutation.isPending ? "Creating..." : "Create Batch"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {batchesLoading ? (
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-48 mb-2" />
                    <Skeleton className="h-4 w-64" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid gap-4">
              {batches.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No batches yet</h3>
                    <p className="text-gray-600 mb-4">Create your first batch to organize {contentType.toUpperCase()} content.</p>
                    <Button onClick={() => setIsCreateBatchDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Batch
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                batches.map((batch: any) => (
                  <Card key={batch.id} className="hover:shadow-md transition-shadow cursor-pointer relative group">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="text-lg font-medium text-gray-900 mb-2">{batch.name}</h4>
                          {batch.description && (
                            <p className="text-gray-600 text-sm mb-3">{batch.description}</p>
                          )}
                          <Badge variant={batch.isActive ? "default" : "secondary"}>
                            {batch.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingItem({ ...batch, type: 'folder' });
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm('Are you sure you want to delete this folder?')) {
                                deleteBatchMutation.mutate(batch.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                          <Button 
                            onClick={() => {
                              setSelectedBatch(batch);
                              setView('courses');
                            }}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <FolderOpen className="h-4 w-4 mr-2" />
                            Manage Courses
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {view === 'courses' && selectedBatch && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => setView('batches')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Batches
              </Button>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Courses in {selectedBatch.name}</h3>
                <p className="text-sm text-gray-600">Manage courses for this batch</p>
              </div>
            </div>
            <Dialog open={isCreateCourseDialogOpen} onOpenChange={setIsCreateCourseDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Course
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Create New Course</DialogTitle>
                  <DialogDescription>
                    Create a new course in {selectedBatch.name}.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="course-name" className="text-right">Name</Label>
                    <Input
                      id="course-name"
                      value={courseForm.name}
                      onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                      className="col-span-3"
                      placeholder="e.g., Mathematics"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="course-description" className="text-right">Description</Label>
                    <Textarea
                      id="course-description"
                      value={courseForm.description}
                      onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                      className="col-span-3"
                      placeholder="Course description..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreateCourse} disabled={createCourseMutation.isPending}>
                    {createCourseMutation.isPending ? "Creating..." : "Create Course"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {coursesLoading ? (
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-48 mb-2" />
                    <Skeleton className="h-4 w-64" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid gap-4">
              {courses.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No courses yet</h3>
                    <p className="text-gray-600 mb-4">Create your first course in this batch.</p>
                    <Button onClick={() => setIsCreateCourseDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Course
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                courses.map((course: any) => (
                  <Card key={course.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="text-lg font-medium text-gray-900 mb-2">{course.name}</h4>
                          {course.description && (
                            <p className="text-gray-600 text-sm mb-3">{course.description}</p>
                          )}
                          <Badge variant={course.isActive ? "default" : "secondary"}>
                            {course.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingItem({ ...course, type: 'category' });
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm('Are you sure you want to delete this category?')) {
                                deleteCategoryMutation.mutate(course.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                          <Button 
                            onClick={() => {
                              setSelectedCourse(course);
                              setView('subjects');
                            }}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <FolderOpen className="h-4 w-4 mr-2" />
                            Manage Subjects
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {view === 'subjects' && selectedCourse && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => setView('courses')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Courses
              </Button>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Subjects in {selectedCourse.name}</h3>
                <p className="text-sm text-gray-600">Manage subjects for this course</p>
              </div>
            </div>
            <Dialog open={isCreateSubjectDialogOpen} onOpenChange={setIsCreateSubjectDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Subject
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Create New Subject</DialogTitle>
                  <DialogDescription>
                    Create a new subject in {selectedCourse.name}.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="subject-name" className="text-right">Name</Label>
                    <Input
                      id="subject-name"
                      value={subjectForm.name}
                      onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                      className="col-span-3"
                      placeholder="e.g., Algebra"
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="subject-description" className="text-right">Description</Label>
                    <Textarea
                      id="subject-description"
                      value={subjectForm.description}
                      onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
                      className="col-span-3"
                      placeholder="Subject description..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreateSubject} disabled={createSubjectMutation.isPending}>
                    {createSubjectMutation.isPending ? "Creating..." : "Create Subject"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {subjectsLoading ? (
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-48 mb-2" />
                    <Skeleton className="h-4 w-64" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid gap-4">
              {subjects.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No subjects yet</h3>
                    <p className="text-gray-600 mb-4">Create your first subject in this course.</p>
                    <Button onClick={() => setIsCreateSubjectDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Create Subject
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                subjects.map((subject: any) => (
                  <Card key={subject.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <h4 className="text-lg font-medium text-gray-900 mb-2">{subject.title || subject.name}</h4>
                          {subject.description && (
                            <p className="text-gray-600 text-sm mb-3">{subject.description}</p>
                          )}
                          <div className="flex gap-2 items-center">
                            <Badge variant={subject.isActive ? "default" : "secondary"}>
                              {subject.isActive ? "Active" : "Inactive"}
                            </Badge>
                            {subject.fileUrl && (
                              <Badge variant="outline">
                                <ExternalLink className="h-3 w-3 mr-1" />
                                Has File
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingItem({ ...subject, type: 'document' });
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm('Are you sure you want to delete this document?')) {
                                deleteDocumentMutation.mutate(subject.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                          {subject.fileUrl && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(subject.fileUrl, '_blank');
                              }}
                            >
                              <ExternalLink className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {view === 'content' && selectedSubject && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button variant="ghost" onClick={() => setView('subjects')}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Subjects
              </Button>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">{contentType.toUpperCase()}s in {selectedSubject.name}</h3>
                <p className="text-sm text-gray-600">Manage {contentType.toUpperCase()} files for this subject</p>
              </div>
            </div>
            <Dialog open={isCreateContentDialogOpen} onOpenChange={setIsCreateContentDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add {contentType.toUpperCase()}
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Add New {contentType.toUpperCase()}</DialogTitle>
                  <DialogDescription>
                    Add a new {contentType.toUpperCase()} file to {selectedSubject.name}.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="content-title" className="text-right">Title</Label>
                    <Input
                      id="content-title"
                      value={contentForm.title}
                      onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
                      className="col-span-3"
                      placeholder={`e.g., Chapter 1 ${contentType.toUpperCase()}`}
                    />
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="content-url" className="text-right">File Upload</Label>
                    <div className="col-span-3 space-y-2">
                      <Input
                        id="content-file"
                        type="file"
                        accept={contentType === 'pdf' ? '.pdf' : '.ppt,.pptx'}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setContentForm({ ...contentForm, fileUrl: file.name });
                          }
                        }}
                        className="mb-2"
                      />
                      <Input
                        id="content-url"
                        value={contentForm.fileUrl}
                        onChange={(e) => setContentForm({ ...contentForm, fileUrl: e.target.value })}
                        placeholder={`Or paste ${contentType.toUpperCase()} URL here`}
                      />
                      <p className="text-xs text-gray-500">
                        Upload a {contentType.toUpperCase()} file or enter a direct URL to embed
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="content-description" className="text-right">Description</Label>
                    <Textarea
                      id="content-description"
                      value={contentForm.description}
                      onChange={(e) => setContentForm({ ...contentForm, description: e.target.value })}
                      className="col-span-3"
                      placeholder="File description..."
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button onClick={handleCreateContent} disabled={createContentMutation.isPending}>
                    {createContentMutation.isPending ? "Adding..." : `Add ${contentType.toUpperCase()}`}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {contentLoading ? (
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-6">
                    <Skeleton className="h-6 w-48 mb-2" />
                    <Skeleton className="h-4 w-64" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid gap-4">
              {contentItems.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    {contentType === 'pdf' ? <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" /> : <Presentation className="h-12 w-12 text-gray-400 mx-auto mb-4" />}
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No {contentType.toUpperCase()}s yet</h3>
                    <p className="text-gray-600 mb-4">Add your first {contentType.toUpperCase()} file to this subject.</p>
                    <Button onClick={() => setIsCreateContentDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add {contentType.toUpperCase()}
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                contentItems.map((item: any) => (
                  <Card key={item.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            {contentType === 'pdf' ? <FileText className="h-5 w-5 text-red-600" /> : <Presentation className="h-5 w-5 text-orange-600" />}
                            <h4 className="text-lg font-medium text-gray-900">{item.title}</h4>
                          </div>
                          {item.description && (
                            <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                          )}
                          <div className="flex items-center space-x-2">
                            <Badge variant={item.isActive ? "default" : "secondary"}>
                              {item.isActive ? "Active" : "Inactive"}
                            </Badge>
                            <Badge variant="outline">
                              {contentType.toUpperCase()} File
                            </Badge>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => window.open(item.fileUrl, '_blank')}
                          >
                            <ExternalLink className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditingItem({ ...item, type: 'document' });
                              setIsEditDialogOpen(true);
                            }}
                          >
                            <Edit2 className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (confirm('Are you sure you want to delete this document?')) {
                                deleteDocumentMutation.mutate(item.id);
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit {editingItem?.type === 'folder' ? 'Folder' : editingItem?.type === 'category' ? 'Category' : 'Document'}</DialogTitle>
            <DialogDescription>
              Update the details for this {editingItem?.type}.
            </DialogDescription>
          </DialogHeader>
          {editingItem && (
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-name" className="text-right">
                  {editingItem.type === 'document' ? 'Title' : 'Name'}
                </Label>
                <Input
                  id="edit-name"
                  value={editingItem.title || editingItem.name || ""}
                  onChange={(e) => setEditingItem({ 
                    ...editingItem, 
                    ...(editingItem.type === 'document' ? { title: e.target.value } : { name: e.target.value })
                  })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-description" className="text-right">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editingItem.description || ""}
                  onChange={(e) => setEditingItem({ ...editingItem, description: e.target.value })}
                  className="col-span-3"
                />
              </div>
              {editingItem.type === 'document' && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="edit-fileUrl" className="text-right">File URL</Label>
                  <Input
                    id="edit-fileUrl"
                    value={editingItem.fileUrl || ""}
                    onChange={(e) => setEditingItem({ ...editingItem, fileUrl: e.target.value })}
                    className="col-span-3"
                    placeholder={`https://example.com/file.${contentType}`}
                  />
                </div>
              )}
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-active" className="text-right">Active</Label>
                <Switch
                  id="edit-active"
                  checked={editingItem.isActive}
                  onCheckedChange={(checked) => setEditingItem({ ...editingItem, isActive: checked })}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button 
              onClick={() => {
                if (editingItem) {
                  const data = editingItem.type === 'document' ? {
                    title: editingItem.title,
                    description: editingItem.description,
                    fileUrl: editingItem.fileUrl,
                    isActive: editingItem.isActive,
                    type: contentType
                  } : {
                    name: editingItem.name,
                    description: editingItem.description,
                    isActive: editingItem.isActive,
                    type: contentType
                  };
                  editItemMutation.mutate({ 
                    id: editingItem.id, 
                    data, 
                    type: editingItem.type 
                  });
                }
              }} 
              disabled={editItemMutation.isPending}
            >
              {editItemMutation.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("batches");
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  
  // Dialog states
  const [isCreateBatchDialogOpen, setIsCreateBatchDialogOpen] = useState(false);
  const [isEditBatchDialogOpen, setIsEditBatchDialogOpen] = useState(false);
  const [isCreateCourseDialogOpen, setIsCreateCourseDialogOpen] = useState(false);
  const [isEditCourseDialogOpen, setIsEditCourseDialogOpen] = useState(false);
  const [isCreateSubjectDialogOpen, setIsCreateSubjectDialogOpen] = useState(false);
  const [isCreateVideoDialogOpen, setIsCreateVideoDialogOpen] = useState(false);
  const [isCreatePlatformVideoDialogOpen, setIsCreatePlatformVideoDialogOpen] = useState(false);
  
  // Form states
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editingVideo, setEditingVideo] = useState<VideoType | null>(null);
  const [isEditSubjectDialogOpen, setIsEditSubjectDialogOpen] = useState(false);
  const [isEditVideoDialogOpen, setIsEditVideoDialogOpen] = useState(false);
  
  const [batchForm, setBatchForm] = useState({
    name: "",
    description: "",
    thumbnailUrl: "",
    isActive: true
  });
  const [courseForm, setCourseForm] = useState({
    name: "",
    description: "",
    thumbnailUrl: "",
    orderIndex: 0,
    isActive: true
  });
  
  const [subjectForm, setSubjectForm] = useState({
    name: "",
    description: "",
    orderIndex: 0
  });
  const [videoForm, setVideoForm] = useState({
    title: "",
    description: "",
    youtubeVideoId: "",
    duration: 0,
    orderIndex: 0
  });
  
  const [platformVideoForm, setPlatformVideoForm] = useState({
    title: "",
    description: "",
    platform: "vimeo" as const,
    videoId: "",
    videoUrl: "",
    duration: 0,
    orderIndex: 0
  });

  // PDF Management State
  const [selectedPdfFolder, setSelectedPdfFolder] = useState<any>(null);
  const [selectedPdfCategory, setSelectedPdfCategory] = useState<any>(null);
  const [isCreatePdfFolderDialogOpen, setIsCreatePdfFolderDialogOpen] = useState(false);
  const [isCreatePdfCategoryDialogOpen, setIsCreatePdfCategoryDialogOpen] = useState(false);
  const [isCreatePdfDocumentDialogOpen, setIsCreatePdfDocumentDialogOpen] = useState(false);
  const [pdfUploadType, setPdfUploadType] = useState<'upload' | 'url'>('upload');
  
  const [pdfFolderForm, setPdfFolderForm] = useState({
    name: "",
    description: "",
    isActive: true
  });
  
  const [pdfCategoryForm, setPdfCategoryForm] = useState({
    name: "",
    description: "",
    orderIndex: 0,
    isActive: true
  });
  
  const [pdfDocumentForm, setPdfDocumentForm] = useState({
    title: "",
    description: "",
    fileUrl: "",
    fileName: "",
    orderIndex: 0,
    isActive: true
  });

  // PPT Management State
  const [selectedPptFolder, setSelectedPptFolder] = useState<any>(null);
  const [selectedPptCategory, setSelectedPptCategory] = useState<any>(null);
  const [isCreatePptFolderDialogOpen, setIsCreatePptFolderDialogOpen] = useState(false);
  const [isCreatePptCategoryDialogOpen, setIsCreatePptCategoryDialogOpen] = useState(false);
  const [isCreatePptDocumentDialogOpen, setIsCreatePptDocumentDialogOpen] = useState(false);
  const [pptUploadType, setPptUploadType] = useState<'upload' | 'url'>('upload');
  
  const [pptFolderForm, setPptFolderForm] = useState({
    name: "",
    description: "",
    isActive: true
  });
  
  const [pptCategoryForm, setPptCategoryForm] = useState({
    name: "",
    description: "",
    orderIndex: 0,
    isActive: true
  });
  
  const [pptDocumentForm, setPptDocumentForm] = useState({
    title: "",
    description: "",
    fileUrl: "",
    fileName: "",
    orderIndex: 0,
    isActive: true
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

  const { data: videos = [], isLoading: videosLoading } = useQuery<VideoType[]>({
    queryKey: ["/api/subjects", selectedSubject?.id, "videos"],
    enabled: !!selectedSubject?.id,
  });

  const { data: adSettings, isLoading: adSettingsLoading } = useQuery<AdSettings>({
    queryKey: ["/api/admin/ads"],
  });

  const { data: platformVideos = [], isLoading: platformVideosLoading } = useQuery<MultiPlatformVideo[]>({
    queryKey: ["/api/multi-platform-videos"],
  });

  // PDF Queries
  const { data: pdfFolders = [], isLoading: pdfFoldersLoading } = useQuery<any[]>({
    queryKey: ["/api/pdf-folders"],
  });

  const { data: pdfCategories = [], isLoading: pdfCategoriesLoading } = useQuery<any[]>({
    queryKey: ["/api/pdf-folders", selectedPdfFolder?.id, "categories"],
    enabled: !!selectedPdfFolder?.id,
  });

  const { data: pdfDocuments = [], isLoading: pdfDocumentsLoading } = useQuery<any[]>({
    queryKey: ["/api/pdf-categories", selectedPdfCategory?.id, "documents"],
    enabled: !!selectedPdfCategory?.id,
  });

  // PPT Queries
  const { data: pptFolders = [], isLoading: pptFoldersLoading } = useQuery<any[]>({
    queryKey: ["/api/ppt-folders"],
  });

  const { data: pptCategories = [], isLoading: pptCategoriesLoading } = useQuery<any[]>({
    queryKey: ["/api/ppt-folders", selectedPptFolder?.id, "categories"],
    enabled: !!selectedPptFolder?.id,
  });

  const { data: pptDocuments = [], isLoading: pptDocumentsLoading } = useQuery<any[]>({
    queryKey: ["/api/ppt-categories", selectedPptCategory?.id, "documents"],
    enabled: !!selectedPptCategory?.id,
  });

  // Batch mutations
  const createBatchMutation = useMutation({
    mutationFn: async (batchData: InsertBatch) => {
      await apiRequest("POST", "/api/batches", batchData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      setIsCreateBatchDialogOpen(false);
      setBatchForm({ name: "", description: "", thumbnailUrl: "", isActive: true });
      toast({
        title: "Success",
        description: "Batch created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to create batch",
          variant: "destructive",
        });
      }
    },
  });

  const updateBatchMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertBatch> }) => {
      await apiRequest("PATCH", `/api/batches/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      setIsEditBatchDialogOpen(false);
      setEditingBatch(null);
      setBatchForm({ name: "", description: "", thumbnailUrl: "", isActive: true });
      toast({
        title: "Success",
        description: "Batch updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to update batch",
          variant: "destructive",
        });
      }
    },
  });

  const deleteBatchMutation = useMutation({
    mutationFn: async (batchId: string) => {
      await apiRequest("DELETE", `/api/batches/${batchId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      toast({
        title: "Success",
        description: "Batch deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to delete batch",
          variant: "destructive",
        });
      }
    },
  });

  // Course mutations
  const createCourseMutation = useMutation({
    mutationFn: async (courseData: InsertCourse) => {
      await apiRequest("POST", `/api/batches/${selectedBatch?.id}/courses`, courseData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches", selectedBatch?.id, "courses"] });
      setIsCreateCourseDialogOpen(false);
      setCourseForm({ name: "", description: "", thumbnailUrl: "", orderIndex: 0, isActive: true });
      toast({
        title: "Success",
        description: "Course created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to create course",
          variant: "destructive",
        });
      }
    },
  });

  const updateCourseMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertCourse> }) => {
      await apiRequest("PATCH", `/api/courses/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches", selectedBatch?.id, "courses"] });
      setIsEditCourseDialogOpen(false);
      setEditingCourse(null);
      setCourseForm({ name: "", description: "", thumbnailUrl: "", orderIndex: 0, isActive: true });
      toast({
        title: "Success",
        description: "Course updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to update course",
          variant: "destructive",
        });
      }
    },
  });

  const deleteCourseMutation = useMutation({
    mutationFn: async (courseId: string) => {
      await apiRequest("DELETE", `/api/courses/${courseId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches", selectedBatch?.id, "courses"] });
      toast({
        title: "Success",
        description: "Course deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to delete course",
          variant: "destructive",
        });
      }
    },
  });

  // Subject mutations
  const createSubjectMutation = useMutation({
    mutationFn: async (subjectData: InsertSubject) => {
      await apiRequest("POST", `/api/courses/${selectedCourse?.id}/subjects`, subjectData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", selectedCourse?.id, "subjects"] });
      setIsCreateSubjectDialogOpen(false);
      setSubjectForm({ name: "", description: "", orderIndex: 0 });
      toast({
        title: "Success",
        description: "Subject created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to create subject",
          variant: "destructive",
        });
      }
    },
  });

  // Subject edit/delete mutations
  const updateSubjectMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertSubject> }) => {
      await apiRequest("PATCH", `/api/subjects/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", selectedCourse?.id, "subjects"] });
      setIsEditSubjectDialogOpen(false);
      setEditingSubject(null);
      setSubjectForm({ name: "", description: "", orderIndex: 0 });
      toast({
        title: "Success",
        description: "Subject updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to update subject",
          variant: "destructive",
        });
      }
    },
  });

  const deleteSubjectMutation = useMutation({
    mutationFn: async (subjectId: string) => {
      await apiRequest("DELETE", `/api/subjects/${subjectId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", selectedCourse?.id, "subjects"] });
      toast({
        title: "Success",
        description: "Subject deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to delete subject",
          variant: "destructive",
        });
      }
    },
  });

  // Video mutations
  const createVideoMutation = useMutation({
    mutationFn: async (videoData: InsertVideo) => {
      await apiRequest("POST", `/api/subjects/${selectedSubject?.id}/videos`, videoData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", selectedSubject?.id, "videos"] });
      setIsCreateVideoDialogOpen(false);
      setVideoForm({ title: "", description: "", youtubeVideoId: "", duration: 0, orderIndex: 0 });
      toast({
        title: "Success",
        description: "Video created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to create video",
          variant: "destructive",
        });
      }
    },
  });

  const updateVideoMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertVideo> }) => {
      await apiRequest("PATCH", `/api/videos/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", selectedSubject?.id, "videos"] });
      setIsEditVideoDialogOpen(false);
      setEditingVideo(null);
      setVideoForm({ title: "", description: "", youtubeVideoId: "", duration: 0, orderIndex: 0 });
      toast({
        title: "Success",
        description: "Video updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to update video",
          variant: "destructive",
        });
      }
    },
  });

  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      await apiRequest("DELETE", `/api/videos/${videoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", selectedSubject?.id, "videos"] });
      toast({
        title: "Success",
        description: "Video deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to delete video",
          variant: "destructive",
        });
      }
    },
  });

  // Platform video mutations
  const createPlatformVideoMutation = useMutation({
    mutationFn: async (videoData: InsertMultiPlatformVideo) => {
      await apiRequest("POST", "/api/multi-platform-videos", videoData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/multi-platform-videos"] });
      setIsCreatePlatformVideoDialogOpen(false);
      setPlatformVideoForm({ 
        title: "", 
        description: "", 
        platform: "vimeo" as const, 
        videoId: "", 
        videoUrl: "", 
        duration: 0, 
        orderIndex: 0 
      });
      toast({
        title: "Success",
        description: "Platform video created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to create platform video",
          variant: "destructive",
        });
      }
    },
  });

  // Ad settings mutation
  const updateAdSettingsMutation = useMutation({
    mutationFn: async (settings: Partial<AdSettings>) => {
      await apiRequest("PATCH", "/api/admin/ads", settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
      toast({
        title: "Success",
        description: "Ad settings updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to update ad settings",
          variant: "destructive",
        });
      }
    },
  });

  // PDF Mutations
  const createPdfFolderMutation = useMutation({
    mutationFn: async (folderData: any) => {
      await apiRequest("POST", "/api/pdf-folders", folderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf-folders"] });
      setIsCreatePdfFolderDialogOpen(false);
      setPdfFolderForm({ name: "", description: "", isActive: true });
      toast({ title: "Success", description: "PDF folder created successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
      } else {
        toast({ title: "Error", description: "Failed to create PDF folder", variant: "destructive" });
      }
    },
  });

  const deletePdfFolderMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf-folders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf-folders"] });
      toast({ title: "Success", description: "PDF folder deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PDF folder", variant: "destructive" });
    },
  });

  const createPdfCategoryMutation = useMutation({
    mutationFn: async (categoryData: any) => {
      await apiRequest("POST", "/api/pdf-categories", { ...categoryData, folderId: selectedPdfFolder.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf-folders", selectedPdfFolder?.id, "categories"] });
      setIsCreatePdfCategoryDialogOpen(false);
      setPdfCategoryForm({ name: "", description: "", orderIndex: 0, isActive: true });
      toast({ title: "Success", description: "PDF category created successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
      } else {
        toast({ title: "Error", description: "Failed to create PDF category", variant: "destructive" });
      }
    },
  });

  const deletePdfCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf-categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf-folders", selectedPdfFolder?.id, "categories"] });
      toast({ title: "Success", description: "PDF category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PDF category", variant: "destructive" });
    },
  });

  const createPdfDocumentMutation = useMutation({
    mutationFn: async (documentData: any) => {
      await apiRequest("POST", "/api/pdf-documents", { ...documentData, categoryId: selectedPdfCategory.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf-categories", selectedPdfCategory?.id, "documents"] });
      setIsCreatePdfDocumentDialogOpen(false);
      setPdfDocumentForm({ title: "", description: "", fileUrl: "", fileName: "", orderIndex: 0, isActive: true });
      toast({ title: "Success", description: "PDF document created successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
      } else {
        toast({ title: "Error", description: "Failed to create PDF document", variant: "destructive" });
      }
    },
  });

  const deletePdfDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/pdf-documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/pdf-categories", selectedPdfCategory?.id, "documents"] });
      toast({ title: "Success", description: "PDF document deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PDF document", variant: "destructive" });
    },
  });

  // PPT Mutations
  const createPptFolderMutation = useMutation({
    mutationFn: async (folderData: any) => {
      await apiRequest("POST", "/api/ppt-folders", folderData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt-folders"] });
      setIsCreatePptFolderDialogOpen(false);
      setPptFolderForm({ name: "", description: "", isActive: true });
      toast({ title: "Success", description: "PPT folder created successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
      } else {
        toast({ title: "Error", description: "Failed to create PPT folder", variant: "destructive" });
      }
    },
  });

  const deletePptFolderMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/ppt-folders/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt-folders"] });
      toast({ title: "Success", description: "PPT folder deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PPT folder", variant: "destructive" });
    },
  });

  const createPptCategoryMutation = useMutation({
    mutationFn: async (categoryData: any) => {
      await apiRequest("POST", "/api/ppt-categories", { ...categoryData, folderId: selectedPptFolder.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt-folders", selectedPptFolder?.id, "categories"] });
      setIsCreatePptCategoryDialogOpen(false);
      setPptCategoryForm({ name: "", description: "", orderIndex: 0, isActive: true });
      toast({ title: "Success", description: "PPT category created successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
      } else {
        toast({ title: "Error", description: "Failed to create PPT category", variant: "destructive" });
      }
    },
  });

  const deletePptCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/ppt-categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt-folders", selectedPptFolder?.id, "categories"] });
      toast({ title: "Success", description: "PPT category deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PPT category", variant: "destructive" });
    },
  });

  const createPptDocumentMutation = useMutation({
    mutationFn: async (documentData: any) => {
      await apiRequest("POST", "/api/ppt-documents", { ...documentData, categoryId: selectedPptCategory.id });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt-categories", selectedPptCategory?.id, "documents"] });
      setIsCreatePptDocumentDialogOpen(false);
      setPptDocumentForm({ title: "", description: "", fileUrl: "", fileName: "", orderIndex: 0, isActive: true });
      toast({ title: "Success", description: "PPT document created successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "You are logged out. Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
      } else {
        toast({ title: "Error", description: "Failed to create PPT document", variant: "destructive" });
      }
    },
  });

  const deletePptDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/ppt-documents/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt-categories", selectedPptCategory?.id, "documents"] });
      toast({ title: "Success", description: "PPT document deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete PPT document", variant: "destructive" });
    },
  });

  // Handler functions
  const handleCreateBatch = () => {
    if (!batchForm.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a batch name",
        variant: "destructive",
      });
      return;
    }
    
    createBatchMutation.mutate({
      name: batchForm.name,
      description: batchForm.description || null,
      thumbnailUrl: batchForm.thumbnailUrl || null,
      isActive: batchForm.isActive,
    });
  };

  const handleEditBatch = (batch: Batch) => {
    setEditingBatch(batch);
    setBatchForm({
      name: batch.name,
      description: batch.description || "",
      thumbnailUrl: batch.thumbnailUrl || "",
      isActive: batch.isActive ?? true,
    });
    setIsEditBatchDialogOpen(true);
  };

  const handleUpdateBatch = () => {
    if (!editingBatch || !batchForm.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a batch name",
        variant: "destructive",
      });
      return;
    }
    
    updateBatchMutation.mutate({
      id: editingBatch.id,
      data: {
        name: batchForm.name,
        description: batchForm.description || null,
        thumbnailUrl: batchForm.thumbnailUrl || null,
        isActive: batchForm.isActive,
      },
    });
  };

  const handleEditSubject = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjectForm({
      name: subject.name,
      description: subject.description || "",
      orderIndex: subject.orderIndex || 0,
    });
    setIsEditSubjectDialogOpen(true);
  };

  const handleUpdateSubject = () => {
    if (!editingSubject || !subjectForm.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a subject name",
        variant: "destructive",
      });
      return;
    }
    
    updateSubjectMutation.mutate({
      id: editingSubject.id,
      data: {
        name: subjectForm.name,
        description: subjectForm.description || null,
        orderIndex: subjectForm.orderIndex,
      },
    });
  };

  const handleDeleteSubject = (subjectId: string) => {
    if (confirm("Are you sure you want to delete this subject? This will also delete all videos in this subject.")) {
      deleteSubjectMutation.mutate(subjectId);
    }
  };

  const handleEditVideo = (video: VideoType) => {
    setEditingVideo(video);
    setVideoForm({
      title: video.title,
      description: video.description || "",
      youtubeVideoId: video.youtubeVideoId,
      duration: video.duration || 0,
      orderIndex: video.orderIndex || 0,
    });
    setIsEditVideoDialogOpen(true);
  };

  const handleUpdateVideo = () => {
    if (!editingVideo || !videoForm.title.trim() || !videoForm.youtubeVideoId.trim()) {
      toast({
        title: "Error",
        description: "Please enter video title and YouTube video ID",
        variant: "destructive",
      });
      return;
    }

    // Extract video ID from URL if needed
    const { videoId, isValid } = extractYouTubeVideoId(videoForm.youtubeVideoId);
    
    if (!isValid || !videoId) {
      toast({
        title: "Invalid YouTube URL",
        description: "Please enter a valid YouTube URL or video ID",
        variant: "destructive",
      });
      return;
    }
    
    updateVideoMutation.mutate({
      id: editingVideo.id,
      data: {
        title: videoForm.title,
        description: videoForm.description || null,
        youtubeVideoId: videoId,
        duration: videoForm.duration || null,
        orderIndex: videoForm.orderIndex,
      },
    });
  };

  const handleDeleteVideo = (videoId: string) => {
    if (confirm("Are you sure you want to delete this video?")) {
      deleteVideoMutation.mutate(videoId);
    }
  };

  const handleDeleteBatch = (batchId: string) => {
    if (confirm("Are you sure you want to delete this batch? This action cannot be undone.")) {
      deleteBatchMutation.mutate(batchId);
    }
  };

  // Course handler functions
  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.name.trim()) {
      toast({
        title: "Error",
        description: "Course name is required",
        variant: "destructive",
      });
      return;
    }
    createCourseMutation.mutate({
      ...courseForm,
      batchId: selectedBatch!.id
    });
  };

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course);
    setCourseForm({
      name: course.name,
      description: course.description || "",
      thumbnailUrl: course.thumbnailUrl || "",
      orderIndex: course.orderIndex ?? 0,
      isActive: course.isActive ?? true
    });
    setIsEditCourseDialogOpen(true);
  };

  const handleUpdateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourse) return;
    updateCourseMutation.mutate({ id: editingCourse.id, data: courseForm });
  };

  const handleDeleteCourse = (courseId: string) => {
    if (confirm("Are you sure you want to delete this course? This will also delete all subjects and videos in this course.")) {
      deleteCourseMutation.mutate(courseId);
    }
  };

  const handleCreateSubject = () => {
    if (!subjectForm.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a subject name",
        variant: "destructive",
      });
      return;
    }
    
    createSubjectMutation.mutate({
      name: subjectForm.name,
      description: subjectForm.description || null,
      batchId: selectedCourse?.batchId || selectedBatch!.id,
      courseId: selectedCourse?.id || null,
      orderIndex: subjectForm.orderIndex,
    });
  };

  const handleCreateVideo = () => {
    if (!videoForm.title.trim() || !videoForm.youtubeVideoId.trim()) {
      toast({
        title: "Error",
        description: "Please enter video title and YouTube video ID",
        variant: "destructive",
      });
      return;
    }

    // Extract video ID from URL if needed
    const { videoId, isValid } = extractYouTubeVideoId(videoForm.youtubeVideoId);
    
    if (!isValid || !videoId) {
      toast({
        title: "Invalid YouTube URL",
        description: "Please enter a valid YouTube URL or video ID",
        variant: "destructive",
      });
      return;
    }
    
    createVideoMutation.mutate({
      title: videoForm.title,
      description: videoForm.description || null,
      youtubeVideoId: videoId,
      duration: videoForm.duration || null,
      subjectId: selectedSubject?.id || null,
      courseId: selectedCourse?.id || null,
      batchId: selectedBatch!.id,
      orderIndex: videoForm.orderIndex,
      isActive: true,
    });
  };

  const handleAdToggle = (setting: keyof AdSettings, enabled: boolean) => {
    updateAdSettingsMutation.mutate({ [setting]: enabled });
  };

  const disableAllAds = () => {
    updateAdSettingsMutation.mutate({
      rewardedAdsEnabled: false,
      bannerAdsEnabled: false,
      interstitialAdsEnabled: false,
    });
  };

  const enableAllAds = () => {
    updateAdSettingsMutation.mutate({
      rewardedAdsEnabled: true,
      bannerAdsEnabled: true,
      interstitialAdsEnabled: true,
    });
  };

  const handleCreatePlatformVideo = () => {
    if (!platformVideoForm.title.trim() || !platformVideoForm.videoUrl.trim()) {
      toast({
        title: "Error",
        description: "Please enter video title and URL",
        variant: "destructive",
      });
      return;
    }

    createPlatformVideoMutation.mutate({
      title: platformVideoForm.title,
      description: platformVideoForm.description || null,
      platform: platformVideoForm.platform,
      videoId: platformVideoForm.videoId || "",
      videoUrl: platformVideoForm.videoUrl,
      durationSeconds: platformVideoForm.duration || null,
      subjectId: selectedSubject?.id || null,
      courseId: selectedCourse?.id || null,
      batchId: selectedBatch!.id,
      orderIndex: platformVideoForm.orderIndex,
      isActive: true,
    });
  };

  // PDF Handler Functions
  const handleCreatePdfFolder = () => {
    if (!pdfFolderForm.name.trim()) {
      toast({ title: "Error", description: "Please enter a folder name", variant: "destructive" });
      return;
    }
    createPdfFolderMutation.mutate(pdfFolderForm);
  };

  const handleCreatePdfCategory = () => {
    if (!pdfCategoryForm.name.trim()) {
      toast({ title: "Error", description: "Please enter a category name", variant: "destructive" });
      return;
    }
    createPdfCategoryMutation.mutate(pdfCategoryForm);
  };

  const handleCreatePdfDocument = () => {
    if (!pdfDocumentForm.title.trim() || !pdfDocumentForm.fileUrl.trim()) {
      toast({ title: "Error", description: "Please enter document title and file URL", variant: "destructive" });
      return;
    }
    createPdfDocumentMutation.mutate(pdfDocumentForm);
  };

  // PPT Handler Functions
  const handleCreatePptFolder = () => {
    if (!pptFolderForm.name.trim()) {
      toast({ title: "Error", description: "Please enter a folder name", variant: "destructive" });
      return;
    }
    createPptFolderMutation.mutate(pptFolderForm);
  };

  const handleCreatePptCategory = () => {
    if (!pptCategoryForm.name.trim()) {
      toast({ title: "Error", description: "Please enter a category name", variant: "destructive" });
      return;
    }
    createPptCategoryMutation.mutate(pptCategoryForm);
  };

  const handleCreatePptDocument = () => {
    if (!pptDocumentForm.title.trim() || !pptDocumentForm.fileUrl.trim()) {
      toast({ title: "Error", description: "Please enter document title and file URL", variant: "destructive" });
      return;
    }
    createPptDocumentMutation.mutate(pptDocumentForm);
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Crown className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600">Manage content and settings</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Badge variant="secondary">Admin</Badge>
                <span className="text-sm text-gray-600">{(user as any)?.email || 'Admin User'}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Card className="bg-white shadow">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border-b border-gray-200 px-6">
              <TabsList className="h-auto p-0 bg-transparent">
                <div className="flex space-x-8">
                  <TabsTrigger 
                    value="batches" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Video Content
                  </TabsTrigger>
                  <TabsTrigger 
                    value="multi-platform" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <Video className="h-4 w-4 mr-2" />
                    Multi-Platform Videos
                  </TabsTrigger>
                  <TabsTrigger 
                    value="pdf-contents" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    PDF Contents
                  </TabsTrigger>
                  <TabsTrigger 
                    value="ppt-contents" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <Presentation className="h-4 w-4 mr-2" />
                    PPT Contents
                  </TabsTrigger>
                  <TabsTrigger 
                    value="ads" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <DollarSign className="h-4 w-4 mr-2" />
                    Advertisement Settings
                  </TabsTrigger>
                  <TabsTrigger 
                    value="brand-promotions" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <PlayCircle className="h-4 w-4 mr-2" />
                    Brand Partnerships
                  </TabsTrigger>
                  <TabsTrigger 
                    value="banner-ads" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <SettingsIcon className="h-4 w-4 mr-2" />
                    Banner Ads
                  </TabsTrigger>
                </div>
              </TabsList>
            </div>

            <TabsContent value="batches" className="p-6 mt-0">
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
                // Batch list view
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">Manage Batches</h3>
                    <Dialog open={isCreateBatchDialogOpen} onOpenChange={setIsCreateBatchDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-blue-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Create Batch
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Create New Batch</DialogTitle>
                          <DialogDescription>
                            Create a new learning batch. You can add subjects and videos later.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="name" className="text-right">
                              Name
                            </Label>
                            <Input
                              id="name"
                              value={batchForm.name}
                              onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                              className="col-span-3"
                              placeholder="e.g., Advanced Mathematics"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="description" className="text-right">
                              Description
                            </Label>
                            <Textarea
                              id="description"
                              value={batchForm.description}
                              onChange={(e) => setBatchForm({ ...batchForm, description: e.target.value })}
                              className="col-span-3"
                              placeholder="Brief description of the batch..."
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="thumbnailUrl" className="text-right">
                              Thumbnail URL
                            </Label>
                            <Input
                              id="thumbnailUrl"
                              value={batchForm.thumbnailUrl}
                              onChange={(e) => setBatchForm({ ...batchForm, thumbnailUrl: e.target.value })}
                              className="col-span-3"
                              placeholder="https://example.com/image.jpg"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="isActive" className="text-right">
                              Active
                            </Label>
                            <Switch
                              id="isActive"
                              checked={batchForm.isActive}
                              onCheckedChange={(checked) => setBatchForm({ ...batchForm, isActive: checked })}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            onClick={handleCreateBatch}
                            disabled={createBatchMutation.isPending}
                          >
                            {createBatchMutation.isPending ? "Creating..." : "Create Batch"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  
                  {batchesLoading ? (
                    <div className="grid gap-4">
                      {[...Array(3)].map((_, i) => (
                        <Card key={i} className="border border-gray-200">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <Skeleton className="h-6 w-48 mb-2" />
                                <Skeleton className="h-4 w-64 mb-4" />
                                <div className="flex items-center space-x-2">
                                  <Skeleton className="h-6 w-16" />
                                  <Skeleton className="h-4 w-32" />
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Skeleton className="h-8 w-16" />
                                <Skeleton className="h-8 w-16" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {batches.map((batch: Batch) => (
                        <Card key={batch.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex space-x-4 flex-1">
                                {batch.thumbnailUrl && (
                                  <div className="flex-shrink-0">
                                    <img 
                                      src={batch.thumbnailUrl} 
                                      alt={batch.name}
                                      className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                      }}
                                    />
                                  </div>
                                )}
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
                                  <div className="flex items-center space-x-2">
                                    <Badge variant={batch.isActive ? "default" : "secondary"}>
                                      {batch.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                    <span className="text-sm text-gray-500">
                                      Created {new Date(batch.createdAt!).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex space-x-2 flex-wrap gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBatch(batch);
                                  }}
                                >
                                  <FolderOpen className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBatch(batch);
                                    setSelectedSubject(null);
                                    setIsCreateVideoDialogOpen(true);
                                  }}
                                >
                                  <Video className="h-4 w-4 mr-1" />
                                  Add YT Video
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBatch(batch);
                                    setSelectedSubject(null);
                                    setIsCreatePlatformVideoDialogOpen(true);
                                  }}
                                >
                                  <PlayCircle className="h-4 w-4 mr-1" />
                                  Add Platform Video
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditBatch(batch);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4 mr-1" />
                                  Edit
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-red-600 hover:text-red-700"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteBatch(batch.id);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ) : !selectedCourse ? (
                // Course list view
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
                    <div className="flex space-x-2">
                      <Dialog open={isCreateCourseDialogOpen} onOpenChange={setIsCreateCourseDialogOpen}>
                        <DialogTrigger asChild>
                          <Button className="bg-primary hover:bg-blue-700">
                            <Plus className="h-4 w-4 mr-2" />
                            Create Course
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                          <DialogHeader>
                            <DialogTitle>Create New Course</DialogTitle>
                            <DialogDescription>
                              Create a new course folder within {selectedBatch.name}.
                            </DialogDescription>
                          </DialogHeader>
                          <form onSubmit={handleCreateCourse}>
                            <div className="grid gap-4 py-4">
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="course-name" className="text-right">
                                  Name
                                </Label>
                                <Input
                                  id="course-name"
                                  value={courseForm.name}
                                  onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                                  className="col-span-3"
                                  placeholder="e.g., Advanced Mathematics"
                                  required
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="course-description" className="text-right">
                                  Description
                                </Label>
                                <Textarea
                                  id="course-description"
                                  value={courseForm.description}
                                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                                  className="col-span-3"
                                  placeholder="Brief description of the course..."
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="course-thumbnail" className="text-right">
                                  Thumbnail URL
                                </Label>
                                <Input
                                  id="course-thumbnail"
                                  value={courseForm.thumbnailUrl}
                                  onChange={(e) => setCourseForm({ ...courseForm, thumbnailUrl: e.target.value })}
                                  className="col-span-3"
                                  placeholder="https://example.com/image.jpg"
                                />
                              </div>
                              <div className="grid grid-cols-4 items-center gap-4">
                                <Label htmlFor="course-order" className="text-right">
                                  Order
                                </Label>
                                <Input
                                  id="course-order"
                                  type="number"
                                  value={courseForm.orderIndex}
                                  onChange={(e) => setCourseForm({ ...courseForm, orderIndex: parseInt(e.target.value) || 0 })}
                                  className="col-span-3"
                                  placeholder="0"
                                />
                              </div>
                            </div>
                            <DialogFooter>
                              <Button 
                                type="submit" 
                                disabled={createCourseMutation.isPending}
                              >
                                {createCourseMutation.isPending ? "Creating..." : "Create Course"}
                              </Button>
                            </DialogFooter>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                  
                  {coursesLoading ? (
                    <div className="grid gap-4">
                      {[...Array(3)].map((_, i) => (
                        <Card key={i} className="border border-gray-200">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <Skeleton className="h-6 w-48 mb-2" />
                                <Skeleton className="h-4 w-64 mb-4" />
                              </div>
                              <div className="flex space-x-2">
                                <Skeleton className="h-8 w-16" />
                                <Skeleton className="h-8 w-16" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {courses.map((course: Course) => (
                        <Card key={course.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex space-x-4 flex-1">
                                {course.thumbnailUrl && (
                                  <div className="flex-shrink-0">
                                    <img 
                                      src={course.thumbnailUrl} 
                                      alt={course.name}
                                      className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                                      onError={(e) => {
                                        e.currentTarget.style.display = 'none';
                                      }}
                                    />
                                  </div>
                                )}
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
                                  <div className="flex items-center space-x-2">
                                    <Badge variant={course.isActive ? "default" : "secondary"}>
                                      {course.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                    <span className="text-sm text-gray-500">
                                      Order: {course.orderIndex}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              <div className="flex space-x-2 flex-wrap gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedCourse(course);
                                  }}
                                >
                                  <FolderOpen className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBatch(selectedBatch);
                                    setSelectedCourse(course);
                                    setSelectedSubject(null);
                                    setIsCreateVideoDialogOpen(true);
                                  }}
                                >
                                  <Video className="h-4 w-4 mr-1" />
                                  Add YT Video
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedBatch(selectedBatch);
                                    setSelectedCourse(course);
                                    setSelectedSubject(null);
                                    setIsCreatePlatformVideoDialogOpen(true);
                                  }}
                                >
                                  <PlayCircle className="h-4 w-4 mr-1" />
                                  Add Platform Video
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditCourse(course);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4 mr-1" />
                                  Edit
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-red-600 hover:text-red-700"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteCourse(course.id);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      {courses.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <FolderOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                          <p>No courses found. Create the first course to get started.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : !selectedSubject ? (
                // Subject list view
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
                    <div className="flex space-x-2">
                      <Dialog open={isCreateSubjectDialogOpen} onOpenChange={setIsCreateSubjectDialogOpen}>
                        <DialogTrigger asChild>
                          <Button className="bg-primary hover:bg-blue-700">
                            <Plus className="h-4 w-4 mr-2" />
                            Create Subject
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Create New Subject</DialogTitle>
                          <DialogDescription>
                            Create a new subject folder within {selectedCourse.name}.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="subject-name" className="text-right">
                              Name
                            </Label>
                            <Input
                              id="subject-name"
                              value={subjectForm.name}
                              onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                              className="col-span-3"
                              placeholder="e.g., Calculus Basics"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="subject-description" className="text-right">
                              Description
                            </Label>
                            <Textarea
                              id="subject-description"
                              value={subjectForm.description}
                              onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
                              className="col-span-3"
                              placeholder="Brief description of the subject..."
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="subject-order" className="text-right">
                              Order
                            </Label>
                            <Input
                              id="subject-order"
                              type="number"
                              value={subjectForm.orderIndex}
                              onChange={(e) => setSubjectForm({ ...subjectForm, orderIndex: parseInt(e.target.value) || 0 })}
                              className="col-span-3"
                              placeholder="0"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            onClick={handleCreateSubject}
                            disabled={createSubjectMutation.isPending}
                          >
                            {createSubjectMutation.isPending ? "Creating..." : "Create Subject"}
                          </Button>
                        </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                  
                  {subjectsLoading ? (
                    <div className="grid gap-4">
                      {[...Array(3)].map((_, i) => (
                        <Card key={i} className="border border-gray-200">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <Skeleton className="h-6 w-48 mb-2" />
                                <Skeleton className="h-4 w-64 mb-4" />
                              </div>
                              <div className="flex space-x-2">
                                <Skeleton className="h-8 w-16" />
                                <Skeleton className="h-8 w-16" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {subjects.map((subject: Subject) => (
                        <Card key={subject.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div 
                                className="flex-1"
                                onClick={() => setSelectedSubject(subject)}
                              >
                                <div className="flex items-center space-x-2 mb-2">
                                  <FolderOpen className="h-5 w-5 text-green-600" />
                                  <h4 className="text-lg font-medium text-gray-900">{subject.name}</h4>
                                </div>
                                {subject.description && (
                                  <p className="text-gray-600 text-sm mb-3">{subject.description}</p>
                                )}
                                <span className="text-sm text-gray-500">
                                  Order: {subject.orderIndex}
                                </span>
                              </div>
                              <div className="flex space-x-2 flex-wrap gap-2">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSubject(subject);
                                  }}
                                >
                                  <FolderOpen className="h-4 w-4 mr-1" />
                                  View
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  className="bg-red-50 hover:bg-red-100 text-red-700 border-red-200"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSubject(subject);
                                    setIsCreateVideoDialogOpen(true);
                                  }}
                                >
                                  <Video className="h-4 w-4 mr-1" />
                                  Add YT Video
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  className="bg-blue-50 hover:bg-blue-100 text-blue-700 border-blue-200"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedSubject(subject);
                                    setIsCreatePlatformVideoDialogOpen(true);
                                  }}
                                >
                                  <PlayCircle className="h-4 w-4 mr-1" />
                                  Add Platform Video
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditSubject(subject);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4 mr-1" />
                                  Edit
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-red-600 hover:text-red-700"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteSubject(subject.id);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      {subjects.length === 0 && (
                        <div className="text-center py-12">
                          <FolderOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-600">No subjects created yet. Create your first subject to get started.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                // Video list view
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
                        Videos in {selectedSubject.name}
                      </h3>
                    </div>
                    <div className="flex space-x-2">
                      <Dialog open={isCreateVideoDialogOpen} onOpenChange={setIsCreateVideoDialogOpen}>
                        <DialogTrigger asChild>
                          <Button className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200">
                            <Video className="h-4 w-4 mr-2" />
                            Add YouTube Video
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[525px]">
                        <DialogHeader>
                          <DialogTitle>Add New Video</DialogTitle>
                          <DialogDescription>
                            Add an unlisted YouTube video to {selectedSubject.name}.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="video-title" className="text-right">
                              Title
                            </Label>
                            <Input
                              id="video-title"
                              value={videoForm.title}
                              onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                              className="col-span-3"
                              placeholder="e.g., Introduction to Functions"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="video-description" className="text-right">
                              Description
                            </Label>
                            <Textarea
                              id="video-description"
                              value={videoForm.description}
                              onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                              className="col-span-3"
                              placeholder="Brief description of the video content..."
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="video-id" className="text-right">
                              YouTube URL/ID
                            </Label>
                            <div className="col-span-3 space-y-2">
                              <Input
                                id="video-id"
                                value={videoForm.youtubeVideoId}
                                onChange={(e) => setVideoForm({ ...videoForm, youtubeVideoId: e.target.value })}
                                placeholder="Paste any YouTube URL or Video ID"
                              />
                              <p className="text-xs text-gray-500">
                                Accepts: youtube.com/watch?v=..., youtu.be/..., youtube.com/embed/..., or just the video ID
                              </p>
                            </div>
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="video-duration" className="text-right">
                              Duration (min)
                            </Label>
                            <Input
                              id="video-duration"
                              type="number"
                              value={videoForm.duration}
                              onChange={(e) => setVideoForm({ ...videoForm, duration: parseInt(e.target.value) || 0 })}
                              className="col-span-3"
                              placeholder="0"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="video-order" className="text-right">
                              Order
                            </Label>
                            <Input
                              id="video-order"
                              type="number"
                              value={videoForm.orderIndex}
                              onChange={(e) => setVideoForm({ ...videoForm, orderIndex: parseInt(e.target.value) || 0 })}
                              className="col-span-3"
                              placeholder="0"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            onClick={handleCreateVideo}
                            disabled={createVideoMutation.isPending}
                          >
                            {createVideoMutation.isPending ? "Adding..." : "Add Video"}
                          </Button>
                        </DialogFooter>
                        </DialogContent>
                      </Dialog>
                      
                      <Dialog open={isCreatePlatformVideoDialogOpen} onOpenChange={setIsCreatePlatformVideoDialogOpen}>
                        <DialogTrigger asChild>
                          <Button className="bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200">
                            <PlayCircle className="h-4 w-4 mr-2" />
                            Add Platform Video
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[700px]">
                          <DialogHeader>
                            <DialogTitle>Add Platform Video</DialogTitle>
                            <DialogDescription>
                              Add a video from Facebook, Vimeo, Dailymotion, Twitch, or Telegram.
                            </DialogDescription>
                          </DialogHeader>
                          <div className="grid gap-4 py-4">
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="platform-video-title" className="text-right">
                                Title
                              </Label>
                              <Input
                                id="platform-video-title"
                                value={platformVideoForm.title}
                                onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, title: e.target.value })}
                                className="col-span-3"
                                placeholder="e.g., Introduction to Functions"
                              />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="platform-video-description" className="text-right">
                                Description
                              </Label>
                              <Textarea
                                id="platform-video-description"
                                value={platformVideoForm.description}
                                onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, description: e.target.value })}
                                className="col-span-3"
                                placeholder="Brief description of the video content..."
                              />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="platform-type" className="text-right">
                                Platform
                              </Label>
                              <Select 
                                value={platformVideoForm.platform} 
                                onValueChange={(value) => setPlatformVideoForm({ ...platformVideoForm, platform: value as "facebook" | "vimeo" | "dailymotion" | "twitch" | "telegram" })}
                              >
                                <SelectTrigger className="col-span-3">
                                  <SelectValue placeholder="Select video platform" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="facebook">Facebook</SelectItem>
                                  <SelectItem value="vimeo">Vimeo</SelectItem>
                                  <SelectItem value="dailymotion">Dailymotion</SelectItem>
                                  <SelectItem value="twitch">Twitch</SelectItem>
                                  <SelectItem value="telegram">Telegram</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="platform-video-url" className="text-right">
                                Video URL
                              </Label>
                              <div className="col-span-3 space-y-2">
                                <Input
                                  id="platform-video-url"
                                  value={platformVideoForm.videoUrl}
                                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, videoUrl: e.target.value })}
                                  placeholder="Paste the full video URL"
                                />
                                <p className="text-xs text-gray-500">
                                  Paste the complete URL from the platform (e.g., facebook.com/watch?v=..., vimeo.com/...)
                                </p>
                              </div>
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="platform-video-duration" className="text-right">
                                Duration (min)
                              </Label>
                              <Input
                                id="platform-video-duration"
                                type="number"
                                value={platformVideoForm.duration}
                                onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, duration: parseInt(e.target.value) || 0 })}
                                className="col-span-3"
                                placeholder="0"
                              />
                            </div>
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="platform-video-order" className="text-right">
                                Order
                              </Label>
                              <Input
                                id="platform-video-order"
                                type="number"
                                value={platformVideoForm.orderIndex}
                                onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, orderIndex: parseInt(e.target.value) || 0 })}
                                className="col-span-3"
                                placeholder="0"
                              />
                            </div>
                          </div>
                          <DialogFooter>
                            <Button 
                              type="submit" 
                              onClick={handleCreatePlatformVideo}
                              disabled={createPlatformVideoMutation.isPending}
                            >
                              {createPlatformVideoMutation.isPending ? "Adding..." : "Add Platform Video"}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                  
                  {videosLoading ? (
                    <div className="grid gap-4">
                      {[...Array(3)].map((_, i) => (
                        <Card key={i} className="border border-gray-200">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <Skeleton className="h-6 w-48 mb-2" />
                                <Skeleton className="h-4 w-64 mb-4" />
                              </div>
                              <div className="flex space-x-2">
                                <Skeleton className="h-8 w-16" />
                                <Skeleton className="h-8 w-16" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {videos.map((video: VideoType) => (
                        <Card key={video.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <Video className="h-5 w-5 text-red-600" />
                                  <h4 className="text-lg font-medium text-gray-900">{video.title}</h4>
                                </div>
                                {video.description && (
                                  <p className="text-gray-600 text-sm mb-3">{video.description}</p>
                                )}
                                <div className="flex items-center space-x-4 text-sm text-gray-500">
                                  <span>Order: {video.orderIndex}</span>
                                  {video.duration && <span>Duration: {video.duration} min</span>}
                                  <span>Video ID: {video.youtubeVideoId}</span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => {
                                    handleEditVideo(video);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4 mr-1" />
                                  Edit
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm" 
                                  className="text-red-600 hover:text-red-700"
                                  onClick={() => {
                                    handleDeleteVideo(video.id);
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                      {videos.length === 0 && (
                        <div className="text-center py-12">
                          <Video className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <p className="text-gray-600">No videos added yet. Add your first unlisted YouTube video to get started.</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Edit Batch Dialog */}
              <Dialog open={isEditBatchDialogOpen} onOpenChange={setIsEditBatchDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Edit Batch</DialogTitle>
                    <DialogDescription>
                      Update the batch information.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-name" className="text-right">
                        Name
                      </Label>
                      <Input
                        id="edit-name"
                        value={batchForm.name}
                        onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                        className="col-span-3"
                        placeholder="e.g., Advanced Mathematics"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-description" className="text-right">
                        Description
                      </Label>
                      <Textarea
                        id="edit-description"
                        value={batchForm.description}
                        onChange={(e) => setBatchForm({ ...batchForm, description: e.target.value })}
                        className="col-span-3"
                        placeholder="Brief description of the batch..."
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-thumbnailUrl" className="text-right">
                        Thumbnail URL
                      </Label>
                      <Input
                        id="edit-thumbnailUrl"
                        value={batchForm.thumbnailUrl}
                        onChange={(e) => setBatchForm({ ...batchForm, thumbnailUrl: e.target.value })}
                        className="col-span-3"
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-isActive" className="text-right">
                        Active
                      </Label>
                      <Switch
                        id="edit-isActive"
                        checked={batchForm.isActive || false}
                        onCheckedChange={(checked) => setBatchForm({ ...batchForm, isActive: checked })}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button 
                      type="submit" 
                      onClick={handleUpdateBatch}
                      disabled={updateBatchMutation.isPending}
                    >
                      {updateBatchMutation.isPending ? "Updating..." : "Update Batch"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Edit Subject Dialog */}
              <Dialog open={isEditSubjectDialogOpen} onOpenChange={setIsEditSubjectDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Edit Subject</DialogTitle>
                    <DialogDescription>
                      Update the subject information.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-subject-name" className="text-right">
                        Name
                      </Label>
                      <Input
                        id="edit-subject-name"
                        value={subjectForm.name}
                        onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                        className="col-span-3"
                        placeholder="e.g., Calculus Basics"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-subject-description" className="text-right">
                        Description
                      </Label>
                      <Textarea
                        id="edit-subject-description"
                        value={subjectForm.description}
                        onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
                        className="col-span-3"
                        placeholder="Brief description of the subject..."
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-subject-order" className="text-right">
                        Order
                      </Label>
                      <Input
                        id="edit-subject-order"
                        type="number"
                        value={subjectForm.orderIndex}
                        onChange={(e) => setSubjectForm({ ...subjectForm, orderIndex: parseInt(e.target.value) || 0 })}
                        className="col-span-3"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button 
                      type="submit" 
                      onClick={handleUpdateSubject}
                      disabled={updateSubjectMutation.isPending}
                    >
                      {updateSubjectMutation.isPending ? "Updating..." : "Update Subject"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Edit Video Dialog */}
              <Dialog open={isEditVideoDialogOpen} onOpenChange={setIsEditVideoDialogOpen}>
                <DialogContent className="sm:max-w-[525px]">
                  <DialogHeader>
                    <DialogTitle>Edit Video</DialogTitle>
                    <DialogDescription>
                      Update the video information.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-video-title" className="text-right">
                        Title
                      </Label>
                      <Input
                        id="edit-video-title"
                        value={videoForm.title}
                        onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                        className="col-span-3"
                        placeholder="e.g., Introduction to Functions"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-video-description" className="text-right">
                        Description
                      </Label>
                      <Textarea
                        id="edit-video-description"
                        value={videoForm.description}
                        onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                        className="col-span-3"
                        placeholder="Brief description of the video content..."
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-video-id" className="text-right">
                        YouTube URL/ID
                      </Label>
                      <div className="col-span-3 space-y-2">
                        <Input
                          id="edit-video-id"
                          value={videoForm.youtubeVideoId}
                          onChange={(e) => setVideoForm({ ...videoForm, youtubeVideoId: e.target.value })}
                          placeholder="Paste any YouTube URL or Video ID"
                        />
                        <p className="text-xs text-gray-500">
                          Accepts: youtube.com/watch?v=..., youtu.be/..., youtube.com/embed/..., or just the video ID
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-video-duration" className="text-right">
                        Duration (min)
                      </Label>
                      <Input
                        id="edit-video-duration"
                        type="number"
                        value={videoForm.duration}
                        onChange={(e) => setVideoForm({ ...videoForm, duration: parseInt(e.target.value) || 0 })}
                        className="col-span-3"
                        placeholder="0"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-video-order" className="text-right">
                        Order
                      </Label>
                      <Input
                        id="edit-video-order"
                        type="number"
                        value={videoForm.orderIndex}
                        onChange={(e) => setVideoForm({ ...videoForm, orderIndex: parseInt(e.target.value) || 0 })}
                        className="col-span-3"
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button 
                      type="submit" 
                      onClick={handleUpdateVideo}
                      disabled={updateVideoMutation.isPending}
                    >
                      {updateVideoMutation.isPending ? "Updating..." : "Update Video"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              {/* Edit Course Dialog */}
              <Dialog open={isEditCourseDialogOpen} onOpenChange={setIsEditCourseDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Edit Course</DialogTitle>
                    <DialogDescription>
                      Update the course information.
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleUpdateCourse}>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-course-name" className="text-right">
                          Name
                        </Label>
                        <Input
                          id="edit-course-name"
                          value={courseForm.name}
                          onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                          className="col-span-3"
                          placeholder="e.g., Advanced Mathematics"
                          required
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-course-description" className="text-right">
                          Description
                        </Label>
                        <Textarea
                          id="edit-course-description"
                          value={courseForm.description}
                          onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                          className="col-span-3"
                          placeholder="Brief description of the course..."
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-course-thumbnail" className="text-right">
                          Thumbnail URL
                        </Label>
                        <Input
                          id="edit-course-thumbnail"
                          value={courseForm.thumbnailUrl}
                          onChange={(e) => setCourseForm({ ...courseForm, thumbnailUrl: e.target.value })}
                          className="col-span-3"
                          placeholder="https://example.com/image.jpg"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-course-order" className="text-right">
                          Order
                        </Label>
                        <Input
                          id="edit-course-order"
                          type="number"
                          value={courseForm.orderIndex}
                          onChange={(e) => setCourseForm({ ...courseForm, orderIndex: parseInt(e.target.value) || 0 })}
                          className="col-span-3"
                          placeholder="0"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="edit-course-active" className="text-right">
                          Active
                        </Label>
                        <Switch
                          id="edit-course-active"
                          checked={courseForm.isActive}
                          onCheckedChange={(checked) => setCourseForm({ ...courseForm, isActive: checked })}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button 
                        type="submit" 
                        disabled={updateCourseMutation.isPending}
                      >
                        {updateCourseMutation.isPending ? "Updating..." : "Update Course"}
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            </TabsContent>

            <TabsContent value="ads" className="p-6 mt-0">
              <AdminAds />
            </TabsContent>

            <TabsContent value="brand-promotions" className="p-6 mt-0">
              <BrandPromotions />
            </TabsContent>

            <TabsContent value="banner-ads" className="p-6 mt-0">
              <BannerAdsControl />
            </TabsContent>

            {/* PDF Contents Management */}
            <TabsContent value="pdf-contents" className="p-6 mt-0">
              {/* PDF Navigation Breadcrumbs */}
              <div className="flex items-center gap-2 mb-6 text-sm text-gray-600">
                <button 
                  className={`hover:text-blue-600 ${!selectedPdfFolder ? 'font-semibold text-gray-900' : ''}`}
                  onClick={() => { setSelectedPdfFolder(null); setSelectedPdfCategory(null); }}
                >
                  PDF Folders
                </button>
                {selectedPdfFolder && (
                  <>
                    <span>/</span>
                    <button 
                      className={`hover:text-blue-600 ${!selectedPdfCategory ? 'font-semibold text-gray-900' : ''}`}
                      onClick={() => setSelectedPdfCategory(null)}
                    >
                      {selectedPdfFolder.name}
                    </button>
                  </>
                )}
                {selectedPdfCategory && (
                  <>
                    <span>/</span>
                    <span className="font-semibold text-gray-900">{selectedPdfCategory.name}</span>
                  </>
                )}
              </div>

              {/* PDF Content based on selection */}
              {!selectedPdfFolder ? (
                // PDF Folder list view
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">Manage PDF Folders</h3>
                    <Dialog open={isCreatePdfFolderDialogOpen} onOpenChange={setIsCreatePdfFolderDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-blue-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Create PDF Folder
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Create New PDF Folder</DialogTitle>
                          <DialogDescription>
                            Create a new PDF folder to organize your PDF documents.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="pdf-folder-name" className="text-right">
                              Name
                            </Label>
                            <Input
                              id="pdf-folder-name"
                              value={pdfFolderForm.name}
                              onChange={(e) => setPdfFolderForm({ ...pdfFolderForm, name: e.target.value })}
                              className="col-span-3"
                              placeholder="e.g., Engineering PDFs"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="pdf-folder-description" className="text-right">
                              Description
                            </Label>
                            <Textarea
                              id="pdf-folder-description"
                              value={pdfFolderForm.description}
                              onChange={(e) => setPdfFolderForm({ ...pdfFolderForm, description: e.target.value })}
                              className="col-span-3"
                              placeholder="Brief description of the PDF folder..."
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="pdf-folder-active" className="text-right">
                              Active
                            </Label>
                            <Switch
                              id="pdf-folder-active"
                              checked={pdfFolderForm.isActive}
                              onCheckedChange={(checked) => setPdfFolderForm({ ...pdfFolderForm, isActive: checked })}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            onClick={handleCreatePdfFolder}
                            disabled={createPdfFolderMutation.isPending}
                          >
                            {createPdfFolderMutation.isPending ? "Creating..." : "Create PDF Folder"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  
                  {pdfFoldersLoading ? (
                    <div className="grid gap-4">
                      {[...Array(3)].map((_, i) => (
                        <Card key={i} className="border border-gray-200">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <Skeleton className="h-6 w-48 mb-2" />
                                <Skeleton className="h-4 w-64 mb-4" />
                                <div className="flex items-center space-x-2">
                                  <Skeleton className="h-6 w-16" />
                                  <Skeleton className="h-4 w-32" />
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Skeleton className="h-8 w-16" />
                                <Skeleton className="h-8 w-16" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {pdfFolders.map((folder: any) => (
                        <Card key={folder.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div 
                                className="flex-1 cursor-pointer"
                                onClick={() => setSelectedPdfFolder(folder)}
                              >
                                <div className="flex items-center space-x-2 mb-2">
                                  <FolderOpen className="h-5 w-5 text-red-600" />
                                  <h4 className="text-lg font-medium text-gray-900">{folder.name}</h4>
                                </div>
                                {folder.description && (
                                  <p className="text-gray-600 text-sm mb-3">{folder.description}</p>
                                )}
                                <div className="flex items-center space-x-2">
                                  <Badge variant={folder.isActive ? "default" : "secondary"}>
                                    {folder.isActive ? "Active" : "Inactive"}
                                  </Badge>
                                  <span className="text-sm text-gray-500">
                                    Created {new Date(folder.createdAt!).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditPdfFolder(folder);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm('Are you sure you want to delete this PDF folder?')) {
                                      deletePdfFolderMutation.mutate(folder.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ) : !selectedPdfCategory ? (
                // PDF Category list view
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedPdfFolder(null)}
                      >
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Back
                      </Button>
                      <h3 className="text-lg font-semibold text-gray-900">
                        PDF Categories in {selectedPdfFolder.name}
                      </h3>
                    </div>
                    <Dialog open={isCreatePdfCategoryDialogOpen} onOpenChange={setIsCreatePdfCategoryDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-blue-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Create PDF Category
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Create New PDF Category</DialogTitle>
                          <DialogDescription>
                            Create a new PDF category within {selectedPdfFolder.name}.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="pdf-category-name" className="text-right">
                              Name
                            </Label>
                            <Input
                              id="pdf-category-name"
                              value={pdfCategoryForm.name}
                              onChange={(e) => setPdfCategoryForm({ ...pdfCategoryForm, name: e.target.value })}
                              className="col-span-3"
                              placeholder="e.g., Textbooks"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="pdf-category-description" className="text-right">
                              Description
                            </Label>
                            <Textarea
                              id="pdf-category-description"
                              value={pdfCategoryForm.description}
                              onChange={(e) => setPdfCategoryForm({ ...pdfCategoryForm, description: e.target.value })}
                              className="col-span-3"
                              placeholder="Brief description of the PDF category..."
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="pdf-category-order" className="text-right">
                              Order
                            </Label>
                            <Input
                              id="pdf-category-order"
                              type="number"
                              value={pdfCategoryForm.orderIndex}
                              onChange={(e) => setPdfCategoryForm({ ...pdfCategoryForm, orderIndex: parseInt(e.target.value) || 0 })}
                              className="col-span-3"
                              placeholder="0"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            onClick={handleCreatePdfCategory}
                            disabled={createPdfCategoryMutation.isPending}
                          >
                            {createPdfCategoryMutation.isPending ? "Creating..." : "Create PDF Category"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  
                  {pdfCategoriesLoading ? (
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
                      {pdfCategories.map((category: any) => (
                        <Card key={category.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div 
                                className="flex-1 cursor-pointer"
                                onClick={() => setSelectedPdfCategory(category)}
                              >
                                <div className="flex items-center space-x-2 mb-2">
                                  <FileText className="h-5 w-5 text-red-600" />
                                  <h4 className="text-lg font-medium text-gray-900">{category.name}</h4>
                                </div>
                                {category.description && (
                                  <p className="text-gray-600 text-sm mb-3">{category.description}</p>
                                )}
                                <div className="flex items-center space-x-2">
                                  <Badge variant={category.isActive ? "default" : "secondary"}>
                                    {category.isActive ? "Active" : "Inactive"}
                                  </Badge>
                                  <span className="text-sm text-gray-500">
                                    Order: {category.orderIndex}
                                  </span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditPdfCategory(category);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm('Are you sure you want to delete this PDF category?')) {
                                      deletePdfCategoryMutation.mutate(category.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                // PDF Documents list view
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedPdfCategory(null)}
                      >
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Back
                      </Button>
                      <h3 className="text-lg font-semibold text-gray-900">
                        PDF Documents in {selectedPdfCategory.name}
                      </h3>
                    </div>
                    <Dialog open={isCreatePdfDocumentDialogOpen} onOpenChange={setIsCreatePdfDocumentDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-blue-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Add PDF Document
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                          <DialogTitle>Add PDF Document</DialogTitle>
                          <DialogDescription>
                            Add a new PDF document to {selectedPdfCategory.name}.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="pdf-doc-title" className="text-right">
                              Title
                            </Label>
                            <Input
                              id="pdf-doc-title"
                              value={pdfDocumentForm.title}
                              onChange={(e) => setPdfDocumentForm({ ...pdfDocumentForm, title: e.target.value })}
                              className="col-span-3"
                              placeholder="PDF document title"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="pdf-doc-description" className="text-right">
                              Description
                            </Label>
                            <Textarea
                              id="pdf-doc-description"
                              value={pdfDocumentForm.description}
                              onChange={(e) => setPdfDocumentForm({ ...pdfDocumentForm, description: e.target.value })}
                              className="col-span-3"
                              placeholder="PDF document description (optional)"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right">Upload Type</Label>
                            <div className="col-span-3 flex gap-4">
                              <label className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  name="pdf-upload-type"
                                  value="upload"
                                  checked={pdfUploadType === 'upload'}
                                  onChange={() => setPdfUploadType('upload')}
                                />
                                <span>Upload File</span>
                              </label>
                              <label className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  name="pdf-upload-type"
                                  value="url"
                                  checked={pdfUploadType === 'url'}
                                  onChange={() => setPdfUploadType('url')}
                                />
                                <span>Embed URL</span>
                              </label>
                            </div>
                          </div>
                          {pdfUploadType === 'upload' ? (
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="pdf-file-upload" className="text-right">
                                PDF File
                              </Label>
                              <div className="col-span-3">
                                <Input
                                  id="pdf-file-upload"
                                  type="file"
                                  accept=".pdf"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      setPdfDocumentForm({ ...pdfDocumentForm, fileName: file.name });
                                    }
                                  }}
                                  className="cursor-pointer"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                  Upload a PDF file from your computer
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="pdf-embed-url" className="text-right">
                                PDF URL
                              </Label>
                              <Input
                                id="pdf-embed-url"
                                value={pdfDocumentForm.fileUrl}
                                onChange={(e) => setPdfDocumentForm({ ...pdfDocumentForm, fileUrl: e.target.value })}
                                className="col-span-3"
                                placeholder="https://example.com/document.pdf"
                              />
                            </div>
                          )}
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="pdf-doc-order" className="text-right">
                              Order
                            </Label>
                            <Input
                              id="pdf-doc-order"
                              type="number"
                              value={pdfDocumentForm.orderIndex}
                              onChange={(e) => setPdfDocumentForm({ ...pdfDocumentForm, orderIndex: parseInt(e.target.value) || 0 })}
                              className="col-span-3"
                              placeholder="0"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            onClick={handleCreatePdfDocument}
                            disabled={createPdfDocumentMutation.isPending}
                          >
                            {createPdfDocumentMutation.isPending ? "Creating..." : "Add PDF Document"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  
                  {pdfDocumentsLoading ? (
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
                      {pdfDocuments.map((document: any) => (
                        <Card key={document.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <FileText className="h-5 w-5 text-red-600" />
                                  <h4 className="text-lg font-medium text-gray-900">{document.title}</h4>
                                </div>
                                {document.description && (
                                  <p className="text-gray-600 text-sm mb-3">{document.description}</p>
                                )}
                                <div className="flex items-center space-x-2">
                                  <Badge variant={document.isActive ? "default" : "secondary"}>
                                    {document.isActive ? "Active" : "Inactive"}
                                  </Badge>
                                  <span className="text-sm text-gray-500">
                                    Order: {document.orderIndex}
                                  </span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditPdfDocument(document);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm('Are you sure you want to delete this PDF document?')) {
                                      deletePdfDocumentMutation.mutate(document.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                                {document.fileUrl && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      window.open(document.fileUrl, '_blank');
                                    }}
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            {/* PPT Contents Management */}
            <TabsContent value="ppt-contents" className="p-6 mt-0">
              {/* PPT Navigation Breadcrumbs */}
              <div className="flex items-center gap-2 mb-6 text-sm text-gray-600">
                <button 
                  className={`hover:text-blue-600 ${!selectedPptFolder ? 'font-semibold text-gray-900' : ''}`}
                  onClick={() => { setSelectedPptFolder(null); setSelectedPptCategory(null); }}
                >
                  PPT Folders
                </button>
                {selectedPptFolder && (
                  <>
                    <span>/</span>
                    <button 
                      className={`hover:text-blue-600 ${!selectedPptCategory ? 'font-semibold text-gray-900' : ''}`}
                      onClick={() => setSelectedPptCategory(null)}
                    >
                      {selectedPptFolder.name}
                    </button>
                  </>
                )}
                {selectedPptCategory && (
                  <>
                    <span>/</span>
                    <span className="font-semibold text-gray-900">{selectedPptCategory.name}</span>
                  </>
                )}
              </div>

              {/* PPT Content based on selection */}
              {!selectedPptFolder ? (
                // PPT Folder list view
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-semibold text-gray-900">Manage PPT Folders</h3>
                    <Dialog open={isCreatePptFolderDialogOpen} onOpenChange={setIsCreatePptFolderDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-blue-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Create PPT Folder
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Create New PPT Folder</DialogTitle>
                          <DialogDescription>
                            Create a new PPT folder to organize your presentation documents.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="ppt-folder-name" className="text-right">
                              Name
                            </Label>
                            <Input
                              id="ppt-folder-name"
                              value={pptFolderForm.name}
                              onChange={(e) => setPptFolderForm({ ...pptFolderForm, name: e.target.value })}
                              className="col-span-3"
                              placeholder="e.g., Business Presentations"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="ppt-folder-description" className="text-right">
                              Description
                            </Label>
                            <Textarea
                              id="ppt-folder-description"
                              value={pptFolderForm.description}
                              onChange={(e) => setPptFolderForm({ ...pptFolderForm, description: e.target.value })}
                              className="col-span-3"
                              placeholder="Brief description of the PPT folder..."
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="ppt-folder-active" className="text-right">
                              Active
                            </Label>
                            <Switch
                              id="ppt-folder-active"
                              checked={pptFolderForm.isActive}
                              onCheckedChange={(checked) => setPptFolderForm({ ...pptFolderForm, isActive: checked })}
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            onClick={handleCreatePptFolder}
                            disabled={createPptFolderMutation.isPending}
                          >
                            {createPptFolderMutation.isPending ? "Creating..." : "Create PPT Folder"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  
                  {pptFoldersLoading ? (
                    <div className="grid gap-4">
                      {[...Array(3)].map((_, i) => (
                        <Card key={i} className="border border-gray-200">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <Skeleton className="h-6 w-48 mb-2" />
                                <Skeleton className="h-4 w-64 mb-4" />
                                <div className="flex items-center space-x-2">
                                  <Skeleton className="h-6 w-16" />
                                  <Skeleton className="h-4 w-32" />
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Skeleton className="h-8 w-16" />
                                <Skeleton className="h-8 w-16" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {pptFolders.map((folder: any) => (
                        <Card key={folder.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div 
                                className="flex-1 cursor-pointer"
                                onClick={() => setSelectedPptFolder(folder)}
                              >
                                <div className="flex items-center space-x-2 mb-2">
                                  <FolderOpen className="h-5 w-5 text-orange-600" />
                                  <h4 className="text-lg font-medium text-gray-900">{folder.name}</h4>
                                </div>
                                {folder.description && (
                                  <p className="text-gray-600 text-sm mb-3">{folder.description}</p>
                                )}
                                <div className="flex items-center space-x-2">
                                  <Badge variant={folder.isActive ? "default" : "secondary"}>
                                    {folder.isActive ? "Active" : "Inactive"}
                                  </Badge>
                                  <span className="text-sm text-gray-500">
                                    Created {new Date(folder.createdAt!).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditPptFolder(folder);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm('Are you sure you want to delete this PPT folder?')) {
                                      deletePptFolderMutation.mutate(folder.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ) : !selectedPptCategory ? (
                // PPT Category list view
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedPptFolder(null)}
                      >
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Back
                      </Button>
                      <h3 className="text-lg font-semibold text-gray-900">
                        PPT Categories in {selectedPptFolder.name}
                      </h3>
                    </div>
                    <Dialog open={isCreatePptCategoryDialogOpen} onOpenChange={setIsCreatePptCategoryDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-blue-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Create PPT Category
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Create New PPT Category</DialogTitle>
                          <DialogDescription>
                            Create a new PPT category within {selectedPptFolder.name}.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="ppt-category-name" className="text-right">
                              Name
                            </Label>
                            <Input
                              id="ppt-category-name"
                              value={pptCategoryForm.name}
                              onChange={(e) => setPptCategoryForm({ ...pptCategoryForm, name: e.target.value })}
                              className="col-span-3"
                              placeholder="e.g., Lectures"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="ppt-category-description" className="text-right">
                              Description
                            </Label>
                            <Textarea
                              id="ppt-category-description"
                              value={pptCategoryForm.description}
                              onChange={(e) => setPptCategoryForm({ ...pptCategoryForm, description: e.target.value })}
                              className="col-span-3"
                              placeholder="Brief description of the PPT category..."
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="ppt-category-order" className="text-right">
                              Order
                            </Label>
                            <Input
                              id="ppt-category-order"
                              type="number"
                              value={pptCategoryForm.orderIndex}
                              onChange={(e) => setPptCategoryForm({ ...pptCategoryForm, orderIndex: parseInt(e.target.value) || 0 })}
                              className="col-span-3"
                              placeholder="0"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            onClick={handleCreatePptCategory}
                            disabled={createPptCategoryMutation.isPending}
                          >
                            {createPptCategoryMutation.isPending ? "Creating..." : "Create PPT Category"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  
                  {pptCategoriesLoading ? (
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
                      {pptCategories.map((category: any) => (
                        <Card key={category.id} className="border border-gray-200 hover:shadow-md transition-shadow cursor-pointer">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div 
                                className="flex-1 cursor-pointer"
                                onClick={() => setSelectedPptCategory(category)}
                              >
                                <div className="flex items-center space-x-2 mb-2">
                                  <Presentation className="h-5 w-5 text-orange-600" />
                                  <h4 className="text-lg font-medium text-gray-900">{category.name}</h4>
                                </div>
                                {category.description && (
                                  <p className="text-gray-600 text-sm mb-3">{category.description}</p>
                                )}
                                <div className="flex items-center space-x-2">
                                  <Badge variant={category.isActive ? "default" : "secondary"}>
                                    {category.isActive ? "Active" : "Inactive"}
                                  </Badge>
                                  <span className="text-sm text-gray-500">
                                    Order: {category.orderIndex}
                                  </span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditPptCategory(category);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm('Are you sure you want to delete this PPT category?')) {
                                      deletePptCategoryMutation.mutate(category.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                // PPT Documents list view
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedPptCategory(null)}
                      >
                        <ArrowLeft className="h-4 w-4 mr-1" />
                        Back
                      </Button>
                      <h3 className="text-lg font-semibold text-gray-900">
                        PPT Documents in {selectedPptCategory.name}
                      </h3>
                    </div>
                    <Dialog open={isCreatePptDocumentDialogOpen} onOpenChange={setIsCreatePptDocumentDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-blue-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Add PPT Document
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                          <DialogTitle>Add PPT Document</DialogTitle>
                          <DialogDescription>
                            Add a new PPT document to {selectedPptCategory.name}.
                          </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4">
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="ppt-doc-title" className="text-right">
                              Title
                            </Label>
                            <Input
                              id="ppt-doc-title"
                              value={pptDocumentForm.title}
                              onChange={(e) => setPptDocumentForm({ ...pptDocumentForm, title: e.target.value })}
                              className="col-span-3"
                              placeholder="PPT document title"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="ppt-doc-description" className="text-right">
                              Description
                            </Label>
                            <Textarea
                              id="ppt-doc-description"
                              value={pptDocumentForm.description}
                              onChange={(e) => setPptDocumentForm({ ...pptDocumentForm, description: e.target.value })}
                              className="col-span-3"
                              placeholder="PPT document description (optional)"
                            />
                          </div>
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label className="text-right">Upload Type</Label>
                            <div className="col-span-3 flex gap-4">
                              <label className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  name="ppt-upload-type"
                                  value="upload"
                                  checked={pptUploadType === 'upload'}
                                  onChange={() => setPptUploadType('upload')}
                                />
                                <span>Upload File</span>
                              </label>
                              <label className="flex items-center space-x-2">
                                <input
                                  type="radio"
                                  name="ppt-upload-type"
                                  value="url"
                                  checked={pptUploadType === 'url'}
                                  onChange={() => setPptUploadType('url')}
                                />
                                <span>Embed URL</span>
                              </label>
                            </div>
                          </div>
                          {pptUploadType === 'upload' ? (
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="ppt-file-upload" className="text-right">
                                PPT File
                              </Label>
                              <div className="col-span-3">
                                <Input
                                  id="ppt-file-upload"
                                  type="file"
                                  accept=".ppt,.pptx"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (file) {
                                      setPptDocumentForm({ ...pptDocumentForm, fileName: file.name });
                                    }
                                  }}
                                  className="cursor-pointer"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                  Upload a PPT/PPTX file from your computer
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-4 items-center gap-4">
                              <Label htmlFor="ppt-embed-url" className="text-right">
                                PPT URL
                              </Label>
                              <Input
                                id="ppt-embed-url"
                                value={pptDocumentForm.fileUrl}
                                onChange={(e) => setPptDocumentForm({ ...pptDocumentForm, fileUrl: e.target.value })}
                                className="col-span-3"
                                placeholder="https://example.com/presentation.pptx"
                              />
                            </div>
                          )}
                          <div className="grid grid-cols-4 items-center gap-4">
                            <Label htmlFor="ppt-doc-order" className="text-right">
                              Order
                            </Label>
                            <Input
                              id="ppt-doc-order"
                              type="number"
                              value={pptDocumentForm.orderIndex}
                              onChange={(e) => setPptDocumentForm({ ...pptDocumentForm, orderIndex: parseInt(e.target.value) || 0 })}
                              className="col-span-3"
                              placeholder="0"
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button 
                            type="submit" 
                            onClick={handleCreatePptDocument}
                            disabled={createPptDocumentMutation.isPending}
                          >
                            {createPptDocumentMutation.isPending ? "Creating..." : "Add PPT Document"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>
                  
                  {pptDocumentsLoading ? (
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
                      {pptDocuments.map((document: any) => (
                        <Card key={document.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="flex justify-between items-start">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-2">
                                  <Presentation className="h-5 w-5 text-orange-600" />
                                  <h4 className="text-lg font-medium text-gray-900">{document.title}</h4>
                                </div>
                                {document.description && (
                                  <p className="text-gray-600 text-sm mb-3">{document.description}</p>
                                )}
                                <div className="flex items-center space-x-2">
                                  <Badge variant={document.isActive ? "default" : "secondary"}>
                                    {document.isActive ? "Active" : "Inactive"}
                                  </Badge>
                                  <span className="text-sm text-gray-500">
                                    Order: {document.orderIndex}
                                  </span>
                                </div>
                              </div>
                              <div className="flex space-x-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleEditPptDocument(document);
                                  }}
                                >
                                  <Edit2 className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (confirm('Are you sure you want to delete this PPT document?')) {
                                      deletePptDocumentMutation.mutate(document.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                                {document.fileUrl && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      window.open(document.fileUrl, '_blank');
                                    }}
                                  >
                                    <ExternalLink className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </TabsContent>

            <TabsContent value="multi-platform" className="p-6 mt-0">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Multi-Platform Video Management</h3>
                    <p className="text-sm text-gray-600">Manage videos from Vimeo, Facebook, Dailymotion, Twitch, and other platforms</p>
                  </div>
                  <Button onClick={() => setIsCreatePlatformVideoDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Platform Video
                  </Button>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Video className="h-5 w-5" />
                      Platform Video Support
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-red-100 rounded flex items-center justify-center">
                            <span className="text-red-600 font-bold">Y</span>
                          </div>
                          <span className="font-medium">YouTube</span>
                        </div>
                        <Badge variant="secondary">Main Platform</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                            <span className="text-blue-600 font-bold">V</span>
                          </div>
                          <span className="font-medium">Vimeo</span>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-200">✓ Supported</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                            <span className="text-blue-600 font-bold">F</span>
                          </div>
                          <span className="font-medium">Facebook</span>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-200">✓ Supported</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-orange-100 rounded flex items-center justify-center">
                            <span className="text-orange-600 font-bold">D</span>
                          </div>
                          <span className="font-medium">Dailymotion</span>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-200">✓ Supported</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center">
                            <span className="text-purple-600 font-bold">T</span>
                          </div>
                          <span className="font-medium">Twitch</span>
                        </div>
                        <Badge variant="outline" className="text-green-600 border-green-200">✓ Supported</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                            <span className="text-gray-600 font-bold">T</span>
                          </div>
                          <span className="font-medium">Telegram</span>
                        </div>
                        <Badge variant="outline" className="text-yellow-600 border-yellow-200">⚠ Limited</Badge>
                      </div>
                    </div>
                    
                    <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">About Telegram Video Support</h4>
                      <p className="text-sm text-blue-700">
                        Telegram videos from private channels (like t.me/c/2281650605/2514) cannot be directly embedded due to privacy restrictions. 
                        Users need to be members of the channel to view such content. Public Telegram videos may work with external video 
                        extraction tools, but this requires additional setup and may violate terms of service.
                      </p>
                    </div>
                  </CardContent>
                </Card>

                {/* Platform Videos List */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Video className="h-5 w-5" />
                      Existing Platform Videos ({platformVideos.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {platformVideosLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <Skeleton key={i} className="h-16 w-full" />
                        ))}
                      </div>
                    ) : platformVideos.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Video className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>No platform videos added yet</p>
                        <p className="text-sm">Click "Add Platform Video" to get started</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {platformVideos.map((video) => (
                          <div key={video.id} className="flex items-center justify-between p-4 border rounded-lg">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                                <span className="text-gray-600 font-bold">
                                  {video.platform === 'vimeo' ? 'V' : 
                                   video.platform === 'facebook' ? 'F' : 
                                   video.platform === 'dailymotion' ? 'D' : 
                                   video.platform === 'twitch' ? 'T' : 
                                   video.platform === 'telegram' ? 'T' : '?'}
                                </span>
                              </div>
                              <div>
                                <h4 className="font-medium">{video.title}</h4>
                                <p className="text-sm text-gray-600 capitalize">
                                  {video.platform} • {video.isActive ? 'Active' : 'Inactive'}
                                </p>
                                <p className="text-xs text-gray-500 truncate max-w-md">
                                  {video.videoUrl}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge variant={video.isActive ? "default" : "secondary"}>
                                {video.isActive ? "Active" : "Inactive"}
                              </Badge>
                              <Button variant="outline" size="sm">
                                <Edit2 className="h-3 w-3" />
                              </Button>
                              <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </Card>

        {/* Platform Video Creation Dialog */}
        <Dialog open={isCreatePlatformVideoDialogOpen} onOpenChange={setIsCreatePlatformVideoDialogOpen}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Add Platform Video</DialogTitle>
              <DialogDescription>
                Add a video from Vimeo, Facebook, Dailymotion, Twitch, or other supported platforms.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-video-title" className="text-right">
                  Title
                </Label>
                <Input
                  id="platform-video-title"
                  value={platformVideoForm.title}
                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, title: e.target.value })}
                  className="col-span-3"
                  placeholder="Video title"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-video-platform" className="text-right">
                  Platform
                </Label>
                <Select
                  value={platformVideoForm.platform}
                  onValueChange={(value) => setPlatformVideoForm({ ...platformVideoForm, platform: value as any })}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vimeo">Vimeo</SelectItem>
                    <SelectItem value="facebook">Facebook</SelectItem>
                    <SelectItem value="dailymotion">Dailymotion</SelectItem>
                    <SelectItem value="twitch">Twitch</SelectItem>
                    <SelectItem value="peertube">PeerTube</SelectItem>
                    <SelectItem value="rumble">Rumble</SelectItem>
                    <SelectItem value="telegram">Telegram (Limited)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-video-url" className="text-right">
                  Video URL
                </Label>
                <Input
                  id="platform-video-url"
                  value={platformVideoForm.videoUrl}
                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, videoUrl: e.target.value })}
                  className="col-span-3"
                  placeholder="https://vimeo.com/123456789"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-video-id" className="text-right">
                  Video ID
                </Label>
                <Input
                  id="platform-video-id"
                  value={platformVideoForm.videoId}
                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, videoId: e.target.value })}
                  className="col-span-3"
                  placeholder="Optional: specific video ID"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-video-description" className="text-right">
                  Description
                </Label>
                <Textarea
                  id="platform-video-description"
                  value={platformVideoForm.description}
                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, description: e.target.value })}
                  className="col-span-3"
                  placeholder="Video description (optional)"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-video-duration" className="text-right">
                  Duration (seconds)
                </Label>
                <Input
                  id="platform-video-duration"
                  type="number"
                  value={platformVideoForm.duration}
                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, duration: parseInt(e.target.value) || 0 })}
                  className="col-span-3"
                  placeholder="0"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-video-order" className="text-right">
                  Order
                </Label>
                <Input
                  id="platform-video-order"
                  type="number"
                  value={platformVideoForm.orderIndex}
                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, orderIndex: parseInt(e.target.value) || 0 })}
                  className="col-span-3"
                  placeholder="0"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="submit" 
                onClick={handleCreatePlatformVideo}
                disabled={createPlatformVideoMutation.isPending}
              >
                {createPlatformVideoMutation.isPending ? "Creating..." : "Create Platform Video"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}