import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, FolderOpen, BookOpen, Eye, Plus, ArrowLeft, Home } from "lucide-react";
import PDFViewer from "@/components/pdf-viewer";
import { Link } from "wouter";
import type { PdfBatch, PdfCourse, PdfSubject, PdfFile } from "@shared/schema";

export default function PDFContent() {
  const [selectedBatch, setSelectedBatch] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedPdf, setSelectedPdf] = useState<PdfFile | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch PDF batches
  const { data: batches = [], isLoading: batchesLoading } = useQuery<PdfBatch[]>({
    queryKey: ["/api/pdf/batches"],
  });

  // Fetch courses for selected batch
  const { data: courses = [], isLoading: coursesLoading } = useQuery<PdfCourse[]>({
    queryKey: ["/api/pdf/batches", selectedBatch, "courses"],
    enabled: !!selectedBatch,
  });

  // Fetch subjects for selected course
  const { data: subjects = [], isLoading: subjectsLoading } = useQuery<PdfSubject[]>({
    queryKey: ["/api/pdf/courses", selectedCourse, "subjects"],
    enabled: !!selectedCourse,
  });

  // Fetch PDFs for selected subject
  const { data: pdfs = [], isLoading: pdfsLoading } = useQuery<PdfFile[]>({
    queryKey: ["/api/pdf/subjects", selectedSubject, "files"],
    enabled: !!selectedSubject,
  });

  const handleBackToBatches = () => {
    setSelectedBatch(null);
    setSelectedCourse(null);
    setSelectedSubject(null);
    setSelectedPdf(null);
  };

  const handleBackToCourses = () => {
    setSelectedCourse(null);
    setSelectedSubject(null);
    setSelectedPdf(null);
  };

  const handleBackToSubjects = () => {
    setSelectedSubject(null);
    setSelectedPdf(null);
  };

  const handleBackToPdfs = () => {
    setSelectedPdf(null);
  };

  if (selectedPdf) {
    return (
      <div className="h-screen">
        <PDFViewer
          pdfUrl={selectedPdf.embedUrl || selectedPdf.fileUrl}
          title={selectedPdf.title}
          pageCount={selectedPdf.pageCount || 0}
          onPageChange={setCurrentPage}
        />
        <Button
          className="absolute top-4 left-4 z-20"
          onClick={handleBackToPdfs}
          variant="secondary"
        >
          ← Back to PDFs
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-100 dark:from-gray-900 dark:to-amber-900">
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
                Back to PDFs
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
            <div className="p-3 bg-amber-100 dark:bg-amber-900 rounded-full">
              <FileText className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-2">
            PDF Content Library
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Access educational PDFs with beautiful book-like reading experience
          </p>
        </div>

        {/* Navigation Breadcrumb */}
        <div className="flex items-center space-x-2 mb-6 text-sm">
          <Button variant="link" onClick={handleBackToBatches} className="p-0">
            PDF Content
          </Button>
          {selectedBatch && (
            <>
              <span className="text-gray-400">/</span>
              <Button variant="link" onClick={handleBackToCourses} className="p-0">
                {batches?.find((b: PdfBatch) => b.id === selectedBatch)?.title}
              </Button>
            </>
          )}
          {selectedCourse && (
            <>
              <span className="text-gray-400">/</span>
              <Button variant="link" onClick={handleBackToSubjects} className="p-0">
                {courses?.find((c: PdfCourse) => c.id === selectedCourse)?.title}
              </Button>
            </>
          )}
          {selectedSubject && (
            <>
              <span className="text-gray-400">/</span>
              <span className="text-gray-600">
                {subjects?.find((s: PdfSubject) => s.id === selectedSubject)?.title}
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
              batches?.map((batch: PdfBatch) => (
                <Card 
                  key={batch.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-amber-200"
                  onClick={() => setSelectedBatch(batch.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-amber-100 rounded-lg">
                        <FolderOpen className="h-5 w-5 text-amber-600" />
                      </div>
                      <CardTitle className="text-lg text-gray-800">{batch.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm">{batch.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-amber-600 font-medium">PDF Batch</span>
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
              courses?.map((course: PdfCourse) => (
                <Card 
                  key={course.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-amber-200"
                  onClick={() => setSelectedCourse(course.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <BookOpen className="h-5 w-5 text-orange-600" />
                      </div>
                      <CardTitle className="text-lg text-gray-800">{course.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm">{course.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-orange-600 font-medium">PDF Course</span>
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
              subjects?.map((subject: PdfSubject) => (
                <Card 
                  key={subject.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-amber-200"
                  onClick={() => setSelectedSubject(subject.id)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <FileText className="h-5 w-5 text-red-600" />
                      </div>
                      <CardTitle className="text-lg text-gray-800">{subject.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm">{subject.description}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-red-600 font-medium">PDF Subject</span>
                      <Button size="sm" variant="outline">
                        Open <FileText className="h-3 w-3 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        )}

        {/* PDFs View */}
        {selectedSubject && !selectedPdf && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pdfsLoading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </CardContent>
                </Card>
              ))
            ) : (
              pdfs?.map((pdf: PdfFile) => (
                <Card 
                  key={pdf.id} 
                  className="cursor-pointer hover:shadow-lg transition-all duration-300 hover:-translate-y-1 bg-white/80 backdrop-blur-sm border-red-200 group"
                  onClick={() => setSelectedPdf(pdf)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-red-100 rounded-lg group-hover:bg-red-200 transition-colors">
                        <FileText className="h-5 w-5 text-red-600" />
                      </div>
                      <CardTitle className="text-lg text-gray-800">{pdf.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm mb-3">{pdf.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                      <span>{pdf.pageCount} pages</span>
                      <span className="capitalize">{pdf.platform}</span>
                    </div>
                    <Button size="sm" variant="default" className="w-full bg-red-600 hover:bg-red-700">
                      <Eye className="h-3 w-3 mr-1" />
                      Read PDF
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