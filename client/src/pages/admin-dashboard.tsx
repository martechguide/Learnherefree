import React, { useState } from 'react';
import { Crown, Users, DollarSign, PlayCircle, Video } from 'lucide-react';
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import AdminAds from "./admin/ads";
import BrandPromotions from "@/components/ads/promotional-video-ad";
import BannerAdsControl from "@/components/admin/banner-ads-control";

export default function AdminDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("batches");

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Crown className="h-8 w-8 text-blue-600 mr-3" />
              <div>
                <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600">Manage content and settings</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Badge variant="secondary">Admin</Badge>
                <span className="text-sm text-gray-600">{(user as any)?.email || 'Admin User'}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <Card className="bg-white shadow">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="border-b border-gray-200 px-6">
              <TabsList className="h-auto p-0 bg-transparent">
                <div className="flex space-x-8">
                  <TabsTrigger 
                    value="batches" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Content Management
                  </TabsTrigger>
                  <TabsTrigger 
                    value="multi-platform" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <Video className="h-4 w-4 mr-2" />
                    Multi-Platform Videos
                  </TabsTrigger>
                  <TabsTrigger 
                    value="ads" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <DollarSign className="h-4 w-4 mr-2" />
                    Advertisement Settings
                  </TabsTrigger>
                  <TabsTrigger 
                    value="brand-promotions" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <PlayCircle className="h-4 w-4 mr-2" />
                    Brand Partnerships
                  </TabsTrigger>
                  <TabsTrigger 
                    value="banner-ads" 
                    className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-blue-600 rounded-none px-1 py-4"
                  >
                    <DollarSign className="h-4 w-4 mr-2" />
                    Banner Ads
                  </TabsTrigger>
                </div>
              </TabsList>
            </div>

            <TabsContent value="batches" className="p-6 mt-0">
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Content Management</h3>
                <p className="text-gray-600">Content management features will be restored after JSX fix.</p>
              </div>
            </TabsContent>

            <TabsContent value="multi-platform" className="p-6 mt-0">
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Multi-Platform Video Management</h3>
                <p className="text-gray-600">Multi-platform video features will be restored after JSX fix.</p>
              </div>
            </TabsContent>

            <TabsContent value="ads" className="p-6 mt-0">
              <AdminAds />
            </TabsContent>

            <TabsContent value="brand-promotions" className="p-6 mt-0">
              <BrandPromotions />
            </TabsContent>

            <TabsContent value="banner-ads" className="p-6 mt-0">
              <BannerAdsControl />
            </TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}