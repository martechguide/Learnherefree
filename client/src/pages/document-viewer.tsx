import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useEffect } from "react";
import { BookAnimation } from "@/components/document-viewer/book-animation";
import { EnhancedHeader } from "@/components/layout/enhanced-header";
import { ResponsiveBannerAd } from "@/components/responsive-banner-ad";
import { MobileResponsiveAd } from "@/components/mobile-responsive-ad";
import { Button } from "@/components/ui/button";
import { ArrowLeft, FileText, Presentation } from "lucide-react";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import type { Document, DocumentProgress } from "@shared/schema";

export default function DocumentViewer() {
  const params = useParams<{ type: 'pdf' | 'ppt'; id: string }>();
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState(1);
  const queryClient = useQueryClient();

  const documentType = params.type!;
  const documentId = params.id!;

  // Fetch document details
  const { data: document, isLoading: documentLoading } = useQuery<Document>({
    queryKey: ['/api/documents', documentId],
    queryFn: async () => {
      const response = await fetch(`/api/documents/${documentId}`);
      if (!response.ok) throw new Error('Document not found');
      return response.json();
    },
  });

  // Fetch user progress
  const { data: progress } = useQuery<DocumentProgress>({
    queryKey: ['/api/document-progress', documentId],
    queryFn: async () => {
      const response = await fetch(`/api/document-progress/${documentId}`);
      if (response.status === 404) return null;
      if (!response.ok) throw new Error('Failed to fetch progress');
      return response.json();
    },
    enabled: !!user,
  });

  // Update progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async (progressData: { 
      documentId: string; 
      currentPage: number; 
      totalPages: number; 
      completionPercentage: number; 
    }) => {
      return await apiRequest('/api/document-progress', {
        method: 'POST',
        body: JSON.stringify(progressData),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/document-progress', documentId] });
      queryClient.invalidateQueries({ queryKey: ['/api/user/document-progress'] });
    },
  });

  // Set initial page from progress
  useEffect(() => {
    if (progress?.currentPage) {
      setCurrentPage(progress.currentPage);
    }
  }, [progress]);

  // Handle page changes
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    
    if (document && user) {
      const totalPages = document.pageCount || 50; // Default if not set
      const completionPercentage = Math.round((page / totalPages) * 100);
      
      updateProgressMutation.mutate({
        documentId: document.id,
        currentPage: page,
        totalPages,
        completionPercentage,
      });
    }
  };

  if (documentLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <EnhancedHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-lg text-gray-600 dark:text-gray-300">Loading document...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!document) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <EnhancedHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-red-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Document Not Found
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              The document you're looking for doesn't exist or has been removed.
            </p>
            <Link href={`/documents/${documentType}`}>
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to {documentType.toUpperCase()} Documents
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Generate document URL based on platform
  const getDocumentUrl = () => {
    if (document.embedUrl) {
      // For Google Drive, convert to embed URL
      if (document.platform === 'google_drive') {
        const fileId = document.embedUrl.match(/\/d\/([a-zA-Z0-9-_]+)/)?.[1];
        if (fileId) {
          return documentType === 'pdf' 
            ? `https://drive.google.com/file/d/${fileId}/preview`
            : `https://docs.google.com/presentation/d/${fileId}/embed?start=false&loop=false&delayms=3000`;
        }
      }
      
      // For OneDrive, convert to embed URL
      if (document.platform === 'onedrive') {
        return document.embedUrl.replace('/view', '/embed');
      }
      
      return document.embedUrl;
    }
    
    if (document.fileUrl) {
      return document.fileUrl;
    }
    
    return '';
  };

  const documentUrl = getDocumentUrl();
  const totalPages = document.pageCount || 50; // Default to 50 if not set

  return (
    <div className="min-h-screen">
      <EnhancedHeader />
      
      {/* Navigation Bar */}
      <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm border-b sticky top-16 z-40">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <Link href={`/documents/${documentType}`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to {documentType.toUpperCase()} Documents
              </Button>
            </Link>
            
            <div className="flex items-center space-x-2">
              {documentType === 'pdf' ? (
                <FileText className="w-5 h-5 text-red-600" />
              ) : (
                <Presentation className="w-5 h-5 text-orange-600" />
              )}
              <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                {documentType.toUpperCase()} Document
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Document Viewer */}
      {documentUrl ? (
        <BookAnimation
          documentUrl={documentUrl}
          totalPages={totalPages}
          title={document.title}
          type={documentType}
          onPageChange={handlePageChange}
          initialPage={currentPage}
        />
      ) : (
        <div className="container mx-auto px-4 py-8">
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-yellow-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Document URL Not Available
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              The document file or embed URL is not configured properly.
            </p>
            <Link href={`/documents/${documentType}`}>
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Documents
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Banner Ads */}
      <ResponsiveBannerAd placement="document-viewer-bottom" pageType="document-viewer" />
      <MobileResponsiveAd placement="document-viewer-mobile" pageType="document-viewer" position="bottom" />
    </div>
  );
}