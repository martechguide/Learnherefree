import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { EnhancedHeader } from "@/components/layout/enhanced-header";
import { ResponsiveBannerAd } from "@/components/responsive-banner-ad";

import { 
  Presentation, 
  ArrowRight,
  Monitor,
  Play,
  Eye,
  Clock,
  Video,
  FileText
} from "lucide-react";
import type { DocumentFolder } from "@shared/schema";

export default function PresentationsHere() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: pptFolders, isLoading, error } = useQuery<DocumentFolder[]>({
    queryKey: ["/api/document-folders?type=ppt"],
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <EnhancedHeader />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-5 w-48" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="shadow-sm">
                <Skeleton className="w-full h-48" />
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-32 mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <EnhancedHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Presentations - Interactive Slide Decks
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Comprehensive presentation materials and interactive slides
          </p>
          
          {/* Navigation Links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Link href="/">
              <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 hover:shadow-lg transition-all cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-center mb-4">
                    <Video className="h-12 w-12 text-blue-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">Watch Here</h3>
                  <p className="text-blue-700 dark:text-blue-300 text-sm mb-4">Video Learning Platform</p>
                  <Badge className="bg-blue-600 text-white">Browse Videos</Badge>
                </CardContent>
              </Card>
            </Link>
            
            <Link href="/read-here">
              <Card className="bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 hover:shadow-lg transition-all cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-center justify-center mb-4">
                    <FileText className="h-12 w-12 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-red-900 dark:text-red-100 mb-2">Read Here</h3>
                  <p className="text-red-700 dark:text-red-300 text-sm mb-4">PDF Study Materials</p>
                  <Badge className="bg-red-600 text-white">Browse PDFs</Badge>
                </CardContent>
              </Card>
            </Link>
            
            <Card className="bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
              <CardContent className="p-6">
                <div className="flex items-center justify-center mb-4">
                  <Presentation className="h-12 w-12 text-orange-600" />
                </div>
                <h3 className="text-lg font-semibold text-orange-900 dark:text-orange-100 mb-2">Presentations</h3>
                <p className="text-orange-700 dark:text-orange-300 text-sm mb-4">Interactive Slide Decks</p>
                <Badge className="bg-orange-600 text-white">Current Page</Badge>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Banner Ad */}
        <div className="mb-12">
          <ResponsiveBannerAd placement="ppt-top" pageType="ppt" />
        </div>

        {/* PPT Collections Section */}
        <section>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2 flex items-center">
                <Presentation className="h-8 w-8 text-orange-600 mr-3" />
                Presentation Collections
              </h2>
              <p className="text-gray-600 dark:text-gray-300">Browse our organized presentation materials</p>
            </div>
            <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
              {pptFolders?.length || 0} Collections Available
            </Badge>
          </div>

          {pptFolders && pptFolders.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pptFolders.map((folder) => (
                <Link key={folder.id} href={`/documents/ppt/${folder.id}`}>
                  <Card className="h-full hover:shadow-lg transition-all duration-300 hover:scale-105 bg-white/80 dark:bg-gray-800/80 backdrop-blur border-orange-200 dark:border-orange-800">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between">
                        <div className="bg-orange-100 dark:bg-orange-900/30 rounded-full p-3 w-12 h-12 flex items-center justify-center">
                          <Presentation className="h-6 w-6 text-orange-600" />
                        </div>
                        <Badge className="bg-orange-600 text-white">PPT Collection</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                        {folder.name}
                      </h3>
                      {folder.description && (
                        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-3">
                          {folder.description}
                        </p>
                      )}
                      
                      <div className="flex items-center justify-between mt-4 pt-4 border-t">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Monitor className="h-4 w-4" />
                          <span>Interactive Slides</span>
                        </div>
                        <ArrowRight className="h-5 w-5 text-orange-600" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="text-center py-12 bg-white/50 dark:bg-gray-800/50 backdrop-blur border-orange-200 dark:border-orange-800">
              <CardContent>
                <Presentation className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">No presentation collections available</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-6">Presentation materials will be available soon. Check back later for new content.</p>
                <Button asChild>
                  <Link href="/">
                    <Video className="h-4 w-4 mr-2" />
                    Browse Video Content Instead
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </section>

        {/* Banner Ad */}
        <div className="mt-12 pt-8">
          <ResponsiveBannerAd placement="ppt-bottom" pageType="ppt" />
        </div>
      </main>
    </div>
  );
}