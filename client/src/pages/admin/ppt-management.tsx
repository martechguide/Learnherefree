import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Presentation, 
  Plus, 
  Edit, 
  Trash2, 
  Folder, 
  FolderOpen, 
  BookOpen,
  Eye,
  Play,
  Monitor
} from "lucide-react";
import type { PptBatch, PptCourse, PptSubject, PptFile } from "@shared/schema";

export default function PptManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedBatch, setSelectedBatch] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  
  const [showBatchDialog, setShowBatchDialog] = useState(false);
  const [showCourseDialog, setShowCourseDialog] = useState(false);
  const [showSubjectDialog, setShowSubjectDialog] = useState(false);
  const [showFileDialog, setShowFileDialog] = useState(false);
  
  // Edit dialogs
  const [editBatchDialog, setEditBatchDialog] = useState(false);
  const [editCourseDialog, setEditCourseDialog] = useState(false);
  const [editSubjectDialog, setEditSubjectDialog] = useState(false);
  const [editFileDialog, setEditFileDialog] = useState(false);
  
  // Selected items for editing
  const [editingBatch, setEditingBatch] = useState<PptBatch | null>(null);
  const [editingCourse, setEditingCourse] = useState<PptCourse | null>(null);
  const [editingSubject, setEditingSubject] = useState<PptSubject | null>(null);
  const [editingFile, setEditingFile] = useState<PptFile | null>(null);

  // Fetch PPT Batches
  const { data: batches, isLoading: batchesLoading } = useQuery<PptBatch[]>({
    queryKey: ["/api/ppt/batches"],
    retry: false,
  });

  // Fetch PPT Courses
  const { data: courses } = useQuery<PptCourse[]>({
    queryKey: ["/api/ppt/batches", selectedBatch, "courses"],
    enabled: !!selectedBatch,
    retry: false,
  });

  // Fetch PPT Subjects
  const { data: subjects } = useQuery<PptSubject[]>({
    queryKey: ["/api/ppt/courses", selectedCourse, "subjects"],
    enabled: !!selectedCourse,
    retry: false,
  });

  // Fetch PPT Files
  const { data: files } = useQuery<PptFile[]>({
    queryKey: ["/api/ppt/subjects", selectedSubject, "files"],
    enabled: !!selectedSubject,
    retry: false,
  });

  const handleError = (error: Error) => {
    if (isUnauthorizedError(error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  };

  // Delete mutations
  const deleteBatchMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/ppt/batches/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches"] });
      toast({ title: "Success", description: "PPT batch deleted successfully" });
      setSelectedBatch("");
      setSelectedCourse("");
      setSelectedSubject("");
    },
    onError: handleError,
  });

  const deleteCourseMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/ppt/courses/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches", selectedBatch, "courses"] });
      toast({ title: "Success", description: "PPT course deleted successfully" });
      setSelectedCourse("");
      setSelectedSubject("");
    },
    onError: handleError,
  });

  const deleteSubjectMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/ppt/subjects/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/courses", selectedCourse, "subjects"] });
      toast({ title: "Success", description: "PPT subject deleted successfully" });
      setSelectedSubject("");
    },
    onError: handleError,
  });

  const deleteFileMutation = useMutation({
    mutationFn: async (id: string) => {
      return await apiRequest("DELETE", `/api/ppt/files/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/subjects", selectedSubject, "files"] });
      toast({ title: "Success", description: "PPT file deleted successfully" });
    },
    onError: handleError,
  });

  const handleDelete = (type: string, id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      switch (type) {
        case 'batch':
          deleteBatchMutation.mutate(id);
          break;
        case 'course':
          deleteCourseMutation.mutate(id);
          break;
        case 'subject':
          deleteSubjectMutation.mutate(id);
          break;
        case 'file':
          deleteFileMutation.mutate(id);
          break;
      }
    }
  };

  const handleEdit = (type: string, item: any) => {
    switch (type) {
      case 'batch':
        setEditingBatch(item);
        setEditBatchDialog(true);
        break;
      case 'course':
        setEditingCourse(item);
        setEditCourseDialog(true);
        break;
      case 'subject':
        setEditingSubject(item);
        setEditSubjectDialog(true);
        break;
      case 'file':
        setEditingFile(item);
        setEditFileDialog(true);
        break;
    }
  };

  if (batchesLoading) {
    return <div className="flex justify-center items-center h-64">Loading PPT Management...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-gray-900">PPT Presentation Management</h2>
          <p className="text-gray-600 mt-2">Manage PowerPoint presentations with hierarchical organization</p>
        </div>
        <Dialog open={showBatchDialog} onOpenChange={setShowBatchDialog}>
          <DialogTrigger asChild>
            <Button className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              New PPT Batch
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New PPT Batch</DialogTitle>
            </DialogHeader>
            <BatchForm onClose={() => setShowBatchDialog(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Batches Panel */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <div className="flex items-center">
                <Folder className="h-5 w-5 mr-2 text-blue-600" />
                PPT Batches
              </div>
              {selectedBatch && (
                <Dialog open={showFileDialog && !selectedCourse && !selectedSubject} onOpenChange={(open) => {
                  if (!open) setShowFileDialog(false);
                }}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline" className="text-xs" onClick={() => setShowFileDialog(true)}>
                      <Plus className="h-3 w-3 mr-1" />
                      Add PPT
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Upload PPT to Batch</DialogTitle>
                    </DialogHeader>
                    <FileForm 
                      subjectId="batch-direct" 
                      batchId={selectedBatch}
                      onClose={() => setShowFileDialog(false)} 
                    />
                  </DialogContent>
                </Dialog>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {batches?.map((batch) => (
              <div
                key={batch.id}
                onClick={() => {
                  setSelectedBatch(batch.id);
                  setSelectedCourse("");
                  setSelectedSubject("");
                }}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedBatch === batch.id
                    ? "bg-blue-100 border-blue-300 border"
                    : "bg-gray-50 hover:bg-gray-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    {selectedBatch === batch.id ? (
                      <FolderOpen className="h-4 w-4 mr-2 text-blue-600" />
                    ) : (
                      <Folder className="h-4 w-4 mr-2 text-gray-500" />
                    )}
                    <span className="font-medium text-sm">{batch.title}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit('batch', batch);
                      }}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete('batch', batch.id, batch.title);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1 ml-6">{batch.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Courses Panel */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <div className="flex items-center">
                <BookOpen className="h-5 w-5 mr-2 text-indigo-600" />
                PPT Courses
              </div>
              {selectedBatch && (
                <div className="flex gap-2">
                  {selectedCourse && (
                    <Dialog open={showFileDialog && selectedCourse && !selectedSubject} onOpenChange={(open) => {
                      if (!open) setShowFileDialog(false);
                    }}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" className="text-xs" onClick={() => setShowFileDialog(true)}>
                          <Plus className="h-3 w-3 mr-1" />
                          Add PPT
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Upload PPT to Course</DialogTitle>
                        </DialogHeader>
                        <FileForm 
                          subjectId="course-direct" 
                          courseId={selectedCourse}
                          onClose={() => setShowFileDialog(false)} 
                        />
                      </DialogContent>
                    </Dialog>
                  )}
                  <Dialog open={showCourseDialog} onOpenChange={setShowCourseDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Plus className="h-3 w-3" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create PPT Course</DialogTitle>
                      </DialogHeader>
                      <CourseForm batchId={selectedBatch} onClose={() => setShowCourseDialog(false)} />
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!selectedBatch && (
              <p className="text-sm text-gray-500 text-center py-8">Select a batch first</p>
            )}
            {courses?.map((course) => (
              <div
                key={course.id}
                onClick={() => {
                  setSelectedCourse(course.id);
                  setSelectedSubject("");
                }}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedCourse === course.id
                    ? "bg-indigo-100 border-indigo-300 border"
                    : "bg-gray-50 hover:bg-gray-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <BookOpen className="h-4 w-4 mr-2 text-indigo-600" />
                    <span className="font-medium text-sm">{course.title}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit('course', course);
                      }}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete('course', course.id, course.title);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1 ml-6">{course.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Subjects Panel */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <div className="flex items-center">
                <Presentation className="h-5 w-5 mr-2 text-purple-600" />
                PPT Subjects
              </div>
              {selectedCourse && (
                <div className="flex gap-2">
                  {selectedSubject && (
                    <Dialog open={showFileDialog && selectedSubject} onOpenChange={(open) => {
                      if (!open) setShowFileDialog(false);
                    }}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline" className="text-xs" onClick={() => setShowFileDialog(true)}>
                          <Plus className="h-3 w-3 mr-1" />
                          Add PPT
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Upload PPT to Subject</DialogTitle>
                        </DialogHeader>
                        <FileForm 
                          subjectId={selectedSubject}
                          onClose={() => setShowFileDialog(false)} 
                        />
                      </DialogContent>
                    </Dialog>
                  )}
                  <Dialog open={showSubjectDialog} onOpenChange={setShowSubjectDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Plus className="h-3 w-3" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Create PPT Subject</DialogTitle>
                      </DialogHeader>
                      <SubjectForm courseId={selectedCourse} onClose={() => setShowSubjectDialog(false)} />
                    </DialogContent>
                  </Dialog>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!selectedCourse && (
              <p className="text-sm text-gray-500 text-center py-8">Select a course first</p>
            )}
            {subjects?.map((subject) => (
              <div
                key={subject.id}
                onClick={() => setSelectedSubject(subject.id)}
                className={`p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedSubject === subject.id
                    ? "bg-purple-100 border-purple-300 border"
                    : "bg-gray-50 hover:bg-gray-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Presentation className="h-4 w-4 mr-2 text-purple-600" />
                    <span className="font-medium text-sm">{subject.title}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit('subject', subject);
                      }}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete('subject', subject.id, subject.title);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1 ml-6">{subject.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Files Panel */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <div className="flex items-center">
                <Monitor className="h-5 w-5 mr-2 text-green-600" />
                PPT Files
              </div>
              {selectedSubject && (
                <Dialog open={showFileDialog} onOpenChange={setShowFileDialog}>
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      <Plus className="h-3 w-3" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add PPT File</DialogTitle>
                    </DialogHeader>
                    <FileForm subjectId={selectedSubject} onClose={() => setShowFileDialog(false)} />
                  </DialogContent>
                </Dialog>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {!selectedSubject && (
              <p className="text-sm text-gray-500 text-center py-8">Select a subject first</p>
            )}
            {files?.map((file) => (
              <div key={file.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Presentation className="h-4 w-4 mr-2 text-green-600" />
                    <span className="font-medium text-sm">{file.title}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Badge variant="secondary" className="text-xs">
                      {file.slideCount} slides
                    </Badge>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        toast({ title: "Coming Soon", description: "PPT viewer will be available soon" });
                      }}
                    >
                      <Play className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit('file', file);
                      }}
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete('file', file.id, file.title);
                      }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1 ml-6">{file.description}</p>
                <div className="flex items-center mt-2 ml-6">
                  <Badge variant="outline" className="text-xs">
                    {file.platform}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialogs */}
      <Dialog open={editBatchDialog} onOpenChange={setEditBatchDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit PPT Batch</DialogTitle>
          </DialogHeader>
          {editingBatch && (
            <EditBatchForm 
              batch={editingBatch} 
              onClose={() => setEditBatchDialog(false)} 
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={editCourseDialog} onOpenChange={setEditCourseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit PPT Course</DialogTitle>
          </DialogHeader>
          {editingCourse && (
            <EditCourseForm 
              course={editingCourse} 
              onClose={() => setEditCourseDialog(false)} 
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={editSubjectDialog} onOpenChange={setEditSubjectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit PPT Subject</DialogTitle>
          </DialogHeader>
          {editingSubject && (
            <EditSubjectForm 
              subject={editingSubject} 
              onClose={() => setEditSubjectDialog(false)} 
            />
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={editFileDialog} onOpenChange={setEditFileDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit PPT File</DialogTitle>
          </DialogHeader>
          {editingFile && (
            <EditFileForm 
              file={editingFile} 
              onClose={() => setEditFileDialog(false)} 
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Form Components (Similar to PDF but adapted for PPT)
function BatchForm({ onClose }: { onClose: () => void }) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("POST", "/api/ppt/batches", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches"] });
      toast({ title: "Success", description: "PPT Batch created successfully" });
      setTitle("");
      setDescription("");
      onClose();
    },
    onError: (error: Error) => {
      console.error("Error creating PPT batch:", error);
      toast({ 
        title: "Error", 
        description: "Failed to create PPT batch. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Batch Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Engineering Presentations"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this PPT batch"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Creating..." : "Create Batch"}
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
      return await apiRequest("POST", "/api/ppt/courses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches", batchId, "courses"] });
      toast({ title: "Success", description: "PPT Course created successfully" });
      setTitle("");
      setDescription("");
      onClose();
    },
    onError: (error: Error) => {
      console.error("Error creating PPT course:", error);
      toast({ 
        title: "Error", 
        description: "Failed to create PPT course. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ batchId, title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Course Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Computer Science Fundamentals"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this course"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Creating..." : "Create Course"}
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
      return await apiRequest("POST", "/api/ppt/subjects", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/courses", courseId, "subjects"] });
      toast({ title: "Success", description: "PPT Subject created successfully" });
      setTitle("");
      setDescription("");
      onClose();
    },
    onError: (error: Error) => {
      console.error("Error creating PPT subject:", error);
      toast({ 
        title: "Error", 
        description: "Failed to create PPT subject. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate({ courseId, title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Subject Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Data Structures"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this subject"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Creating..." : "Create Subject"}
        </Button>
      </div>
    </form>
  );
}

function FileForm({ subjectId, batchId, courseId, onClose }: { 
  subjectId: string; 
  batchId?: string; 
  courseId?: string; 
  onClose: () => void; 
}) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [embedUrl, setEmbedUrl] = useState("");
  const [platform, setPlatform] = useState("google_slides");
  const [slideCount, setSlideCount] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/ppt/files", data);
    },
    onSuccess: () => {
      // Invalidate appropriate cache based on context
      if (subjectId && subjectId !== "batch-direct" && subjectId !== "course-direct") {
        queryClient.invalidateQueries({ queryKey: ["/api/ppt/subjects", subjectId, "files"] });
      } else if (batchId) {
        queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches"] });
      } else if (courseId) {
        queryClient.invalidateQueries({ queryKey: ["/api/ppt/courses"] });
      }
      toast({ title: "Success", description: "PPT File added successfully" });
      onClose();
    },
    onError: (error: Error) => {
      console.error("Error creating PPT file:", error);
      toast({ 
        title: "Error", 
        description: "Failed to add PPT file. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fileData: any = {
      title,
      description,
      fileUrl,
      embedUrl,
      platform,
      slideCount: parseInt(slideCount) || 1,
    };
    
    // Add appropriate ID based on context
    if (subjectId && subjectId !== "batch-direct" && subjectId !== "course-direct") {
      fileData.subjectId = subjectId;
    } else if (batchId) {
      fileData.batchId = batchId;
    } else if (courseId) {
      fileData.courseId = courseId;
    }
    
    createMutation.mutate(fileData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="title">Presentation Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Array Data Structure"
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
              <SelectItem value="google_slides">Google Slides</SelectItem>
              <SelectItem value="powerpoint_online">PowerPoint Online</SelectItem>
              <SelectItem value="canva">Canva</SelectItem>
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
          placeholder="Brief description of this presentation"
        />
      </div>
      
      <div>
        <Label htmlFor="fileUrl">Presentation URL</Label>
        <Input
          id="fileUrl"
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
          placeholder="https://docs.google.com/presentation/d/..."
          required
        />
      </div>
      
      <div>
        <Label htmlFor="embedUrl">Embed URL</Label>
        <Input
          id="embedUrl"
          value={embedUrl}
          onChange={(e) => setEmbedUrl(e.target.value)}
          placeholder="https://docs.google.com/presentation/d/.../embed"
          required
        />
      </div>
      
      <div>
        <Label htmlFor="slideCount">Slide Count</Label>
        <Input
          id="slideCount"
          type="number"
          value={slideCount}
          onChange={(e) => setSlideCount(e.target.value)}
          placeholder="15"
          min="1"
        />
      </div>
      
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Adding..." : "Add Presentation"}
        </Button>
      </div>
    </form>
  );
}

// Edit Form Components
function EditBatchForm({ batch, onClose }: { batch: PptBatch; onClose: () => void }) {
  const [title, setTitle] = useState(batch.title);
  const [description, setDescription] = useState(batch.description || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("PATCH", `/api/ppt/batches/${batch.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches"] });
      toast({ title: "Success", description: "PPT Batch updated successfully" });
      onClose();
    },
    onError: (error: Error) => {
      console.error("Error updating PPT batch:", error);
      toast({ 
        title: "Error", 
        description: "Failed to update PPT batch. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Batch Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Engineering PowerPoint Presentations"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this PPT batch"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Updating..." : "Update Batch"}
        </Button>
      </div>
    </form>
  );
}

function EditCourseForm({ course, onClose }: { course: PptCourse; onClose: () => void }) {
  const [title, setTitle] = useState(course.title);
  const [description, setDescription] = useState(course.description || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("PATCH", `/api/ppt/courses/${course.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/batches", course.batchId, "courses"] });
      toast({ title: "Success", description: "PPT Course updated successfully" });
      onClose();
    },
    onError: (error: Error) => {
      console.error("Error updating PPT course:", error);
      toast({ 
        title: "Error", 
        description: "Failed to update PPT course. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Course Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Data Structures and Algorithms"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this course"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Updating..." : "Update Course"}
        </Button>
      </div>
    </form>
  );
}

function EditSubjectForm({ subject, onClose }: { subject: PptSubject; onClose: () => void }) {
  const [title, setTitle] = useState(subject.title);
  const [description, setDescription] = useState(subject.description || "");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { title: string; description: string }) => {
      return await apiRequest("PATCH", `/api/ppt/subjects/${subject.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/courses", subject.courseId, "subjects"] });
      toast({ title: "Success", description: "PPT Subject updated successfully" });
      onClose();
    },
    onError: (error: Error) => {
      console.error("Error updating PPT subject:", error);
      toast({ 
        title: "Error", 
        description: "Failed to update PPT subject. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({ title, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="title">Subject Title</Label>
        <Input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Arrays and Linked Lists"
          required
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief description of this subject"
        />
      </div>
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Updating..." : "Update Subject"}
        </Button>
      </div>
    </form>
  );
}

function EditFileForm({ file, onClose }: { file: PptFile; onClose: () => void }) {
  const [title, setTitle] = useState(file.title);
  const [description, setDescription] = useState(file.description || "");
  const [fileUrl, setFileUrl] = useState(file.fileUrl);
  const [embedUrl, setEmbedUrl] = useState(file.embedUrl);
  const [platform, setPlatform] = useState(file.platform);
  const [slideCount, setSlideCount] = useState(file.slideCount?.toString() || "1");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("PATCH", `/api/ppt/files/${file.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/subjects", file.subjectId, "files"] });
      toast({ title: "Success", description: "PPT File updated successfully" });
      onClose();
    },
    onError: (error: Error) => {
      console.error("Error updating PPT file:", error);
      toast({ 
        title: "Error", 
        description: "Failed to update PPT file. Please try again.",
        variant: "destructive"
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      title,
      description,
      fileUrl,
      embedUrl,
      platform,
      slideCount: parseInt(slideCount) || 1,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="title">Presentation Title</Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Array Data Structure"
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
              <SelectItem value="google_slides">Google Slides</SelectItem>
              <SelectItem value="powerpoint_online">PowerPoint Online</SelectItem>
              <SelectItem value="canva">Canva</SelectItem>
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
          placeholder="Brief description of this presentation"
        />
      </div>
      
      <div>
        <Label htmlFor="fileUrl">Presentation URL</Label>
        <Input
          id="fileUrl"
          value={fileUrl}
          onChange={(e) => setFileUrl(e.target.value)}
          placeholder="https://docs.google.com/presentation/d/..."
          required
        />
      </div>
      
      <div>
        <Label htmlFor="embedUrl">Embed URL</Label>
        <Input
          id="embedUrl"
          value={embedUrl}
          onChange={(e) => setEmbedUrl(e.target.value)}
          placeholder="https://docs.google.com/presentation/d/.../embed"
          required
        />
      </div>
      
      <div>
        <Label htmlFor="slideCount">Slide Count</Label>
        <Input
          id="slideCount"
          type="number"
          value={slideCount}
          onChange={(e) => setSlideCount(e.target.value)}
          placeholder="15"
          min="1"
        />
      </div>
      
      <div className="flex justify-end space-x-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={updateMutation.isPending}>
          {updateMutation.isPending ? "Updating..." : "Update Presentation"}
        </Button>
      </div>
    </form>
  );
}