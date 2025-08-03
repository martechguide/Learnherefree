import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, Search, Grid, List, Eye, Presentation, Folder, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useViewMode } from "@/hooks/use-view-mode";
import GridViewToggle, { getGridClassName } from "@/components/grid-view-toggle";
import { ResponsiveBannerAd } from "@/components/responsive-banner-ad";
import { MobileResponsiveAd } from "@/components/mobile-responsive-ad";
import { EnhancedHeader } from "@/components/layout/enhanced-header";
import { Link } from "wouter";
import type { DocumentFolder } from "@shared/schema";

export default function PPTFolders() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useViewMode('ppt-folders-view', 'grid-medium');
  
  const { data: folders = [], isLoading } = useQuery<DocumentFolder[]>({
    queryKey: ["/api/document-folders", { type: "ppt" }],
    retry: false,
  });

  const filteredFolders = folders.filter(folder =>
    folder.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <EnhancedHeader />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <EnhancedHeader />
      
      {/* Banner Ad - Top */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <ResponsiveBannerAd placement="page-top" pageType="documents" />
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <motion.div
              animate={{
                rotateY: [0, 360],
                scale: [1, 1.1, 1]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                repeatDelay: 2
              }}
              className="w-24 h-24 bg-gradient-to-br from-orange-500 to-amber-600 rounded-2xl flex items-center justify-center shadow-xl"
            >
              <Presentation className="w-12 h-12 text-white" />
            </motion.div>
          </div>
          
          <h1 className="text-4xl lg:text-5xl font-bold mb-4 bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
            Presentation Library
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Organized presentation collections for interactive learning. Browse through categorized folders to find the slides you need.
          </p>
        </div>

        {/* Search and Filter Section */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <Input
              placeholder="Search presentation folders..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm"
            />
          </div>
          <GridViewToggle 
            viewMode={viewMode} 
            onViewModeChange={setViewMode}
          />
        </div>

        {/* Banner Ad - Middle */}
        <div className="mb-8">
          <ResponsiveBannerAd placement="content-middle" pageType="documents" />
        </div>

        {/* Folders Grid */}
        {filteredFolders.length > 0 ? (
          <div className={getGridClassName(viewMode)}>
            {filteredFolders.map((folder, index) => (
              <motion.div
                key={folder.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link href={`/presentations/folder/${folder.id}`}>
                  <Card className="h-full cursor-pointer transition-all duration-300 hover:shadow-lg hover:scale-105 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-0 shadow-md">
                    <CardHeader className="pb-4">
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center shadow-md">
                          <Folder className="w-6 h-6 text-white" />
                        </div>
                        <Badge variant="secondary" className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300">
                          PPT Folder
                        </Badge>
                      </div>
                      
                      <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 mb-2">
                        {folder.name}
                      </CardTitle>
                      
                      {folder.description && (
                        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3">
                          {folder.description}
                        </p>
                      )}
                    </CardHeader>

                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          Click to explore
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-orange-600 transition-colors" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Presentation className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-600 dark:text-gray-300 mb-2">
              {folders.length === 0 ? "No presentation folders yet" : "No folders found"}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              {folders.length === 0 
                ? "Presentation folders will appear here once they are added by administrators."
                : "Try adjusting your search terms to find what you're looking for."
              }
            </p>
          </motion.div>
        )}

        {/* Banner Ad - Bottom */}
        <div className="mt-12">
          <ResponsiveBannerAd placement="content-bottom" pageType="documents" />
        </div>
      </main>

      {/* Mobile Responsive Ads */}
      <MobileResponsiveAd />
    </div>
  );
}