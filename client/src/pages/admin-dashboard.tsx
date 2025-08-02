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
import { Crown, Users, PlayCircle, DollarSign, Ban, Check, Info, Plus, Edit2, Trash2, FolderOpen, Video, ArrowLeft } from "lucide-react";
import type { Batch, Subject, Video as VideoType, AdSettings, InsertBatch, InsertSubject, InsertVideo } from "@shared/schema";
import { extractYouTubeVideoId } from "@/lib/youtube-utils";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("batches");
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  
  // Dialog states
  const [isCreateBatchDialogOpen, setIsCreateBatchDialogOpen] = useState(false);
  const [isEditBatchDialogOpen, setIsEditBatchDialogOpen] = useState(false);
  const [isCreateSubjectDialogOpen, setIsCreateSubjectDialogOpen] = useState(false);
  const [isCreateVideoDialogOpen, setIsCreateVideoDialogOpen] = useState(false);
  
  // Form states
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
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

  // Queries
  const { data: batches = [], isLoading: batchesLoading } = useQuery<Batch[]>({
    queryKey: ["/api/batches"],
  });

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery<Subject[]>({
    queryKey: ["/api/batches", selectedBatch?.id, "subjects"],
    enabled: !!selectedBatch?.id,
  });

  const { data: videos = [], isLoading: videosLoading } = useQuery<VideoType[]>({
    queryKey: ["/api/subjects", selectedSubject?.id, "videos"],
    enabled: !!selectedSubject?.id,
  });

  const { data: adSettings, isLoading: adSettingsLoading } = useQuery<AdSettings>({
    queryKey: ["/api/admin/ads"],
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

  // Subject mutations
  const createSubjectMutation = useMutation({
    mutationFn: async (subjectData: InsertSubject) => {
      await apiRequest("POST", `/api/batches/${selectedBatch?.id}/subjects`, subjectData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches", selectedBatch?.id, "subjects"] });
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
      queryClient.invalidateQueries({ queryKey: ["/api/batches", selectedBatch?.id, "subjects"] });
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
      queryClient.invalidateQueries({ queryKey: ["/api/batches", selectedBatch?.id, "subjects"] });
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
      isActive: batch.isActive,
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
      batchId: selectedBatch!.id,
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
      subjectId: selectedSubject!.id,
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
                    Content Management
                  </TabsTrigger>
                  <TabsTrigger 
                    value="ads" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <DollarSign className="h-4 w-4 mr-2" />
                    Advertisement Settings
                  </TabsTrigger>
                </div>
              </TabsList>
            </div>

            <TabsContent value="batches" className="p-6 mt-0">
              {/* Navigation Breadcrumbs */}
              <div className="flex items-center gap-2 mb-6 text-sm text-gray-600">
                <button 
                  className={`hover:text-blue-600 ${!selectedBatch ? 'font-semibold text-gray-900' : ''}`}
                  onClick={() => { setSelectedBatch(null); setSelectedSubject(null); }}
                >
                  Batches
                </button>
                {selectedBatch && (
                  <>
                    <span>/</span>
                    <button 
                      className={`hover:text-blue-600 ${!selectedSubject ? 'font-semibold text-gray-900' : ''}`}
                      onClick={() => setSelectedSubject(null)}
                    >
                      {selectedBatch.name}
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
                              <div className="flex space-x-2">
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
              ) : !selectedSubject ? (
                // Subject list view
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
                        Subjects in {selectedBatch.name}
                      </h3>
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
                            Create a new subject folder within {selectedBatch.name}.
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
                              <div className="flex space-x-2">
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
                    <Dialog open={isCreateVideoDialogOpen} onOpenChange={setIsCreateVideoDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-blue-700">
                          <Plus className="h-4 w-4 mr-2" />
                          Add Video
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
            </TabsContent>

            <TabsContent value="ads" className="p-6 mt-0">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Advertisement Controls</h3>
              
              {adSettingsLoading ? (
                <div className="space-y-6">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="border border-gray-200">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-center mb-4">
                          <div>
                            <Skeleton className="h-6 w-32 mb-2" />
                            <Skeleton className="h-4 w-48" />
                          </div>
                          <Skeleton className="h-6 w-11" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <Skeleton className="h-12" />
                          <Skeleton className="h-12" />
                          <Skeleton className="h-12" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Rewarded Ads */}
                  <Card className="border border-gray-200">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">Rewarded Ads</h4>
                          <p className="text-gray-600">Show on app open and video start</p>
                        </div>
                        <Switch
                          checked={adSettings?.rewardedAdsEnabled ?? false}
                          onCheckedChange={(checked) => handleAdToggle("rewardedAdsEnabled", checked)}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Frequency</p>
                          <p className="font-medium">Once per session</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Placement</p>
                          <p className="font-medium">App startup, Before videos</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Revenue Impact</p>
                          <p className="font-medium">High</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Banner Ads */}
                  <Card className="border border-gray-200">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">Banner Ads</h4>
                          <p className="text-gray-600">Small ads displayed at bottom of screen</p>
                        </div>
                        <Switch
                          checked={adSettings?.bannerAdsEnabled ?? false}
                          onCheckedChange={(checked) => handleAdToggle("bannerAdsEnabled", checked)}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Frequency</p>
                          <p className="font-medium">Always visible</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Placement</p>
                          <p className="font-medium">Bottom banner</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Revenue Impact</p>
                          <p className="font-medium">Medium</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Interstitial Ads */}
                  <Card className="border border-gray-200">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">Interstitial Ads</h4>
                          <p className="text-gray-600">Full-screen ads between content</p>
                        </div>
                        <Switch
                          checked={adSettings?.interstitialAdsEnabled ?? false}
                          onCheckedChange={(checked) => handleAdToggle("interstitialAdsEnabled", checked)}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Frequency</p>
                          <p className="font-medium">Every 3rd video</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Placement</p>
                          <p className="font-medium">Between videos</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Revenue Impact</p>
                          <p className="font-medium">Very High</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Bulk Controls */}
                  <Card className="bg-yellow-50 border border-yellow-200">
                    <CardContent className="p-6">
                      <h4 className="text-lg font-medium text-gray-900 mb-4">Bulk Ad Controls</h4>
                      <div className="flex space-x-4">
                        <Button 
                          onClick={disableAllAds}
                          variant="destructive"
                          disabled={updateAdSettingsMutation.isPending}
                        >
                          <Ban className="h-4 w-4 mr-2" />
                          Disable All Ads
                        </Button>
                        <Button 
                          onClick={enableAllAds}
                          className="bg-secondary hover:bg-green-700"
                          disabled={updateAdSettingsMutation.isPending}
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Enable All Ads
                        </Button>
                      </div>
                      <div className="flex items-center mt-3 text-sm text-yellow-700">
                        <Info className="h-4 w-4 mr-1" />
                        Use during exam periods or special events to improve user experience
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}