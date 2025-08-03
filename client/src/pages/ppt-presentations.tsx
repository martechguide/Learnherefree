import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, Search, Grid, List, Eye, Presentation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EnhancedHeader } from "@/components/layout/enhanced-header";
import { DocumentUploadModal } from "@/components/document-viewer/document-upload-modal";
import { ResponsiveBannerAd } from "@/components/responsive-banner-ad";
import { MobileResponsiveAd } from "@/components/mobile-responsive-ad";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "wouter";
import type { Document } from "@shared/schema";

export default function PPTPresentations() {
  const [searchTerm, setSearchTerm] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const { user } = useAuth();

  // Fetch PPT documents
  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ['/api/documents', { type: 'ppt' }],
    queryFn: async () => {
      const response = await fetch('/api/documents?type=ppt');
      if (!response.ok) throw new Error('Failed to fetch PPT presentations');
      return response.json();
    },
  });

  const filteredDocuments = documents.filter(doc =>
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <EnhancedHeader />
      
      <div className="container mx-auto px-4 py-8">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="flex justify-center mb-6">
            <motion.div
              animate={{ 
                rotateX: [0, 15, -15, 0],
                scale: [1, 1.05, 1]
              }}
              transition={{ 
                duration: 4,
                repeat: Infinity,
                repeatDelay: 2
              }}
              className="w-24 h-24 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-xl"
            >
              <Presentation className="w-12 h-12 text-white" />
            </motion.div>
          </div>
          
          <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            Presentations
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Discover engaging PowerPoint presentations with smooth transitions and interactive slide navigation.
          </p>
        </motion.div>

        {/* Search and Controls */}
        <div className="flex flex-col lg:flex-row justify-between items-center gap-4 mb-8">
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search presentations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* View Mode Toggle */}
            <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="h-8 w-8 p-0"
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="h-8 w-8 p-0"
              >
                <List className="w-4 h-4" />
              </Button>
            </div>

            {/* Add Presentation Button */}
            <Button
              onClick={() => setUploadModalOpen(true)}
              className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add PPT
            </Button>
          </div>
        </div>

        {/* Presentations Grid/List */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }, (_, i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
                </CardHeader>
                <CardContent>
                  <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredDocuments.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Presentation className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
              {documents.length === 0 ? "No presentations yet" : "No presentations found"}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {documents.length === 0 
                ? "Upload your first PowerPoint presentation to get started."
                : "Try adjusting your search terms."
              }
            </p>
            {documents.length === 0 && (
              <Button
                onClick={() => setUploadModalOpen(true)}
                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Presentation
              </Button>
            )}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                : "space-y-4"
            }
          >
            {filteredDocuments.map((document, index) => (
              <motion.div
                key={document.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Card className="group hover:shadow-lg transition-all duration-200 border-2 hover:border-orange-200 dark:hover:border-orange-800">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold line-clamp-2 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
                          {document.title}
                        </CardTitle>
                        {document.description && (
                          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                            {document.description}
                          </p>
                        )}
                      </div>
                      <div className="ml-2 flex-shrink-0">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-600 rounded-lg flex items-center justify-center">
                          <Presentation className="w-5 h-5 text-white" />
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-0">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <Badge variant="secondary" className="bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300">
                          PPT
                        </Badge>
                        {document.platform && (
                          <Badge variant="outline" className="text-xs">
                            {document.platform === 'google_drive' ? 'Google Drive' : 
                             document.platform === 'onedrive' ? 'OneDrive' : 
                             document.platform}
                          </Badge>
                        )}
                      </div>
                      {document.pageCount && (
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {document.pageCount} slides
                        </span>
                      )}
                    </div>

                    <div className="flex items-center space-x-2">
                      <Link href={`/documents/ppt/${document.id}`} className="flex-1">
                        <Button className="w-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700">
                          <Eye className="w-4 h-4 mr-2" />
                          View Presentation
                        </Button>
                      </Link>
                    </div>

                    <div className="mt-3 text-xs text-gray-400 dark:text-gray-500">
                      Added {new Date(document.createdAt).toLocaleDateString()}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Upload Modal */}
      <DocumentUploadModal
        open={uploadModalOpen}
        onOpenChange={setUploadModalOpen}
        documentType="ppt"
      />

      {/* Banner Ads */}
      <ResponsiveBannerAd placement="presentations-bottom" pageType="presentations" />
      <MobileResponsiveAd placement="presentations-mobile" pageType="presentations" position="bottom" />
    </div>
  );
}