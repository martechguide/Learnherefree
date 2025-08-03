import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { 
  FolderOpen, 
  Video, 
  FileText, 
  Plus, 
  Edit2, 
  Trash2, 
  ArrowLeft, 
  Users, 
  PlayCircle,
  BookOpen,
  Settings
} from "lucide-react";
import type { 
  Batch, 
  Course, 
  Subject, 
  Video as VideoType, 
  Pdf, 
  InsertBatch, 
  InsertCourse, 
  InsertSubject, 
  InsertVideo, 
  InsertPdf 
} from "@shared/schema";
import { extractYouTubeVideoId } from "@/lib/youtube-utils";

export default function ContentManagement() {
  const { toast } = useToast();
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  
  // Dialog states
  const [isCreateBatchDialogOpen, setIsCreateBatchDialogOpen] = useState(false);
  const [isEditBatchDialogOpen, setIsEditBatchDialogOpen] = useState(false);
  const [isCreateCourseDialogOpen, setIsCreateCourseDialogOpen] = useState(false);
  const [isEditCourseDialogOpen, setIsEditCourseDialogOpen] = useState(false);
  const [isCreateSubjectDialogOpen, setIsCreateSubjectDialogOpen] = useState(false);
  const [isEditSubjectDialogOpen, setIsEditSubjectDialogOpen] = useState(false);
  const [isCreateVideoDialogOpen, setIsCreateVideoDialogOpen] = useState(false);
  const [isEditVideoDialogOpen, setIsEditVideoDialogOpen] = useState(false);
  const [isCreatePdfDialogOpen, setIsCreatePdfDialogOpen] = useState(false);
  const [isEditPdfDialogOpen, setIsEditPdfDialogOpen] = useState(false);
  
  // Form states
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [editingVideo, setEditingVideo] = useState<VideoType | null>(null);
  const [editingPdf, setEditingPdf] = useState<Pdf | null>(null);
  
  const [batchForm, setBatchForm] = useState<Partial<InsertBatch>>({
    name: "",
    description: "",
    thumbnailUrl: "",
    isActive: true
  });
  
  const [courseForm, setCourseForm] = useState<Partial<InsertCourse>>({
    name: "",
    description: "",
    thumbnailUrl: "",
    orderIndex: 0,
    isActive: true
  });
  
  const [subjectForm, setSubjectForm] = useState<Partial<InsertSubject>>({
    name: "",
    description: "",
    orderIndex: 0
  });
  
  const [videoForm, setVideoForm] = useState<Partial<InsertVideo>>({
    title: "",
    description: "",
    youtubeVideoId: "",
    duration: 0,
    orderIndex: 0
  });
  
  const [pdfForm, setPdfForm] = useState<Partial<InsertPdf>>({
    title: "",
    description: "",
    pdfUrl: "",
    thumbnailUrl: "",
    fileSize: 0,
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

  const { data: videos = [], isLoading: videosLoading } = useQuery<VideoType[]>({
    queryKey: ["/api/subjects", selectedSubject?.id, "videos"],
    enabled: !!selectedSubject?.id,
  });

  const { data: pdfs = [], isLoading: pdfsLoading } = useQuery<Pdf[]>({
    queryKey: ["/api/subjects", selectedSubject?.id, "pdfs"],
    enabled: !!selectedSubject?.id,
  });

  // Mutations
  const createBatchMutation = useMutation({
    mutationFn: async (batch: InsertBatch) => {
      return await apiRequest("POST", "/api/batches", batch);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      setIsCreateBatchDialogOpen(false);
      setBatchForm({ name: "", description: "", thumbnailUrl: "", isActive: true });
      toast({ title: "Success", description: "Batch created successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Please log in again", variant: "destructive" });
        setTimeout(() => window.location.href = "/api/login", 500);
      } else {
        toast({ title: "Error", description: "Failed to create batch", variant: "destructive" });
      }
    },
  });

  const updateBatchMutation = useMutation({
    mutationFn: async ({ id, batch }: { id: string; batch: Partial<InsertBatch> }) => {
      return await apiRequest("PATCH", `/api/batches/${id}`, batch);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      setIsEditBatchDialogOpen(false);
      setEditingBatch(null);
      toast({ title: "Success", description: "Batch updated successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Please log in again", variant: "destructive" });
        setTimeout(() => window.location.href = "/api/login", 500);
      } else {
        toast({ title: "Error", description: "Failed to update batch", variant: "destructive" });
      }
    },
  });

  const deleteBatchMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/batches/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      setSelectedBatch(null);
      toast({ title: "Success", description: "Batch deleted successfully" });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Please log in again", variant: "destructive" });
        setTimeout(() => window.location.href = "/api/login", 500);
      } else {
        toast({ title: "Error", description: "Failed to delete batch", variant: "destructive" });
      }
    },
  });

  // Reset forms when dialogs close
  const resetBatchForm = () => {
    setBatchForm({ name: "", description: "", thumbnailUrl: "", isActive: true });
    setEditingBatch(null);
  };

  // Handle batch actions
  const handleCreateBatch = () => {
    if (!batchForm.name) {
      toast({ title: "Error", description: "Batch name is required", variant: "destructive" });
      return;
    }
    createBatchMutation.mutate(batchForm as InsertBatch);
  };

  const handleEditBatch = (batch: Batch) => {
    setEditingBatch(batch);
    setBatchForm({
      name: batch.name,
      description: batch.description || "",
      thumbnailUrl: batch.thumbnailUrl || "",
      isActive: batch.isActive ?? true
    });
    setIsEditBatchDialogOpen(true);
  };

  const handleUpdateBatch = () => {
    if (!editingBatch || !batchForm.name) {
      toast({ title: "Error", description: "Batch name is required", variant: "destructive" });
      return;
    }
    updateBatchMutation.mutate({ id: editingBatch.id, batch: batchForm });
  };

  const handleDeleteBatch = (batch: Batch) => {
    if (confirm(`Are you sure you want to delete "${batch.name}"? This will delete all courses, subjects, videos, and PDFs in this batch.`)) {
      deleteBatchMutation.mutate(batch.id);
    }
  };

  // Navigation
  const goBack = () => {
    if (selectedSubject) {
      setSelectedSubject(null);
    } else if (selectedCourse) {
      setSelectedCourse(null);
    } else if (selectedBatch) {
      setSelectedBatch(null);
    }
  };

  const getBreadcrumb = () => {
    const items = ["Content Management"];
    if (selectedBatch) items.push(selectedBatch.name);
    if (selectedCourse) items.push(selectedCourse.name);
    if (selectedSubject) items.push(selectedSubject.name);
    return items.join(" > ");
  };

  // Loading states
  if (batchesLoading) {
    return <div className="space-y-4">
      <Skeleton className="h-8 w-64" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map(i => <Skeleton key={i} className="h-32" />)}
      </div>
    </div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {(selectedBatch || selectedCourse || selectedSubject) && (
            <Button variant="ghost" size="sm" onClick={goBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          )}
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{getBreadcrumb()}</h3>
            <p className="text-sm text-gray-500">
              {!selectedBatch ? "Manage your educational content" : 
               !selectedCourse ? "Manage courses in this batch" :
               !selectedSubject ? "Manage subjects in this course" :
               "Manage videos and documents"}
            </p>
          </div>
        </div>
        
        {!selectedBatch && (
          <Dialog open={isCreateBatchDialogOpen} onOpenChange={setIsCreateBatchDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Batch
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Batch</DialogTitle>
                <DialogDescription>
                  Create a new batch to organize your educational content.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Batch Name *</Label>
                  <Input
                    id="name"
                    value={batchForm.name || ""}
                    onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                    placeholder="e.g., JEE 2025 Batch"
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={batchForm.description || ""}
                    onChange={(e) => setBatchForm({ ...batchForm, description: e.target.value })}
                    placeholder="Brief description of the batch..."
                  />
                </div>
                <div>
                  <Label htmlFor="thumbnailUrl">Thumbnail URL</Label>
                  <Input
                    id="thumbnailUrl"
                    value={batchForm.thumbnailUrl || ""}
                    onChange={(e) => setBatchForm({ ...batchForm, thumbnailUrl: e.target.value })}
                    placeholder="https://example.com/thumbnail.jpg"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    id="isActive"
                    checked={batchForm.isActive ?? true}
                    onCheckedChange={(checked) => setBatchForm({ ...batchForm, isActive: checked })}
                  />
                  <Label htmlFor="isActive">Active</Label>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateBatchDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleCreateBatch}
                  disabled={createBatchMutation.isPending}
                >
                  {createBatchMutation.isPending ? "Creating..." : "Create Batch"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Content */}
      {!selectedBatch ? (
        /* Batch List */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {batches.map((batch) => (
            <Card key={batch.id} className="hover:shadow-md transition-shadow cursor-pointer">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg flex items-center space-x-2">
                      <FolderOpen className="h-5 w-5 text-blue-600" />
                      <span>{batch.name}</span>
                      {!batch.isActive && <Badge variant="secondary">Inactive</Badge>}
                    </CardTitle>
                    {batch.description && (
                      <CardDescription className="mt-2">{batch.description}</CardDescription>
                    )}
                  </div>
                  <div className="flex space-x-1">
                    <Button variant="ghost" size="sm" onClick={() => handleEditBatch(batch)}>
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteBatch(batch)}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => setSelectedBatch(batch)}
                >
                  View Courses
                </Button>
              </CardContent>
            </Card>
          ))}
          {batches.length === 0 && (
            <Card className="col-span-full">
              <CardContent className="text-center py-12">
                <FolderOpen className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No batches yet</h3>
                <p className="text-gray-500 mb-4">Create your first batch to start organizing content</p>
                <Button onClick={() => setIsCreateBatchDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Batch
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      ) : (
        /* Course/Subject/Content View - Placeholder for now */
        <Card>
          <CardContent className="text-center py-12">
            <Settings className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Course Management</h3>
            <p className="text-gray-500 mb-4">
              Course, subject, video, and PDF management features are being restored.
            </p>
            <p className="text-sm text-gray-400">
              Currently showing: {selectedBatch.name}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Edit Batch Dialog */}
      <Dialog open={isEditBatchDialogOpen} onOpenChange={(open) => {
        setIsEditBatchDialogOpen(open);
        if (!open) resetBatchForm();
      }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Batch</DialogTitle>
            <DialogDescription>
              Update batch information.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Batch Name *</Label>
              <Input
                id="edit-name"
                value={batchForm.name || ""}
                onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                placeholder="e.g., JEE 2025 Batch"
              />
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={batchForm.description || ""}
                onChange={(e) => setBatchForm({ ...batchForm, description: e.target.value })}
                placeholder="Brief description of the batch..."
              />
            </div>
            <div>
              <Label htmlFor="edit-thumbnailUrl">Thumbnail URL</Label>
              <Input
                id="edit-thumbnailUrl"
                value={batchForm.thumbnailUrl || ""}
                onChange={(e) => setBatchForm({ ...batchForm, thumbnailUrl: e.target.value })}
                placeholder="https://example.com/thumbnail.jpg"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch
                id="edit-isActive"
                checked={batchForm.isActive ?? true}
                onCheckedChange={(checked) => setBatchForm({ ...batchForm, isActive: checked })}
              />
              <Label htmlFor="edit-isActive">Active</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditBatchDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleUpdateBatch}
              disabled={updateBatchMutation.isPending}
            >
              {updateBatchMutation.isPending ? "Updating..." : "Update Batch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}