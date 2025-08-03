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
  ExternalLink,
  Activity,
  TrendingUp,
  Eye,
  Download,
  Upload
} from "lucide-react";
import AdminAds from "./admin/ads";
import BrandPromotions from "./admin/brand-promotions";
import BannerAdsControl from "@/components/admin/banner-ads-control";
import type { Batch, Course, Subject, Video as VideoType, AdSettings, InsertBatch, InsertCourse, InsertSubject, InsertVideo, MultiPlatformVideo, InsertMultiPlatformVideo, Pdf, Ppt, InsertPdf, InsertPpt } from "@shared/schema";
import { extractYouTubeVideoId } from "@/lib/youtube-utils";

// Course Management Component
function CourseManagement({ batch, onBack, onSelectCourse }: { 
  batch: Batch; 
  onBack: () => void; 
  onSelectCourse: (course: Course) => void; 
}) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [courseForm, setCourseForm] = useState({ name: "", description: "" });

  const { data: courses = [], isLoading: coursesLoading } = useQuery<Course[]>({
    queryKey: ["/api/batches", batch.id, "courses"],
    enabled: !!batch.id,
  });

  const createCourseMutation = useMutation({
    mutationFn: async (data: { name: string; description: string; batchId: string }) => {
      return await apiRequest("POST", `/api/batches/${data.batchId}/courses`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches", batch.id, "courses"] });
      setShowCreateDialog(false);
      setCourseForm({ name: "", description: "" });
    },
  });

  const deleteCourseMutation = useMutation({
    mutationFn: async (courseId: string) => {
      return await apiRequest("DELETE", `/api/courses/${courseId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches", batch.id, "courses"] });
    },
  });

  const updateCourseMutation = useMutation({
    mutationFn: async (data: { courseId: string; name: string; description: string }) => {
      return await apiRequest("PATCH", `/api/courses/${data.courseId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches", batch.id, "courses"] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Batches
          </Button>
          <div>
            <h2 className="text-2xl font-bold">Courses in {batch.name}</h2>
            <p className="text-gray-600">Manage courses within this batch</p>
          </div>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Course
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Course</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="course-name" className="text-right">Name</Label>
                <Input
                  id="course-name"
                  value={courseForm.name}
                  onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  className="col-span-3"
                  placeholder="Course name..."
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
              <Button 
                onClick={() => createCourseMutation.mutate({ ...courseForm, batchId: batch.id })}
                disabled={createCourseMutation.isPending}
              >
                {createCourseMutation.isPending ? "Creating..." : "Create Course"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {coursesLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-4" />
              </CardContent>
            </Card>
          ))
        ) : (
          courses.map((course: Course) => (
            <Card
              key={course.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => onSelectCourse(course)}
            >
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">{course.name}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {course.description || "No description"}
                </p>
                <div className="flex justify-between items-center">
                  <Badge variant="outline">Course</Badge>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Edit functionality - could add a dialog here
                      }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete course "${course.name}"?`)) {
                          deleteCourseMutation.mutate(course.id);
                        }
                      }}
                      disabled={deleteCourseMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <FolderOpen className="h-4 w-4 mr-1" />
                      Open
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// Subject Management Component
function SubjectManagement({ batch, course, onBack, onSelectSubject }: {
  batch: Batch;
  course: Course;
  onBack: () => void;
  onSelectSubject: (subject: Subject) => void;
}) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ name: "", description: "" });

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery<Subject[]>({
    queryKey: ["/api/courses", course.id, "subjects"],
    enabled: !!course.id,
  });

  const createSubjectMutation = useMutation({
    mutationFn: async (data: { name: string; description: string; batchId: string; courseId: string }) => {
      return await apiRequest("POST", `/api/batches/${data.batchId}/subjects`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", course.id, "subjects"] });
      setShowCreateDialog(false);
      setSubjectForm({ name: "", description: "" });
    },
  });

  const deleteSubjectMutation = useMutation({
    mutationFn: async (subjectId: string) => {
      return await apiRequest("DELETE", `/api/subjects/${subjectId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", course.id, "subjects"] });
    },
  });

  const updateSubjectMutation = useMutation({
    mutationFn: async (data: { subjectId: string; name: string; description: string }) => {
      return await apiRequest("PATCH", `/api/subjects/${data.subjectId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/courses", course.id, "subjects"] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Courses
          </Button>
          <div>
            <h2 className="text-2xl font-bold">Subjects in {course.name}</h2>
            <p className="text-gray-600">Manage subjects within this course</p>
          </div>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Subject
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Subject</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="subject-name" className="text-right">Name</Label>
                <Input
                  id="subject-name"
                  value={subjectForm.name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, name: e.target.value })}
                  className="col-span-3"
                  placeholder="Subject name..."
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
              <Button 
                onClick={() => createSubjectMutation.mutate({ 
                  ...subjectForm, 
                  batchId: batch.id,
                  courseId: course.id 
                })}
                disabled={createSubjectMutation.isPending}
              >
                {createSubjectMutation.isPending ? "Creating..." : "Create Subject"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjectsLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full mb-4" />
              </CardContent>
            </Card>
          ))
        ) : (
          subjects.map((subject: Subject) => (
            <Card
              key={subject.id}
              className="cursor-pointer hover:shadow-lg transition-shadow"
              onClick={() => onSelectSubject(subject)}
            >
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">{subject.name}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {subject.description || "No description"}
                </p>
                <div className="flex justify-between items-center">
                  <Badge variant="outline">Subject</Badge>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Edit functionality - could add a dialog here
                      }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete subject "${subject.name}"?`)) {
                          deleteSubjectMutation.mutate(subject.id);
                        }
                      }}
                      disabled={deleteSubjectMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm">
                      <Video className="h-4 w-4 mr-1" />
                      Videos
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// Video Management Component
function VideoManagement({ batch, course, subject, onBack }: {
  batch: Batch;
  course: Course;
  subject: Subject;
  onBack: () => void;
}) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [videoForm, setVideoForm] = useState({ 
    title: "", 
    description: "", 
    youtubeUrl: "",
    thumbnailUrl: "",
    duration: ""
  });

  const { data: videos = [], isLoading: videosLoading } = useQuery({
    queryKey: ["/api/subjects", subject.id, "videos"],
    enabled: !!subject.id,
  });

  const createVideoMutation = useMutation({
    mutationFn: async (data: InsertVideo) => {
      return await apiRequest("POST", `/api/subjects/${subject.id}/videos`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", subject.id, "videos"] });
      setShowCreateDialog(false);
      setVideoForm({ title: "", description: "", youtubeUrl: "", thumbnailUrl: "", duration: "" });
    },
  });

  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      return await apiRequest("DELETE", `/api/videos/${videoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", subject.id, "videos"] });
    },
  });

  const updateVideoMutation = useMutation({
    mutationFn: async (data: { videoId: string; title: string; description: string; duration: string }) => {
      return await apiRequest("PATCH", `/api/videos/${data.videoId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects", subject.id, "videos"] });
    },
  });

  const handleCreateVideo = () => {
    const videoId = extractYouTubeVideoId(videoForm.youtubeUrl);
    if (!videoId) {
      alert("Please enter a valid YouTube URL");
      return;
    }

    createVideoMutation.mutate({
      ...videoForm,
      subjectId: subject.id,
      youtubeVideoId: typeof videoId === 'string' ? videoId : "",
      orderIndex: (videos as VideoType[]).length,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="outline" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Subjects
          </Button>
          <div>
            <h2 className="text-2xl font-bold">Videos in {subject.name}</h2>
            <p className="text-gray-600">{course.name} • {batch.name}</p>
          </div>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Video
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add New Video</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="video-title" className="text-right">Title</Label>
                <Input
                  id="video-title"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                  className="col-span-3"
                  placeholder="Video title..."
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="video-url" className="text-right">YouTube URL</Label>
                <Input
                  id="video-url"
                  value={videoForm.youtubeUrl}
                  onChange={(e) => setVideoForm({ ...videoForm, youtubeUrl: e.target.value })}
                  className="col-span-3"
                  placeholder="https://www.youtube.com/watch?v=..."
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="video-description" className="text-right">Description</Label>
                <Textarea
                  id="video-description"
                  value={videoForm.description}
                  onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                  className="col-span-3"
                  placeholder="Video description..."
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="video-duration" className="text-right">Duration</Label>
                <Input
                  id="video-duration"
                  value={videoForm.duration}
                  onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                  className="col-span-3"
                  placeholder="10:30"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreateVideo} disabled={createVideoMutation.isPending}>
                {createVideoMutation.isPending ? "Adding..." : "Add Video"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videosLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="p-4">
                <Skeleton className="h-32 w-full mb-4" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))
        ) : (
          (videos as VideoType[]).map((video: VideoType) => (
            <Card key={video.id}>
              <CardContent className="p-4">
                <div className="aspect-video bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                  <img
                    src={`https://img.youtube.com/vi/${video.youtubeVideoId}/maxresdefault.jpg`}
                    alt={video.title}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <h3 className="font-semibold mb-2 line-clamp-2">{video.title}</h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {video.description || "No description"}
                </p>
                <div className="flex justify-between items-center">
                  <Badge variant="outline">{video.duration || "N/A"}</Badge>
                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Edit video functionality - could add dialog here
                      }}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm(`Delete video "${video.title}"?`)) {
                          deleteVideoMutation.mutate(video.id);
                        }
                      }}
                      disabled={deleteVideoMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// Multi-Platform Video Manager Component
function MultiPlatformVideoManager() {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [videoForm, setVideoForm] = useState({
    title: "",
    description: "",
    platform: "youtube",
    videoUrl: "",
    embedCode: "",
  });

  const { data: videos = [], isLoading } = useQuery({
    queryKey: ["/api/multi-platform-videos"],
  });

  const { data: subjects = [] } = useQuery({
    queryKey: ["/api/subjects"],
  });

  const createVideoMutation = useMutation({
    mutationFn: async (data: InsertMultiPlatformVideo) => {
      return await apiRequest("POST", "/api/multi-platform-videos", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/multi-platform-videos"] });
      setShowCreateDialog(false);
      setVideoForm({ title: "", description: "", platform: "youtube", videoUrl: "", embedCode: "" });
    },
  });

  const deleteVideoMutation = useMutation({
    mutationFn: async (videoId: string) => {
      return await apiRequest("DELETE", `/api/multi-platform-videos/${videoId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/multi-platform-videos"] });
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Multi-Platform Videos</h2>
          <p className="text-gray-600">Manage videos from various platforms (YouTube, Vimeo, etc.)</p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Video
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Add Multi-Platform Video</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="mp-title" className="text-right">Title</Label>
                <Input
                  id="mp-title"
                  value={videoForm.title}
                  onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="mp-platform" className="text-right">Platform</Label>
                <Select
                  value={videoForm.platform}
                  onValueChange={(value) => setVideoForm({ ...videoForm, platform: value })}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="youtube">YouTube</SelectItem>
                    <SelectItem value="vimeo">Vimeo</SelectItem>
                    <SelectItem value="dailymotion">Dailymotion</SelectItem>
                    <SelectItem value="custom">Custom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="mp-url" className="text-right">Video URL</Label>
                <Input
                  id="mp-url"
                  value={videoForm.videoUrl}
                  onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                  className="col-span-3"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="mp-embed" className="text-right">Embed Code</Label>
                <Textarea
                  id="mp-embed"
                  value={videoForm.embedCode}
                  onChange={(e) => setVideoForm({ ...videoForm, embedCode: e.target.value })}
                  className="col-span-3"
                  placeholder="<iframe src=...></iframe>"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                onClick={() => createVideoMutation.mutate({
              ...videoForm,
              batchId: "default",
              videoId: videoForm.videoUrl,
            })}
                disabled={createVideoMutation.isPending}
              >
                {createVideoMutation.isPending ? "Adding..." : "Add Video"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, index) => (
            <Card key={index}>
              <CardContent className="p-4">
                <Skeleton className="h-32 w-full mb-4" />
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-full" />
              </CardContent>
            </Card>
          ))
        ) : (
          (videos as MultiPlatformVideo[]).map((video: MultiPlatformVideo) => (
            <Card key={video.id}>
              <CardContent className="p-4">
                <div className="aspect-video bg-gray-100 rounded-lg mb-4 flex items-center justify-center">
                  <Video className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="font-semibold mb-2">{video.title}</h3>
                <div className="flex justify-between items-center mb-2">
                  <Badge variant="outline">{video.platform}</Badge>
                  <Badge variant="secondary">HD</Badge>
                </div>
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {video.description || "No description"}
                </p>
                <div className="flex justify-between items-center">
                  <Button variant="outline" size="sm">
                    <ExternalLink className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete multi-platform video "${video.title}"?`)) {
                        deleteVideoMutation.mutate(video.id);
                      }
                    }}
                    disabled={deleteVideoMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

// Hierarchical Content Manager Component - PDF/PPT Management
function ContentManager({ contentType }: { contentType: 'pdf' | 'ppt' }) {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">
              {contentType === 'pdf' ? 'PDF' : 'PPT'} Content Management
            </h3>
            <p className="text-gray-600 mb-4">
              Hierarchical content management follows the structure: Batch → Course → Subject → {contentType.toUpperCase()} Files
            </p>
            <Badge variant="outline">
              Using Hierarchical Structure (Batch → Course → Subject → Content)
            </Badge>
          </div>
        </CardContent>
      </Card>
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
    videoUrl: "",
    platform: "",
    thumbnailUrl: "",
    duration: 0,
    isActive: true
  });

  // Data fetching queries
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

  // Create mutations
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

  const renderBreadcrumb = () => {
    const items = [
      { label: "Batches", active: !selectedBatch }
    ];
    
    if (selectedBatch) {
      items.push({ label: selectedBatch.name, active: !selectedCourse });
    }
    
    if (selectedCourse) {
      items.push({ label: selectedCourse.name, active: !selectedSubject });
    }
    
    if (selectedSubject) {
      items.push({ label: selectedSubject.name, active: true });
    }
    
    return (
      <nav className="flex items-center space-x-2 text-sm mb-6">
        {items.map((item, index) => (
          <div key={index} className="flex items-center">
            {index > 0 && <span className="mx-2 text-gray-400">/</span>}
            <span className={item.active ? "text-blue-600 font-medium" : "text-gray-600"}>
              {item.label}
            </span>
          </div>
        ))}
      </nav>
    );
  };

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
                    Ad Settings
                  </TabsTrigger>
                  <TabsTrigger 
                    value="promotions" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Brand Promotions
                  </TabsTrigger>
                  <TabsTrigger 
                    value="banner-ads" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <SettingsIcon className="h-4 w-4 mr-2" />
                    Banner Ads Control
                  </TabsTrigger>
                </div>
              </TabsList>
            </div>

            <TabsContent value="batches" className="p-6">
              <div className="space-y-6">
                {renderBreadcrumb()}
                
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
                          </div>
                          <DialogFooter>
                            <Button onClick={handleCreateBatch} disabled={createBatchMutation.isPending}>
                              {createBatchMutation.isPending ? "Creating..." : "Create Batch"}
                            </Button>
                          </DialogFooter>
                        </DialogContent>
                      </Dialog>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {batchesLoading ? (
                        Array.from({ length: 6 }).map((_, index) => (
                          <Card key={index} className="cursor-pointer hover:shadow-lg transition-shadow">
                            <CardContent className="p-6">
                              <Skeleton className="h-6 w-3/4 mb-2" />
                              <Skeleton className="h-4 w-full mb-4" />
                              <div className="flex justify-between items-center">
                                <Skeleton className="h-6 w-16" />
                                <Skeleton className="h-8 w-20" />
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        batches.map((batch) => (
                          <Card
                            key={batch.id}
                            className="cursor-pointer hover:shadow-lg transition-shadow"
                            onClick={() => setSelectedBatch(batch)}
                          >
                            <CardContent className="p-6">
                              <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold">{batch.name}</h3>
                                <Badge variant={batch.isActive ? "default" : "secondary"}>
                                  {batch.isActive ? "Active" : "Inactive"}
                                </Badge>
                              </div>
                              <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                                {batch.description || "No description"}
                              </p>
                              <div className="flex justify-between items-center">
                                <div className="flex items-center text-sm text-gray-500">
                                  <FolderOpen className="h-4 w-4 mr-1" />
                                  Batch
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    // Handle edit
                                  }}
                                >
                                  <Edit2 className="h-4 w-4 mr-1" />
                                  Edit
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  </div>
                ) : !selectedCourse ? (
                  <CourseManagement
                    batch={selectedBatch}
                    onBack={() => setSelectedBatch(null)}
                    onSelectCourse={setSelectedCourse}
                  />
                ) : !selectedSubject ? (
                  <SubjectManagement
                    batch={selectedBatch}
                    course={selectedCourse}
                    onBack={() => setSelectedCourse(null)}
                    onSelectSubject={setSelectedSubject}
                  />
                ) : (
                  <VideoManagement
                    batch={selectedBatch}
                    course={selectedCourse}
                    subject={selectedSubject}
                    onBack={() => setSelectedSubject(null)}
                  />
                )}
              </div>
            </TabsContent>

            <TabsContent value="multi-platform" className="p-6">
              <MultiPlatformVideoManager />
            </TabsContent>

            <TabsContent value="pdf-contents" className="p-6">
              <ContentManager contentType="pdf" />
            </TabsContent>

            <TabsContent value="ppt-contents" className="p-6">
              <ContentManager contentType="ppt" />
            </TabsContent>

            <TabsContent value="ads" className="p-6">
              <AdminAds />
            </TabsContent>

            <TabsContent value="promotions" className="p-6">
              <BrandPromotions />
            </TabsContent>

            <TabsContent value="banner-ads" className="p-6">
              <BannerAdsControl />
            </TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}