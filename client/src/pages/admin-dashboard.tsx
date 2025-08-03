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
import type { Batch, Course, Subject, Video as VideoType, AdSettings, InsertBatch, InsertCourse, InsertSubject, InsertVideo, MultiPlatformVideo, InsertMultiPlatformVideo, Pdf, Ppt, InsertPdf, InsertPpt } from "@shared/schema";
import { extractYouTubeVideoId } from "@/lib/youtube-utils";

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
                ) : (
                  <div className="space-y-4">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedBatch(null);
                        setSelectedCourse(null);
                        setSelectedSubject(null);
                      }}
                    >
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Back to Batches
                    </Button>
                    <Card>
                      <CardContent className="p-6">
                        <h3 className="text-lg font-semibold mb-4">
                          Selected Batch: {selectedBatch.name}
                        </h3>
                        <p className="text-gray-600">
                          Courses and content management will be implemented here following the hierarchical structure.
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="multi-platform" className="p-6">
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Multi-Platform Videos</h3>
                <p className="text-gray-600">Manage videos from various platforms beyond YouTube.</p>
              </div>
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