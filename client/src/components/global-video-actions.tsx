import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Video, Youtube, Edit2, Trash2, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { extractYouTubeVideoId } from "@/lib/youtube-utils";
import type { MultiPlatformVideo, InsertMultiPlatformVideo } from "@shared/schema";

interface GlobalVideoActionsProps {
  showTitle?: boolean;
  compact?: boolean;
}

export default function GlobalVideoActions({ showTitle = true, compact = false }: GlobalVideoActionsProps) {
  const { toast } = useToast();
  
  // Dialog states
  const [isCreateYouTubeVideoDialogOpen, setIsCreateYouTubeVideoDialogOpen] = useState(false);
  const [isCreatePlatformVideoDialogOpen, setIsCreatePlatformVideoDialogOpen] = useState(false);
  const [isVideoListDialogOpen, setIsVideoListDialogOpen] = useState(false);

  // Form states
  const [youtubeVideoForm, setYoutubeVideoForm] = useState({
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

  // Queries
  const { data: platformVideos = [], isLoading: platformVideosLoading } = useQuery<MultiPlatformVideo[]>({
    queryKey: ["/api/multi-platform-videos"],
  });

  // YouTube video mutation
  const createYouTubeVideoMutation = useMutation({
    mutationFn: async (videoData: any) => {
      await apiRequest("POST", "/api/global-videos/youtube", videoData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/multi-platform-videos"] });
      setIsCreateYouTubeVideoDialogOpen(false);
      setYoutubeVideoForm({ title: "", description: "", youtubeVideoId: "", duration: 0, orderIndex: 0 });
      toast({
        title: "Success",
        description: "YouTube video added successfully",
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
          description: "Failed to add YouTube video",
          variant: "destructive",
        });
      }
    },
  });

  // Platform video mutation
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
        description: "Platform video added successfully",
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
          description: "Failed to add platform video",
          variant: "destructive",
        });
      }
    },
  });

  const handleCreateYouTubeVideo = () => {
    if (!youtubeVideoForm.title.trim() || !youtubeVideoForm.youtubeVideoId.trim()) {
      toast({
        title: "Error",
        description: "Please enter video title and YouTube video ID/URL",
        variant: "destructive",
      });
      return;
    }

    const { videoId, isValid } = extractYouTubeVideoId(youtubeVideoForm.youtubeVideoId);
    
    if (!isValid || !videoId) {
      toast({
        title: "Invalid YouTube URL",
        description: "Please enter a valid YouTube URL or video ID",
        variant: "destructive",
      });
      return;
    }

    createYouTubeVideoMutation.mutate({
      title: youtubeVideoForm.title,
      description: youtubeVideoForm.description || null,
      youtubeVideoId: videoId,
      duration: youtubeVideoForm.duration || null,
      orderIndex: youtubeVideoForm.orderIndex,
      isActive: true,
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
      videoId: platformVideoForm.videoId || null,
      videoUrl: platformVideoForm.videoUrl,
      durationSeconds: platformVideoForm.duration || null,
      subjectId: null, // Global video without subject
      orderIndex: platformVideoForm.orderIndex,
      isActive: true,
    });
  };

  if (compact) {
    return (
      <div className="flex gap-2">
        <Button 
          onClick={() => setIsCreateYouTubeVideoDialogOpen(true)}
          variant="outline"
          size="sm"
        >
          <Youtube className="h-4 w-4 mr-1" />
          YouTube
        </Button>
        <Button 
          onClick={() => setIsCreatePlatformVideoDialogOpen(true)}
          variant="outline"
          size="sm"
        >
          <Video className="h-4 w-4 mr-1" />
          Platform
        </Button>
        <Button 
          onClick={() => setIsVideoListDialogOpen(true)}
          variant="outline"
          size="sm"
        >
          <Play className="h-4 w-4 mr-1" />
          View All
        </Button>
        {renderDialogs()}
      </div>
    );
  }

  function renderDialogs() {
    return (
      <>
        {/* YouTube Video Dialog */}
        <Dialog open={isCreateYouTubeVideoDialogOpen} onOpenChange={setIsCreateYouTubeVideoDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add YouTube Video</DialogTitle>
              <DialogDescription>
                Add a YouTube video that can be embedded on any page.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="youtube-title" className="text-right">Title</Label>
                <Input
                  id="youtube-title"
                  value={youtubeVideoForm.title}
                  onChange={(e) => setYoutubeVideoForm({ ...youtubeVideoForm, title: e.target.value })}
                  className="col-span-3"
                  placeholder="Video title"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="youtube-id" className="text-right">YouTube URL/ID</Label>
                <Input
                  id="youtube-id"
                  value={youtubeVideoForm.youtubeVideoId}
                  onChange={(e) => setYoutubeVideoForm({ ...youtubeVideoForm, youtubeVideoId: e.target.value })}
                  className="col-span-3"
                  placeholder="https://youtube.com/watch?v=... or video ID"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="youtube-description" className="text-right">Description</Label>
                <Textarea
                  id="youtube-description"
                  value={youtubeVideoForm.description}
                  onChange={(e) => setYoutubeVideoForm({ ...youtubeVideoForm, description: e.target.value })}
                  className="col-span-3"
                  placeholder="Video description (optional)"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                onClick={handleCreateYouTubeVideo}
                disabled={createYouTubeVideoMutation.isPending}
              >
                {createYouTubeVideoMutation.isPending ? "Adding..." : "Add YouTube Video"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Platform Video Dialog */}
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
                <Label htmlFor="platform-title" className="text-right">Title</Label>
                <Input
                  id="platform-title"
                  value={platformVideoForm.title}
                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, title: e.target.value })}
                  className="col-span-3"
                  placeholder="Video title"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-select" className="text-right">Platform</Label>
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
                    <SelectItem value="telegram">Telegram</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-url" className="text-right">Video URL</Label>
                <Input
                  id="platform-url"
                  value={platformVideoForm.videoUrl}
                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, videoUrl: e.target.value })}
                  className="col-span-3"
                  placeholder="https://vimeo.com/123456789"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="platform-description" className="text-right">Description</Label>
                <Textarea
                  id="platform-description"
                  value={platformVideoForm.description}
                  onChange={(e) => setPlatformVideoForm({ ...platformVideoForm, description: e.target.value })}
                  className="col-span-3"
                  placeholder="Video description (optional)"
                />
              </div>
            </div>
            <DialogFooter>
              <Button 
                onClick={handleCreatePlatformVideo}
                disabled={createPlatformVideoMutation.isPending}
              >
                {createPlatformVideoMutation.isPending ? "Adding..." : "Add Platform Video"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Video List Dialog */}
        <Dialog open={isVideoListDialogOpen} onOpenChange={setIsVideoListDialogOpen}>
          <DialogContent className="sm:max-w-[800px] max-h-[600px] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>All Platform Videos ({platformVideos.length})</DialogTitle>
              <DialogDescription>
                View and manage all embedded videos across the platform.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              {platformVideosLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : platformVideos.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Video className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No videos added yet</p>
                  <p className="text-sm">Add videos using the buttons above</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {platformVideos.map((video) => (
                    <div key={video.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center">
                          <span className="text-gray-600 font-bold text-sm">
                            {video.platform === 'vimeo' ? 'V' : 
                             video.platform === 'facebook' ? 'F' : 
                             video.platform === 'dailymotion' ? 'D' : 
                             video.platform === 'twitch' ? 'T' : 
                             video.platform === 'telegram' ? 'TG' : 'YT'}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">{video.title}</h4>
                          <p className="text-xs text-gray-600 capitalize">
                            {video.platform} • {video.isActive ? 'Active' : 'Inactive'}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={video.isActive ? "default" : "secondary"} className="text-xs">
                          {video.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <Card className="mb-6">
      <CardHeader className="pb-3">
        {showTitle && (
          <CardTitle className="text-lg flex items-center gap-2">
            <Video className="h-5 w-5" />
            Quick Video Actions
          </CardTitle>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-3">
          <Button 
            onClick={() => setIsCreateYouTubeVideoDialogOpen(true)}
            className="flex items-center gap-2"
          >
            <Youtube className="h-4 w-4" />
            Add YouTube Video
          </Button>
          <Button 
            onClick={() => setIsCreatePlatformVideoDialogOpen(true)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Video className="h-4 w-4" />
            Add Platform Video
          </Button>
          <Button 
            onClick={() => setIsVideoListDialogOpen(true)}
            variant="outline"
            className="flex items-center gap-2"
          >
            <Play className="h-4 w-4" />
            View All Videos ({platformVideos.length})
          </Button>
        </div>
        {renderDialogs()}
      </CardContent>
    </Card>
  );
}