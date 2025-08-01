import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Crown, Users, PlayCircle, DollarSign, Ban, Check, Info, Plus, Edit2, Trash2 } from "lucide-react";
import type { Batch, AdSettings, InsertBatch } from "@shared/schema";

export default function AdminDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("batches");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [batchForm, setBatchForm] = useState({
    name: "",
    description: "",
    isActive: true
  });

  const { data: batches, isLoading: batchesLoading } = useQuery<Batch[]>({
    queryKey: ["/api/batches"],
    retry: false,
  });

  const { data: adSettings, isLoading: adSettingsLoading } = useQuery<AdSettings>({
    queryKey: ["/api/admin/ads"],
    retry: false,
  });

  const updateAdSettingsMutation = useMutation({
    mutationFn: async (settings: Partial<AdSettings>) => {
      await apiRequest("PATCH", "/api/admin/ads", settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/ads"] });
      toast({
        title: "Success",
        description: "Ad settings updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to update ad settings",
          variant: "destructive",
        });
      }
    },
  });

  const createBatchMutation = useMutation({
    mutationFn: async (batchData: InsertBatch) => {
      await apiRequest("POST", "/api/batches", batchData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      setIsCreateDialogOpen(false);
      setBatchForm({ name: "", description: "", isActive: true });
      toast({
        title: "Success",
        description: "Batch created successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to create batch",
          variant: "destructive",
        });
      }
    },
  });

  const updateBatchMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertBatch> }) => {
      await apiRequest("PATCH", `/api/batches/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      setIsEditDialogOpen(false);
      setEditingBatch(null);
      setBatchForm({ name: "", description: "", isActive: true });
      toast({
        title: "Success",
        description: "Batch updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to update batch",
          variant: "destructive",
        });
      }
    },
  });

  const deleteBatchMutation = useMutation({
    mutationFn: async (batchId: string) => {
      await apiRequest("DELETE", `/api/batches/${batchId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/batches"] });
      toast({
        title: "Success",
        description: "Batch deleted successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
      } else {
        toast({
          title: "Error",
          description: "Failed to delete batch",
          variant: "destructive",
        });
      }
    },
  });

  const handleAdToggle = (setting: keyof AdSettings, enabled: boolean) => {
    updateAdSettingsMutation.mutate({ [setting]: enabled });
  };

  const handleCreateBatch = () => {
    if (!batchForm.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a batch name",
        variant: "destructive",
      });
      return;
    }
    
    createBatchMutation.mutate({
      name: batchForm.name,
      description: batchForm.description || null,
      isActive: batchForm.isActive,
    });
  };

  const handleEditBatch = (batch: Batch) => {
    setEditingBatch(batch);
    setBatchForm({
      name: batch.name,
      description: batch.description || "",
      isActive: batch.isActive,
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateBatch = () => {
    if (!editingBatch || !batchForm.name.trim()) {
      toast({
        title: "Error",
        description: "Please enter a batch name",
        variant: "destructive",
      });
      return;
    }
    
    updateBatchMutation.mutate({
      id: editingBatch.id,
      data: {
        name: batchForm.name,
        description: batchForm.description || null,
        isActive: batchForm.isActive,
      },
    });
  };

  const handleDeleteBatch = (batchId: string) => {
    if (confirm("Are you sure you want to delete this batch? This action cannot be undone.")) {
      deleteBatchMutation.mutate(batchId);
    }
  };

  const disableAllAds = () => {
    updateAdSettingsMutation.mutate({
      rewardedAdsEnabled: false,
      bannerAdsEnabled: false,
      interstitialAdsEnabled: false,
    });
  };

  const enableAllAds = () => {
    updateAdSettingsMutation.mutate({
      rewardedAdsEnabled: true,
      bannerAdsEnabled: true,
      interstitialAdsEnabled: true,
    });
  };

  // Mock stats for demonstration
  const stats = {
    totalUsers: 1234,
    totalVideos: 456,
    activeBatches: batches?.length || 0,
    adRevenue: 2345,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="h-8 w-8 bg-red-600 rounded-lg flex items-center justify-center mr-3">
                <Crown className="text-white text-sm" size={16} />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Admin Dashboard</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Link href="/">
                <a>
                  <Button variant="ghost" className="text-gray-600 hover:text-gray-800">
                    Exit Admin
                  </Button>
                </a>
              </Link>
              {(user as any)?.profileImageUrl && (
                <img 
                  src={(user as any).profileImageUrl} 
                  alt="Admin Profile" 
                  className="w-8 h-8 rounded-full object-cover"
                />
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Admin Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-12 w-12 bg-primary bg-opacity-10 rounded-xl flex items-center justify-center">
                  <Users className="text-primary text-xl" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Users</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalUsers.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-12 w-12 bg-secondary bg-opacity-10 rounded-xl flex items-center justify-center">
                  <PlayCircle className="text-secondary text-xl" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Videos</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalVideos}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-12 w-12 bg-yellow-100 rounded-xl flex items-center justify-center">
                  <Crown className="text-yellow-600 text-xl" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Active Batches</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.activeBatches}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="h-12 w-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="text-purple-600 text-xl" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Ad Revenue</p>
                  <p className="text-2xl font-bold text-gray-900">${stats.adRevenue.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Admin Tabs */}
        <Card className="shadow-sm overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="border-b border-gray-200">
              <TabsList className="bg-transparent p-0 h-auto">
                <div className="flex space-x-8 px-6">
                  <TabsTrigger 
                    value="batches" 
                    className="py-4 px-1 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary font-medium text-sm whitespace-nowrap bg-transparent"
                  >
                    Batch Management
                  </TabsTrigger>
                  <TabsTrigger 
                    value="ads" 
                    className="py-4 px-1 border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:text-primary font-medium text-sm whitespace-nowrap bg-transparent"
                  >
                    Ad Controls
                  </TabsTrigger>
                </div>
              </TabsList>
            </div>

            <TabsContent value="batches" className="p-6 mt-0">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-gray-900">Manage Batches</h3>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary hover:bg-blue-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Batch
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle>Create New Batch</DialogTitle>
                      <DialogDescription>
                        Create a new learning batch. You can add subjects and videos later.
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="name" className="text-right">
                          Name
                        </Label>
                        <Input
                          id="name"
                          value={batchForm.name}
                          onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                          className="col-span-3"
                          placeholder="e.g., Advanced Mathematics"
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="description" className="text-right">
                          Description
                        </Label>
                        <Textarea
                          id="description"
                          value={batchForm.description}
                          onChange={(e) => setBatchForm({ ...batchForm, description: e.target.value })}
                          className="col-span-3"
                          placeholder="Brief description of the batch..."
                        />
                      </div>
                      <div className="grid grid-cols-4 items-center gap-4">
                        <Label htmlFor="isActive" className="text-right">
                          Active
                        </Label>
                        <Switch
                          id="isActive"
                          checked={batchForm.isActive}
                          onCheckedChange={(checked) => setBatchForm({ ...batchForm, isActive: checked })}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button 
                        type="submit" 
                        onClick={handleCreateBatch}
                        disabled={createBatchMutation.isPending}
                      >
                        {createBatchMutation.isPending ? "Creating..." : "Create Batch"}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              
              {batchesLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="border border-gray-200">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex-1">
                            <Skeleton className="h-6 w-48 mb-2" />
                            <Skeleton className="h-4 w-full mb-2" />
                            <Skeleton className="h-4 w-64" />
                          </div>
                          <div className="flex space-x-2">
                            <Skeleton className="h-8 w-8" />
                            <Skeleton className="h-8 w-8" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {batches?.map((batch) => (
                    <Card key={batch.id} className="border border-gray-200">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="text-lg font-medium text-gray-900">{batch.name}</h4>
                            {batch.description && (
                              <p className="text-gray-600">{batch.description}</p>
                            )}
                            <div className="flex items-center space-x-2 mt-2">
                              <Badge variant={batch.isActive ? "default" : "secondary"}>
                                {batch.isActive ? "Active" : "Inactive"}
                              </Badge>
                              <span className="text-sm text-gray-500">
                                Created {new Date(batch.createdAt!).toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleEditBatch(batch)}
                            >
                              <Edit2 className="h-4 w-4 mr-1" />
                              Edit
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="text-red-600 hover:text-red-700"
                              onClick={() => handleDeleteBatch(batch.id)}
                            >
                              <Trash2 className="h-4 w-4 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {/* Edit Batch Dialog */}
              <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle>Edit Batch</DialogTitle>
                    <DialogDescription>
                      Update the batch information.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-name" className="text-right">
                        Name
                      </Label>
                      <Input
                        id="edit-name"
                        value={batchForm.name}
                        onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                        className="col-span-3"
                        placeholder="e.g., Advanced Mathematics"
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-description" className="text-right">
                        Description
                      </Label>
                      <Textarea
                        id="edit-description"
                        value={batchForm.description}
                        onChange={(e) => setBatchForm({ ...batchForm, description: e.target.value })}
                        className="col-span-3"
                        placeholder="Brief description of the batch..."
                      />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label htmlFor="edit-isActive" className="text-right">
                        Active
                      </Label>
                      <Switch
                        id="edit-isActive"
                        checked={batchForm.isActive}
                        onCheckedChange={(checked) => setBatchForm({ ...batchForm, isActive: checked })}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button 
                      type="submit" 
                      onClick={handleUpdateBatch}
                      disabled={updateBatchMutation.isPending}
                    >
                      {updateBatchMutation.isPending ? "Updating..." : "Update Batch"}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </TabsContent>

            <TabsContent value="ads" className="p-6 mt-0">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Advertisement Controls</h3>
              
              {adSettingsLoading ? (
                <div className="space-y-6">
                  {[...Array(3)].map((_, i) => (
                    <Card key={i} className="border border-gray-200">
                      <CardContent className="p-6">
                        <div className="flex justify-between items-center mb-4">
                          <div>
                            <Skeleton className="h-6 w-32 mb-2" />
                            <Skeleton className="h-4 w-48" />
                          </div>
                          <Skeleton className="h-6 w-11" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <Skeleton className="h-12" />
                          <Skeleton className="h-12" />
                          <Skeleton className="h-12" />
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Rewarded Ads */}
                  <Card className="border border-gray-200">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">Rewarded Ads</h4>
                          <p className="text-gray-600">Show on app open and video start</p>
                        </div>
                        <Switch
                          checked={adSettings?.rewardedAdsEnabled ?? false}
                          onCheckedChange={(checked) => handleAdToggle("rewardedAdsEnabled", checked)}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Frequency</p>
                          <p className="font-medium">Once per session</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Revenue (30 days)</p>
                          <p className="font-medium text-secondary">$1,234</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Impressions</p>
                          <p className="font-medium">45,678</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Banner Ads */}
                  <Card className="border border-gray-200">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">Banner Ads</h4>
                          <p className="text-gray-600">Fixed banner below videos</p>
                        </div>
                        <Switch
                          checked={adSettings?.bannerAdsEnabled ?? false}
                          onCheckedChange={(checked) => handleAdToggle("bannerAdsEnabled", checked)}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Position</p>
                          <p className="font-medium">Below video player</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Revenue (30 days)</p>
                          <p className="font-medium text-secondary">$567</p>
                        </div>
                        <div>
                          <p className="text-gray-500">CTR</p>
                          <p className="font-medium">2.3%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Interstitial Ads */}
                  <Card className="border border-gray-200">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center mb-4">
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">Interstitial Ads</h4>
                          <p className="text-gray-600">Show when video is paused</p>
                        </div>
                        <Switch
                          checked={adSettings?.interstitialAdsEnabled ?? false}
                          onCheckedChange={(checked) => handleAdToggle("interstitialAdsEnabled", checked)}
                        />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Trigger</p>
                          <p className="font-medium">Video pause</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Revenue (30 days)</p>
                          <p className="font-medium text-secondary">$890</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Fill Rate</p>
                          <p className="font-medium">87%</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Bulk Controls */}
                  <Card className="bg-yellow-50 border border-yellow-200">
                    <CardContent className="p-6">
                      <h4 className="text-lg font-medium text-gray-900 mb-4">Bulk Ad Controls</h4>
                      <div className="flex space-x-4">
                        <Button 
                          onClick={disableAllAds}
                          variant="destructive"
                          disabled={updateAdSettingsMutation.isPending}
                        >
                          <Ban className="h-4 w-4 mr-2" />
                          Disable All Ads
                        </Button>
                        <Button 
                          onClick={enableAllAds}
                          className="bg-secondary hover:bg-green-700"
                          disabled={updateAdSettingsMutation.isPending}
                        >
                          <Check className="h-4 w-4 mr-2" />
                          Enable All Ads
                        </Button>
                      </div>
                      <div className="flex items-center mt-3 text-sm text-yellow-700">
                        <Info className="h-4 w-4 mr-1" />
                        Use during exam periods or special events to improve user experience
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </Card>
      </main>
    </div>
  );
}
