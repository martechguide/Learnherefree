import { useState, useEffect } from "react";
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
  FileText,
  FolderOpen,
  ArrowLeft
} from "lucide-react";
import type { Batch, Course, Subject, Ppt } from "@shared/schema";

export default function PresentationsHere() {
  const { user } = useAuth();
  const { toast } = useToast();

  // Navigation states
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [view, setView] = useState<'batches' | 'courses' | 'subjects' | 'presentations'>('batches');

  // Queries
  const { data: batches = [], isLoading: batchesLoading, error: batchesError } = useQuery<Batch[]>({
    queryKey: ["/api/batches"],
    retry: false,
  });

  const { data: courses = [], isLoading: coursesLoading, error: coursesError } = useQuery<Course[]>({
    queryKey: ["/api/batches", selectedBatch?.id, "courses"],
    enabled: !!selectedBatch?.id,
    retry: false,
  });

  const { data: subjects = [], isLoading: subjectsLoading, error: subjectsError } = useQuery<Subject[]>({
    queryKey: ["/api/courses", selectedCourse?.id, "subjects"],
    enabled: !!selectedCourse?.id,
    retry: false,
  });

  const { data: presentations = [], isLoading: presentationsLoading, error: presentationsError } = useQuery<Ppt[]>({
    queryKey: ["/api/subjects", selectedSubject?.id, "ppts"],
    enabled: !!selectedSubject?.id,
    retry: false,
  });

  // Error handling
  useEffect(() => {
    const error = batchesError || coursesError || subjectsError || presentationsError;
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
  }, [batchesError, coursesError, subjectsError, presentationsError, toast]);

  // Navigation helpers
  const goBack = () => {
    if (view === 'presentations') {
      setView('subjects');
      setSelectedSubject(null);
    } else if (view === 'subjects') {
      setView('courses');
      setSelectedCourse(null);
    } else if (view === 'courses') {
      setView('batches');
      setSelectedBatch(null);
    }
  };

  const isLoading = batchesLoading || coursesLoading || subjectsLoading || presentationsLoading;

  if (isLoading && view === 'batches') {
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
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-full">
              <Presentation className="h-8 w-8 text-orange-600 dark:text-orange-400" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-orange-600 via-yellow-500 to-amber-600 bg-clip-text text-transparent">
              Presentations
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Access comprehensive presentation slides and learning materials organized by subjects
          </p>
        </div>

        {/* Navigation breadcrumb */}
        <div className="mb-6 flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <span className="font-medium">Presentations</span>
          {selectedBatch && (
            <>
              <span>/</span>
              <span>{selectedBatch.name}</span>
            </>
          )}
          {selectedCourse && (
            <>
              <span>/</span>
              <span>{selectedCourse.name}</span>
            </>
          )}
          {selectedSubject && (
            <>
              <span>/</span>
              <span>{selectedSubject.name}</span>
            </>
          )}
        </div>

        {/* Back button */}
        {view !== 'batches' && (
          <Button 
            variant="ghost" 
            onClick={goBack}
            className="mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
        )}

        {/* Navigation indicators */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2 text-gray-500 hover:text-blue-600 transition-colors">
              <Video className="h-5 w-5" />
              <span>Watch Here</span>
            </Link>
            <Link href="/read-here" className="flex items-center space-x-2 text-gray-500 hover:text-red-600 transition-colors">
              <FileText className="h-5 w-5" />
              <span>Read Here</span>
            </Link>
            <div className="flex items-center space-x-2 text-orange-600 font-medium">
              <Presentation className="h-5 w-5" />
              <span>Presentations</span>
            </div>
          </div>
        </div>

        {/* Ad placement */}
        <div className="mb-8">
          <ResponsiveBannerAd />
        </div>

        {/* Content Area */}
        {view === 'batches' && (
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">Available Batches</h2>
            
            {batchesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="shadow-sm">
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <Skeleton className="h-8 w-24" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {batches.filter(batch => batch.isActive).map((batch) => (
                  <Card 
                    key={batch.id} 
                    className="shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-orange-100 hover:border-orange-300"
                    onClick={() => {
                      setSelectedBatch(batch);
                      setView('courses');
                    }}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg group-hover:bg-orange-200 transition-colors">
                          <FolderOpen className="h-6 w-6 text-orange-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-orange-600 transition-colors">
                          {batch.name}
                        </h3>
                      </div>
                      {batch.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {batch.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <Badge variant="default" className="bg-orange-100 text-orange-800 hover:bg-orange-200">
                          Active
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-orange-600 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'courses' && selectedBatch && (
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Courses in {selectedBatch.name}
            </h2>
            
            {coursesLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="shadow-sm">
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <Skeleton className="h-8 w-24" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.filter(course => course.isActive).map((course) => (
                  <Card 
                    key={course.id} 
                    className="shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-yellow-100 hover:border-yellow-300"
                    onClick={() => {
                      setSelectedCourse(course);
                      setView('subjects');
                    }}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg group-hover:bg-yellow-200 transition-colors">
                          <FolderOpen className="h-6 w-6 text-yellow-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-yellow-600 transition-colors">
                          {course.name}
                        </h3>
                      </div>
                      {course.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {course.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <Badge variant="default" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">
                          Active
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-yellow-600 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'subjects' && selectedCourse && (
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Subjects in {selectedCourse.name}
            </h2>
            
            {subjectsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="shadow-sm">
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <Skeleton className="h-8 w-24" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subjects.map((subject) => (
                  <Card 
                    key={subject.id} 
                    className="shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-amber-100 hover:border-amber-300"
                    onClick={() => {
                      setSelectedSubject(subject);
                      setView('presentations');
                    }}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-amber-100 dark:bg-amber-900/20 rounded-lg group-hover:bg-amber-200 transition-colors">
                          <Monitor className="h-6 w-6 text-amber-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-amber-600 transition-colors">
                          {subject.name}
                        </h3>
                      </div>
                      {subject.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {subject.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <Badge variant="default" className="bg-amber-100 text-amber-800 hover:bg-amber-200">
                          Active
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-amber-600 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'presentations' && selectedSubject && (
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              Presentations in {selectedSubject.name}
            </h2>
            
            {presentationsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Card key={i} className="shadow-sm">
                    <CardContent className="p-6">
                      <Skeleton className="h-6 w-32 mb-2" />
                      <Skeleton className="h-4 w-full mb-4" />
                      <Skeleton className="h-8 w-24" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : presentations.length === 0 ? (
              <div className="text-center py-12">
                <Presentation className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No Presentations Available
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  No presentation slides have been added to this subject yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {presentations.filter(ppt => ppt.isActive).map((ppt) => (
                  <Card 
                    key={ppt.id} 
                    className="shadow-sm hover:shadow-lg transition-all duration-300 group border-2 border-orange-100 hover:border-orange-300"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg group-hover:bg-orange-200 transition-colors">
                          <Presentation className="h-6 w-6 text-orange-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-orange-600 transition-colors">
                          {ppt.title}
                        </h3>
                      </div>
                      {ppt.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {ppt.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <Badge variant="default" className="bg-orange-100 text-orange-800 hover:bg-orange-200">
                          PPT
                        </Badge>
                        {(ppt.fileUrl || ppt.embedUrl) && (
                          <a
                            href={ppt.fileUrl || ppt.embedUrl || '#'}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 text-orange-600 hover:text-orange-800 transition-colors"
                          >
                            <Eye className="h-4 w-4" />
                            <span className="text-sm">View</span>
                          </a>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Ad placement */}
        <div className="mt-12">
          <ResponsiveBannerAd />
        </div>
      </main>
    </div>
  );
}