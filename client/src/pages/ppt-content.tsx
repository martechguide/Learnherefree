import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Presentation, FolderOpen, ArrowLeft, Home, Eye, Book } from "lucide-react";
import PPTViewer from "@/components/ppt-viewer";
import { Link } from "wouter";

interface PptBatch {
  id: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PptCourse {
  id: string;
  batchId: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PptSubject {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PptFile {
  id: string;
  title: string;
  description: string | null;
  subjectId: string | null;
  courseId: string | null;
  batchId: string;
  fileUrl: string;
  embedUrl: string;
  platform: string;
  pageCount: number;
  createdAt: string;
  updatedAt: string;
}

type ViewLevel = "batches" | "courses" | "subjects" | "files" | "viewer";

export default function PPTContent() {
  const [currentView, setCurrentView] = useState<ViewLevel>("batches");
  const [selectedBatch, setSelectedBatch] = useState<PptBatch | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<PptCourse | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<PptSubject | null>(null);
  const [selectedPpt, setSelectedPpt] = useState<PptFile | null>(null);

  // Queries
  const { data: batches = [], isLoading: batchesLoading } = useQuery({
    queryKey: ["/api/ppt/batches"],
    enabled: currentView === "batches"
  });

  const { data: courses = [], isLoading: coursesLoading } = useQuery({
    queryKey: ["/api/ppt/batches", selectedBatch?.id, "courses"],
    enabled: currentView === "courses" && !!selectedBatch
  });

  const { data: subjects = [], isLoading: subjectsLoading } = useQuery({
    queryKey: ["/api/ppt/courses", selectedCourse?.id, "subjects"],
    enabled: currentView === "subjects" && !!selectedCourse
  });

  const { data: files = [], isLoading: filesLoading } = useQuery({
    queryKey: ["/api/ppt/subjects", selectedSubject?.id, "files"],
    enabled: currentView === "files" && !!selectedSubject
  });

  // Navigation handlers
  const navigateToCourses = (batch: PptBatch) => {
    setSelectedBatch(batch);
    setCurrentView("courses");
  };

  const navigateToSubjects = (course: PptCourse) => {
    setSelectedCourse(course);
    setCurrentView("subjects");
  };

  const navigateToFiles = (subject: PptSubject) => {
    setSelectedSubject(subject);
    setCurrentView("files");
  };

  const openPptViewer = (file: PptFile) => {
    setSelectedPpt(file);
    setCurrentView("viewer");
  };

  const goBack = () => {
    switch (currentView) {
      case "courses":
        setCurrentView("batches");
        setSelectedBatch(null);
        break;
      case "subjects":
        setCurrentView("courses");
        setSelectedCourse(null);
        break;
      case "files":
        setCurrentView("subjects");
        setSelectedSubject(null);
        break;
      case "viewer":
        setCurrentView("files");
        setSelectedPpt(null);
        break;
      default:
        setCurrentView("batches");
        break;
    }
  };

  const goHome = () => {
    setCurrentView("batches");
    setSelectedBatch(null);
    setSelectedCourse(null);
    setSelectedSubject(null);
    setSelectedPpt(null);
  };

  // Render PPT viewer
  if (currentView === "viewer" && selectedPpt) {
    return (
      <div className="h-screen">
        <PPTViewer
          pptUrl={selectedPpt.embedUrl || selectedPpt.fileUrl}
          title={selectedPpt.title}
          slideCount={selectedPpt.pageCount || 0}
          onSlideChange={() => {}}
        />
        <Button
          className="absolute top-4 left-4 z-20"
          onClick={goBack}
          variant="secondary"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Files
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-blue-900">
      <div className="container mx-auto px-4 py-8">
        
        {/* Header and Navigation */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <Button variant="outline" size="sm">
                <Home className="w-4 h-4 mr-2" />
                Home
              </Button>
            </Link>
            {currentView !== "batches" && (
              <Button variant="outline" size="sm" onClick={goBack}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            )}
          </div>
          <div className="text-sm text-gray-600">
            PPT Content Library
            {selectedBatch && ` / ${selectedBatch.title}`}
            {selectedCourse && ` / ${selectedCourse.title}`}
            {selectedSubject && ` / ${selectedSubject.title}`}
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
              <Presentation className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
            PPT Content Library
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Browse and view PowerPoint presentations organized by categories
          </p>
        </div>

        {/* Content based on current view */}
        {currentView === "batches" && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center mb-4">
              <Book className="h-6 w-6 mr-3 text-blue-600" />
              PPT Categories
            </h2>
            
            {batchesLoading ? (
              <div className="text-center py-8">Loading categories...</div>
            ) : batches.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No PPT categories available yet
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {batches.map((batch: PptBatch) => (
                  <Card 
                    key={batch.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer border-blue-200"
                    onClick={() => navigateToCourses(batch)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <FolderOpen className="h-8 w-8 text-blue-600 mr-3" />
                        <div>
                          <h3 className="font-semibold text-lg">{batch.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{batch.description}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        Category
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === "courses" && selectedBatch && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center mb-4">
              <FolderOpen className="h-6 w-6 mr-3 text-cyan-600" />
              Modules in "{selectedBatch.title}"
            </h2>
            
            {coursesLoading ? (
              <div className="text-center py-8">Loading modules...</div>
            ) : courses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No modules found in this category
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course: PptCourse) => (
                  <Card 
                    key={course.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer border-cyan-200"
                    onClick={() => navigateToSubjects(course)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <FolderOpen className="h-8 w-8 text-cyan-600 mr-3" />
                        <div>
                          <h3 className="font-semibold text-lg">{course.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{course.description}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-cyan-100 text-cyan-800">
                        Module
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === "subjects" && selectedCourse && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center mb-4">
              <FolderOpen className="h-6 w-6 mr-3 text-pink-600" />
              Sections in "{selectedCourse.title}"
            </h2>
            
            {subjectsLoading ? (
              <div className="text-center py-8">Loading sections...</div>
            ) : subjects.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No sections found in this module
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subjects.map((subject: PptSubject) => (
                  <Card 
                    key={subject.id} 
                    className="hover:shadow-lg transition-shadow cursor-pointer border-pink-200"
                    onClick={() => navigateToFiles(subject)}
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <FolderOpen className="h-8 w-8 text-pink-600 mr-3" />
                        <div>
                          <h3 className="font-semibold text-lg">{subject.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{subject.description}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="bg-pink-100 text-pink-800">
                        Section
                      </Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === "files" && selectedSubject && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold flex items-center mb-4">
              <Presentation className="h-6 w-6 mr-3 text-indigo-600" />
              PPT Files in "{selectedSubject.title}"
            </h2>
            
            {filesLoading ? (
              <div className="text-center py-8">Loading PPT files...</div>
            ) : files.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No PPT files found in this section
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {files.map((file: PptFile) => (
                  <Card 
                    key={file.id} 
                    className="hover:shadow-lg transition-shadow border-indigo-200"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center mb-4">
                        <Presentation className="h-8 w-8 text-indigo-600 mr-3" />
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{file.title}</h3>
                          <p className="text-sm text-gray-600 mt-1">{file.description}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mb-4">
                        <Badge variant="secondary" className="text-xs">
                          {file.platform}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {file.pageCount} slides
                        </Badge>
                      </div>
                      
                      <Button 
                        onClick={() => openPptViewer(file)}
                        className="w-full bg-indigo-600 hover:bg-indigo-700"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View PPT
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}