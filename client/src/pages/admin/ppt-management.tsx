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
            <CardTitle className="text-lg flex items-center">
              <Folder className="h-5 w-5 mr-2 text-blue-600" />
              PPT Batches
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
                        toast({ title: "Coming Soon", description: "Edit batch functionality will be available soon" });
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
                        toast({ title: "Coming Soon", description: "Delete batch functionality will be available soon" });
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
                        toast({ title: "Coming Soon", description: "Edit course functionality will be available soon" });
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
                        toast({ title: "Coming Soon", description: "Delete course functionality will be available soon" });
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
                        toast({ title: "Coming Soon", description: "Edit subject functionality will be available soon" });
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
                        toast({ title: "Coming Soon", description: "Delete subject functionality will be available soon" });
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
                        toast({ title: "Coming Soon", description: "Edit file functionality will be available soon" });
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
                        toast({ title: "Coming Soon", description: "Delete file functionality will be available soon" });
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

function FileForm({ subjectId, onClose }: { subjectId: string; onClose: () => void }) {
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
      queryClient.invalidateQueries({ queryKey: ["/api/ppt/subjects", subjectId, "files"] });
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
    createMutation.mutate({
      subjectId,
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
        <Button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? "Adding..." : "Add Presentation"}
        </Button>
      </div>
    </form>
  );
}