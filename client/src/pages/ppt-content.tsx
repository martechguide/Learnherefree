import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Presentation, FolderOpen, BookOpen, Eye, Play, ArrowLeft, Home } from "lucide-react";
import PPTViewer from "@/components/ppt-viewer";
import { Link } from "wouter";
import type { PptBatch, PptCourse, PptSubject, PptFile } from "@shared/schema";

export default function PPTContent() {
  const [selectedBatch, setSelectedBatch] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedPpt, setSelectedPpt] = useState<PptFile | null>(null);
  const [currentSlide, setCurrentSlide] = useState(1);

  // Fetch PPT batches
  const { data: batches = [], isLoading: batchesLoading } = useQuery<PptBatch[]>({
    queryKey: ["/api/ppt/batches"],
  });

  // Fetch courses for selected batch
  const { data: courses = [], isLoading: coursesLoading } = useQuery<PptCourse[]>({
    queryKey: ["/api/ppt/batches", selectedBatch, "courses"],
    enabled: !!selectedBatch,
  });

  // Fetch subjects for selected course
  const { data: subjects = [], isLoading: subjectsLoading } = useQuery<PptSubject[]>({
    queryKey: ["/api/ppt/courses", selectedCourse, "subjects"],
    enabled: !!selectedCourse,
  });

  // Fetch PPTs for selected subject
  const { data: ppts = [], isLoading: pptsLoading } = useQuery<PptFile[]>({
    queryKey: ["/api/ppt/subjects", selectedSubject, "files"],
    enabled: !!selectedSubject,
  });

  const handleBackToBatches = () => {
    setSelectedBatch(null);
    setSelectedCourse(null);
    setSelectedSubject(null);
    setSelectedPpt(null);
  };

  const handleBackToCourses = () => {
    setSelectedCourse(null);
    setSelectedSubject(null);
    setSelectedPpt(null);
  };

  const handleBackToSubjects = () => {
    setSelectedSubject(null);
    setSelectedPpt(null);
  };

  const handleBackToPpts = () => {
    setSelectedPpt(null);
  };

  if (selectedPpt) {
    return (
      <div className="h-screen">
        <PPTViewer
          pptUrl={selectedPpt.embedUrl || selectedPpt.fileUrl}
          title={selectedPpt.title}
          slideCount={selectedPpt.slideCount || 0}
          onSlideChange={setCurrentSlide}
        />
        <Button
          className="absolute top-4 left-4 z-20"
          onClick={handleBackToPpts}
          variant="secondary"
        >
          ← Back to Presentations
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
      <div className="container mx-auto px-4 py-8">
        {/* Navigation Buttons */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Home
              </Button>
            </Link>
            {selectedSubject ? (
              <Button variant="outline" size="sm" onClick={handleBackToSubjects}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to PPTs
              </Button>
            ) : selectedCourse ? (
              <Button variant="outline" size="sm" onClick={handleBackToCourses}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Subjects
              </Button>
            ) : selectedBatch ? (
              <Button variant="outline" size="sm" onClick={handleBackToBatches}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Courses
              </Button>
            ) : (
              <Link href="/">
                <Button variant="outline" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
              <Presentation className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            PPT Presentation Library
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Interactive presentations with smooth slide transitions and animations
          </p>
        </div>

        {/* Navigation Breadcrumb */}
        <div className="flex items-center space-x-2 mb-6 text-sm">
          <Button variant="link" onClick={handleBackToBatches} className="p-0">
            PPT Content
          </Button>
          {selectedBatch && (
            <>
              <span className="text-gray-400">/</span>
              <Button variant="link" onClick={handleBackToCourses} className="p-0">
                {batches?.find((b: PptBatch) => b.id === selectedBatch)?.title}
              </Button>
            </>
          )}
          {selectedCourse && (
            <>
              <span className="text-gray-400">/</span>
              <Button variant="link" onClick={handleBackToSubjects} className="p-0">
                {courses?.find((c: PptCourse) => c.id === selectedCourse)?.title}
              </Button>
            </>
          )}
          {selectedSubject && (
            <>
              <span className="text-gray-400">/</span>
              <span className="text-gray-600">
                {subjects?.find((s: PptSubject) => s.id === selectedSubject)?.title}
              </span>
            </>
          )}
        </div>

        {/* Batches View */}
        {!selectedBatch && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {batchesLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))
            ) : (
              batches?.map((batch: PptBatch) => (
                <Card 
                  key={batch.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-blue-200"
                  onClick={() => setSelectedBatch(batch.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <FolderOpen className="h-5 w-5 text-blue-600" />
                      </div>
                      <CardTitle className="text-lg text-gray-800">{batch.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm">{batch.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-blue-600 font-medium">PPT Batch</span>
                      <Button size="sm" variant="outline">
                        Open <BookOpen className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Courses View */}
        {selectedBatch && !selectedCourse && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coursesLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))
            ) : (
              courses?.map((course: PptCourse) => (
                <Card 
                  key={course.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-blue-200"
                  onClick={() => setSelectedCourse(course.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-indigo-100 rounded-lg">
                        <BookOpen className="h-5 w-5 text-indigo-600" />
                      </div>
                      <CardTitle className="text-lg text-gray-800">{course.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm">{course.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-indigo-600 font-medium">PPT Course</span>
                      <Button size="sm" variant="outline">
                        Open <BookOpen className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Subjects View */}
        {selectedCourse && !selectedSubject && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {subjectsLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))
            ) : (
              subjects?.map((subject: PptSubject) => (
                <Card 
                  key={subject.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-blue-200"
                  onClick={() => setSelectedSubject(subject.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Presentation className="h-5 w-5 text-purple-600" />
                      </div>
                      <CardTitle className="text-lg text-gray-800">{subject.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm">{subject.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-purple-600 font-medium">PPT Subject</span>
                      <Button size="sm" variant="outline">
                        Open <Presentation className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* PPTs View */}
        {selectedSubject && !selectedPpt && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pptsLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))
            ) : (
              ppts?.map((ppt: PptFile) => (
                <Card 
                  key={ppt.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-purple-200 group"
                  onClick={() => setSelectedPpt(ppt)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-purple-100 rounded-lg group-hover:bg-purple-200 transition-colors">
                        <Presentation className="h-5 w-5 text-purple-600" />
                      </div>
                      <CardTitle className="text-lg text-gray-800">{ppt.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm mb-3">{ppt.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <span>{ppt.slideCount} slides</span>
                      <span className="capitalize">{ppt.platform}</span>
                    </div>
                    <Button size="sm" variant="default" className="w-full bg-purple-600 hover:bg-purple-700">
                      <Play className="h-3 w-3 mr-1" />
                      Open Presentation
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}