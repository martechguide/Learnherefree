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
  FileText, 
  ArrowRight,
  BookOpen,
  Download,
  Eye,
  Clock,
  Video,
  Presentation,
  FolderOpen,
  ArrowLeft
} from "lucide-react";
import type { Batch, Course, Subject, Pdf } from "@shared/schema";

export default function ReadHere() {
  const { user } = useAuth();
  const { toast } = useToast();

  // Navigation states
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [view, setView] = useState<'batches' | 'courses' | 'subjects' | 'pdfs'>('batches');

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

  const { data: pdfs = [], isLoading: pdfsLoading, error: pdfsError } = useQuery<Pdf[]>({
    queryKey: ["/api/subjects", selectedSubject?.id, "pdfs"],
    enabled: !!selectedSubject?.id,
    retry: false,
  });

  // Error handling
  useEffect(() => {
    const error = batchesError || coursesError || subjectsError || pdfsError;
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
  }, [batchesError, coursesError, subjectsError, pdfsError, toast]);

  // Navigation helpers
  const goBack = () => {
    if (view === 'pdfs') {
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

  const isLoading = batchesLoading || coursesLoading || subjectsLoading || pdfsLoading;

  if (isLoading && view === 'batches') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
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
    <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <EnhancedHeader />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="p-3 bg-red-100 dark:bg-red-900/20 rounded-full">
              <FileText className="h-8 w-8 text-red-600 dark:text-red-400" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-red-600 via-orange-500 to-pink-600 bg-clip-text text-transparent">
              Read Here
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Access comprehensive PDF documents and reading materials organized by subjects
          </p>
        </div>

        {/* Navigation breadcrumb */}
        <div className="mb-6 flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
          <span className="font-medium">Read Here</span>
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
            <div className="flex items-center space-x-2 text-red-600 font-medium">
              <FileText className="h-5 w-5" />
              <span>Read Here</span>
            </div>
            <Link href="/presentations-here" className="flex items-center space-x-2 text-gray-500 hover:text-purple-600 transition-colors">
              <Presentation className="h-5 w-5" />
              <span>Presentations</span>
            </Link>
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
                    className="shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-red-100 hover:border-red-300"
                    onClick={() => {
                      setSelectedBatch(batch);
                      setView('courses');
                    }}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg group-hover:bg-red-200 transition-colors">
                          <FolderOpen className="h-6 w-6 text-red-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-red-600 transition-colors">
                          {batch.name}
                        </h3>
                      </div>
                      {batch.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {batch.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <Badge variant="default" className="bg-red-100 text-red-800 hover:bg-red-200">
                          Active
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-red-600 group-hover:translate-x-1 transition-transform" />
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
                    className="shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-orange-100 hover:border-orange-300"
                    onClick={() => {
                      setSelectedCourse(course);
                      setView('subjects');
                    }}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-orange-100 dark:bg-orange-900/20 rounded-lg group-hover:bg-orange-200 transition-colors">
                          <FolderOpen className="h-6 w-6 text-orange-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-orange-600 transition-colors">
                          {course.name}
                        </h3>
                      </div>
                      {course.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {course.description}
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
                {subjects.filter(subject => subject.isActive).map((subject) => (
                  <Card 
                    key={subject.id} 
                    className="shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer group border-2 border-pink-100 hover:border-pink-300"
                    onClick={() => {
                      setSelectedSubject(subject);
                      setView('pdfs');
                    }}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-pink-100 dark:bg-pink-900/20 rounded-lg group-hover:bg-pink-200 transition-colors">
                          <BookOpen className="h-6 w-6 text-pink-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-pink-600 transition-colors">
                          {subject.name}
                        </h3>
                      </div>
                      {subject.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {subject.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <Badge variant="default" className="bg-pink-100 text-pink-800 hover:bg-pink-200">
                          Active
                        </Badge>
                        <ArrowRight className="h-4 w-4 text-pink-600 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {view === 'pdfs' && selectedSubject && (
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
              PDF Documents in {selectedSubject.name}
            </h2>
            
            {pdfsLoading ? (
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
            ) : pdfs.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  No PDFs Available
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  No PDF documents have been added to this subject yet.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {pdfs.filter(pdf => pdf.isActive).map((pdf) => (
                  <Card 
                    key={pdf.id} 
                    className="shadow-sm hover:shadow-lg transition-all duration-300 group border-2 border-red-100 hover:border-red-300"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-red-100 dark:bg-red-900/20 rounded-lg group-hover:bg-red-200 transition-colors">
                          <FileText className="h-6 w-6 text-red-600" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-red-600 transition-colors">
                          {pdf.title}
                        </h3>
                      </div>
                      {pdf.description && (
                        <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                          {pdf.description}
                        </p>
                      )}
                      <div className="flex items-center justify-between">
                        <Badge variant="default" className="bg-red-100 text-red-800 hover:bg-red-200">
                          PDF
                        </Badge>
                        {pdf.url && (
                          <a
                            href={pdf.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center space-x-1 text-red-600 hover:text-red-800 transition-colors"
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