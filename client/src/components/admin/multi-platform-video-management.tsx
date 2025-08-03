import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Video, Users, TrendingUp } from "lucide-react";
import PlatformVideoTabs from "@/components/platform-video-tabs";
import type { Video as VideoType, MultiPlatformVideo } from "@shared/schema";

export default function MultiPlatformVideoManagement() {
  // Fetch all videos
  const { data: youtubeVideos = [], isLoading: youtubeLoading } = useQuery<VideoType[]>({
    queryKey: ["/api/videos"],
  });

  const { data: multiPlatformVideos = [], isLoading: multiPlatformLoading } = useQuery<MultiPlatformVideo[]>({
    queryKey: ["/api/multi-platform-videos"],
  });

  const isLoading = youtubeLoading || multiPlatformLoading;

  // Calculate statistics
  const totalVideos = youtubeVideos.length + multiPlatformVideos.length;
  const platformCount = new Set(multiPlatformVideos.map(v => v.platform)).size;
  const totalDuration = [...youtubeVideos, ...multiPlatformVideos]
    .reduce((acc, video) => acc + (video.duration || 0), 0);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900">Multi-Platform Video Management</h3>
        <p className="text-sm text-gray-500">
          Manage videos across YouTube and other platforms
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Videos</CardTitle>
            <Video className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalVideos}</div>
            <p className="text-xs text-muted-foreground">
              {youtubeVideos.length} YouTube + {multiPlatformVideos.length} others
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platforms</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{platformCount + 1}</div>
            <p className="text-xs text-muted-foreground">
              Including YouTube
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Duration</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatDuration(totalDuration)}</div>
            <p className="text-xs text-muted-foreground">
              Across all platforms
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Platform Video Tabs */}
      {totalVideos > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Video Library</CardTitle>
          </CardHeader>
          <CardContent>
            <PlatformVideoTabs 
              youtubeVideos={youtubeVideos}
              multiPlatformVideos={multiPlatformVideos}
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Video className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No videos yet</h3>
            <p className="text-gray-500 mb-4">
              Start by creating batches and courses to organize your video content
            </p>
            <Badge variant="outline">
              Go to Content Management to get started
            </Badge>
          </CardContent>
        </Card>
      )}
    </div>
  );
}