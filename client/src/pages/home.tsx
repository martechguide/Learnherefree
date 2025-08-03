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
import BatchCard from "@/components/batch-card";
import GridViewToggle, { getGridClassName } from "@/components/grid-view-toggle";
import { AppLayout } from "@/components/layout/app-layout";
import { EnhancedHeader } from "@/components/layout/enhanced-header";
import { ResponsiveBannerAd } from "@/components/responsive-banner-ad";

import { useViewMode } from "@/hooks/use-view-mode";
import { 
  GraduationCap, 
  LogOut, 
  Settings, 
  Video, 
  FileText, 
  Presentation, 
  Play, 
  BookOpen, 
  Library, 
  TrendingUp,
  ArrowRight,
  Star,
  Clock,
  Users,
  BarChart3
} from "lucide-react";
import type { Batch, DocumentFolder } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [viewMode, setViewMode] = useViewMode('home-view-mode', 'grid-medium');

  const { data: batches, isLoading: batchesLoading, error } = useQuery<Batch[]>({
    queryKey: ["/api/batches"],
    retry: false,
  });

  const { data: pdfFolders, isLoading: pdfLoading } = useQuery<DocumentFolder[]>({
    queryKey: ["/api/document-folders?type=pdf"],
    retry: false,
  });

  const { data: pptFolders, isLoading: pptLoading } = useQuery<DocumentFolder[]>({
    queryKey: ["/api/document-folders?type=ppt"],
    retry: false,
  });

  const isLoading = batchesLoading || pdfLoading || pptLoading;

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

  const handleSignOut = () => {
    window.location.href = "/api/logout";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center mr-3">
                  <GraduationCap className="text-white text-sm" size={16} />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">Learn Here Free</h1>
              </div>
              <Skeleton className="h-8 w-8 rounded-full" />
            </div>
          </div>
        </header>
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-5 w-48" />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="shadow-sm">
                <Skeleton className="w-full h-48" />
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-32 mb-2" />
                  <Skeleton className="h-4 w-full mb-4" />
                  <div className="flex justify-between items-center">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-12" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <EnhancedHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Welcome to Learn Here Free
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
            Comprehensive learning platform with videos, PDFs, and presentations
          </p>
          
          {/* Stats Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur">
              <CardContent className="p-6">
                <div className="flex items-center justify-center mb-2">
                  <Video className="h-8 w-8 text-blue-600 mr-2" />
                  <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {batches?.length || 0}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300">Video Batches</p>
              </CardContent>
            </Card>
            
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur">
              <CardContent className="p-6">
                <div className="flex items-center justify-center mb-2">
                  <FileText className="h-8 w-8 text-red-600 mr-2" />
                  <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {pdfFolders?.length || 0}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300">PDF Collections</p>
              </CardContent>
            </Card>
            
            <Card className="bg-white/70 dark:bg-gray-800/70 backdrop-blur">
              <CardContent className="p-6">
                <div className="flex items-center justify-center mb-2">
                  <Presentation className="h-8 w-8 text-orange-600 mr-2" />
                  <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    {pptFolders?.length || 0}
                  </span>
                </div>
                <p className="text-gray-600 dark:text-gray-300">PPT Collections</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Banner Ad */}
        <div className="mb-12">
          <ResponsiveBannerAd placement="home-top" pageType="home" />
        </div>

        {/* Content Categories */}
        <div className="space-y-12">
          
          {/* Video Content Section */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2 flex items-center">
                  <Video className="h-8 w-8 text-blue-600 mr-3" />
                  Video Learning
                </h2>
                <p className="text-gray-600 dark:text-gray-300">Interactive video courses and lessons</p>
              </div>
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                {batches?.length || 0} Batches Available
              </Badge>
            </div>

            {batchesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="shadow-sm">
                    <Skeleton className="w-full h-48" />
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : batches && batches.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {batches.slice(0, 6).map((batch) => (
                  <Link key={batch.id} href={`/batch/${batch.id}`}>
                    <Card className="h-full hover:shadow-lg transition-all duration-300 hover:scale-105 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
                      <div className="relative">
                        {batch.thumbnailUrl && (
                          <img
                            src={batch.thumbnailUrl}
                            alt={batch.name}
                            className="w-full h-48 object-cover rounded-t-lg"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent rounded-t-lg" />
                        <div className="absolute bottom-4 left-4 text-white">
                          <Badge className="bg-blue-600/80 text-white mb-2">Video Course</Badge>
                        </div>
                      </div>
                      <CardContent className="p-6">
                        <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                          {batch.name}
                        </h3>
                        {batch.description && (
                          <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                            {batch.description}
                          </p>
                        )}
                        <div className="flex justify-between items-center">
                          <Badge variant={batch.isActive ? "default" : "secondary"}>
                            {batch.isActive ? "Active" : "Coming Soon"}
                          </Badge>
                          <ArrowRight className="h-5 w-5 text-blue-600" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12 bg-white/50 dark:bg-gray-800/50 backdrop-blur">
                <CardContent>
                  <Video className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No video content available</h3>
                  <p className="text-gray-600 dark:text-gray-300">Check back later for new video courses.</p>
                </CardContent>
              </Card>
            )}

            {batches && batches.length > 6 && (
              <div className="text-center mt-6">
                <Link href="/batches">
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    View All Video Batches
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            )}
          </section>

          {/* Banner Ad */}
          <div className="py-4">
            <ResponsiveBannerAd placement="home-middle" pageType="home" />
          </div>

          {/* PDF Content Section */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2 flex items-center">
                  <FileText className="h-8 w-8 text-red-600 mr-3" />
                  PDF Resources
                </h2>
                <p className="text-gray-600 dark:text-gray-300">Comprehensive PDF study materials and guides</p>
              </div>
              <Badge className="bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                {pdfFolders?.length || 0} Collections Available
              </Badge>
            </div>

            {pdfLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="shadow-sm">
                    <Skeleton className="w-full h-32" />
                    <CardContent className="p-4">
                      <Skeleton className="h-5 w-24 mb-2" />
                      <Skeleton className="h-4 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : pdfFolders && pdfFolders.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {pdfFolders.slice(0, 8).map((folder) => (
                  <Link key={folder.id} href={`/documents/pdf`}>
                    <Card className="h-full hover:shadow-lg transition-all duration-300 hover:scale-105 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
                      <CardContent className="p-6">
                        <div className="text-center">
                          <div className="bg-red-100 dark:bg-red-900/30 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                            <FileText className="h-8 w-8 text-red-600" />
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                            {folder.name}
                          </h3>
                          {folder.description && (
                            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                              {folder.description}
                            </p>
                          )}
                          <Badge className="bg-red-600 text-white">PDF Documents</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12 bg-white/50 dark:bg-gray-800/50 backdrop-blur">
                <CardContent>
                  <FileText className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No PDF content available</h3>
                  <p className="text-gray-600 dark:text-gray-300">PDF study materials will be available soon.</p>
                </CardContent>
              </Card>
            )}

            {pdfFolders && pdfFolders.length > 8 && (
              <div className="text-center mt-6">
                <Link href="/pdfs">
                  <Button className="bg-red-600 hover:bg-red-700">
                    View All PDF Collections
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            )}
          </section>

          {/* PPT Content Section */}
          <section>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2 flex items-center">
                  <Presentation className="h-8 w-8 text-orange-600 mr-3" />
                  Presentation Materials
                </h2>
                <p className="text-gray-600 dark:text-gray-300">Interactive presentations and slide decks</p>
              </div>
              <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                {pptFolders?.length || 0} Collections Available
              </Badge>
            </div>

            {pptLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <Card key={i} className="shadow-sm">
                    <Skeleton className="w-full h-32" />
                    <CardContent className="p-4">
                      <Skeleton className="h-5 w-24 mb-2" />
                      <Skeleton className="h-4 w-full" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : pptFolders && pptFolders.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {pptFolders.slice(0, 8).map((folder) => (
                  <Link key={folder.id} href={`/documents/ppt`}>
                    <Card className="h-full hover:shadow-lg transition-all duration-300 hover:scale-105 bg-white/80 dark:bg-gray-800/80 backdrop-blur">
                      <CardContent className="p-6">
                        <div className="text-center">
                          <div className="bg-orange-100 dark:bg-orange-900/30 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                            <Presentation className="h-8 w-8 text-orange-600" />
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
                            {folder.name}
                          </h3>
                          {folder.description && (
                            <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 line-clamp-2">
                              {folder.description}
                            </p>
                          )}
                          <Badge className="bg-orange-600 text-white">Presentations</Badge>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            ) : (
              <Card className="text-center py-12 bg-white/50 dark:bg-gray-800/50 backdrop-blur">
                <CardContent>
                  <Presentation className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No presentation content available</h3>
                  <p className="text-gray-600 dark:text-gray-300">Presentation materials will be available soon.</p>
                </CardContent>
              </Card>
            )}

            {pptFolders && pptFolders.length > 8 && (
              <div className="text-center mt-6">
                <Link href="/presentations">
                  <Button className="bg-orange-600 hover:bg-orange-700">
                    View All Presentation Collections
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            )}
          </section>
        </div>

        {/* Bottom Banner Ad */}
        <div className="mt-12 pt-8">
          <ResponsiveBannerAd placement="home-bottom" pageType="home" />
        </div>
      </main>
    </div>
  );
}
