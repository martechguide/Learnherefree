import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Crown, Users, PlayCircle, DollarSign, Video, FileText } from "lucide-react";
import AdminAds from "./admin/ads";
import BrandPromotions from "./admin/brand-promotions";
import PDFManagement from "@/components/pdf-management";
import type { Batch, Course, Subject } from "@shared/schema";

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("batches");
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center space-x-3 mb-2">
              <Crown className="h-8 w-8 text-yellow-600" />
              <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            </div>
            <p className="text-gray-600">Manage your educational platform content and settings</p>
            <div className="mt-4 flex items-center space-x-4 text-sm text-gray-500">
              <span>Welcome back, {user.firstName || user.email}</span>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,234</div>
                <p className="text-xs text-muted-foreground">+10.1% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Videos</CardTitle>
                <PlayCircle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">567</div>
                <p className="text-xs text-muted-foreground">+2.1% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$12,345</div>
                <p className="text-xs text-muted-foreground">+15.3% from last month</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">PDF Documents</CardTitle>
                <FileText className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">89</div>
                <p className="text-xs text-muted-foreground">+5.2% from last month</p>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <Card>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="batches">📚 Content</TabsTrigger>
                <TabsTrigger value="ads">💰 Ads</TabsTrigger>
                <TabsTrigger value="brand-promotions">🎬 Brand Promotions</TabsTrigger>
                <TabsTrigger value="multi-platform">🌐 Multi-Platform</TabsTrigger>
                <TabsTrigger value="pdfs">📖 PDF Content</TabsTrigger>
                <TabsTrigger value="settings">⚙️ Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="batches" className="p-6 mt-0">
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">📚</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Content Management</h3>
                  <p className="text-gray-600 mb-4">
                    Manage your educational content hierarchy: Batches → Courses → Subjects → Videos
                  </p>
                  <p className="text-sm text-gray-500">
                    Content management will be implemented here.
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="ads" className="p-6 mt-0">
                <AdminAds />
              </TabsContent>

              <TabsContent value="brand-promotions" className="p-6 mt-0">
                <BrandPromotions />
              </TabsContent>

              <TabsContent value="multi-platform" className="p-6 mt-0">
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🌐</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Multi-Platform Video Management</h3>
                  <p className="text-gray-600 mb-4">
                    Manage videos from Vimeo, Facebook, Dailymotion, Twitch, and other platforms
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-red-100 rounded flex items-center justify-center">
                          <span className="text-red-600 font-bold">Y</span>
                        </div>
                        <span className="font-medium">YouTube</span>
                      </div>
                      <span className="text-sm bg-gray-100 px-2 py-1 rounded">Main Platform</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                          <span className="text-blue-600 font-bold">V</span>
                        </div>
                        <span className="font-medium">Vimeo</span>
                      </div>
                      <span className="text-sm bg-green-100 text-green-600 px-2 py-1 rounded">✓ Supported</span>
                    </div>
                    
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                          <span className="text-blue-600 font-bold">F</span>
                        </div>
                        <span className="font-medium">Facebook</span>
                      </div>
                      <span className="text-sm bg-green-100 text-green-600 px-2 py-1 rounded">✓ Supported</span>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="pdfs" className="p-6 mt-0">
                <PDFManagement 
                  selectedBatch={selectedBatch}
                  selectedCourse={selectedCourse}
                  selectedSubject={selectedSubject}
                  setSelectedBatch={setSelectedBatch}
                  setSelectedCourse={setSelectedCourse}
                  setSelectedSubject={setSelectedSubject}
                />
              </TabsContent>

              <TabsContent value="settings" className="p-6 mt-0">
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">⚙️</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Platform Settings</h3>
                  <p className="text-gray-600 mb-4">
                    Configure your platform settings and preferences
                  </p>
                  <p className="text-sm text-gray-500">
                    Settings panel coming soon.
                  </p>
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        </div>
      </main>
    </div>
  );
}