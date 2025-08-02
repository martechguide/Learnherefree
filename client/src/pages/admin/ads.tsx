import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAdSystem } from "@/hooks/use-ad-system";
import AdSetupGuide from "@/components/ads/ad-setup-guide";
import { Settings, DollarSign, Eye, MousePointer, TrendingUp } from "lucide-react";

export default function AdminAds() {
  const { configs, revenue, updateAdConfig, toggleAd } = useAdSystem();
  const [selectedAd, setSelectedAd] = useState<string | null>(null);

  const adsByType = {
    adsense: configs.filter(ad => ad.type === 'adsense'),
    adsterra: configs.filter(ad => ad.type === 'adsterra'),
    promotional: configs.filter(ad => ad.type === 'promotional')
  };

  const handleUpdateAd = (adId: string, field: string, value: any) => {
    updateAdConfig(adId, { [field]: value });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Ad Management</h1>
          <p className="text-gray-600">Manage your monetization settings and ad configurations</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-green-600">
            {configs.filter(ad => ad.enabled).length} Active
          </Badge>
          <Badge variant="secondary">
            ${revenue.monthly.toFixed(2)} Monthly
          </Badge>
        </div>
      </div>

      {/* Revenue Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Daily Revenue</p>
                <p className="text-2xl font-bold">${revenue.daily.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                <p className="text-2xl font-bold">${revenue.monthly.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-purple-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Impressions</p>
                <p className="text-2xl font-bold">12.5K</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <MousePointer className="h-5 w-5 text-orange-500" />
              <div>
                <p className="text-sm font-medium text-gray-600">Click Rate</p>
                <p className="text-2xl font-bold">2.3%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="configs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="configs">Ad Configurations</TabsTrigger>
          <TabsTrigger value="setup">Setup Guide</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="configs" className="space-y-6">
          {/* AdSense */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span>Google AdSense</span>
                <Badge variant="outline">Premium CPM</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {adsByType.adsense.map(ad => (
                  <div key={ad.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Switch
                        checked={ad.enabled}
                        onCheckedChange={() => toggleAd(ad.id)}
                      />
                      <div>
                        <h4 className="font-medium">{ad.format.charAt(0).toUpperCase() + ad.format.slice(1)} Ad</h4>
                        <p className="text-sm text-gray-600">{ad.placement}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={ad.enabled ? "default" : "secondary"}>
                        {ad.enabled ? "Active" : "Inactive"}
                      </Badge>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedAd(selectedAd === ad.id ? null : ad.id)}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Adsterra */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span>Adsterra Network</span>
                <Badge variant="outline">Fast Approval</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {adsByType.adsterra.map(ad => (
                  <div key={ad.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Switch
                        checked={ad.enabled}
                        onCheckedChange={() => toggleAd(ad.id)}
                      />
                      <div>
                        <h4 className="font-medium">{ad.format.charAt(0).toUpperCase() + ad.format.slice(1)} Ad</h4>
                        <p className="text-sm text-gray-600">{ad.placement}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={ad.enabled ? "default" : "secondary"}>
                        {ad.enabled ? "Active" : "Inactive"}
                      </Badge>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedAd(selectedAd === ad.id ? null : ad.id)}
                      >
                        <Settings className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Promotional */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <div className="w-4 h-4 bg-purple-500 rounded"></div>
                <span>Promotional Ads</span>
                <Badge variant="outline">Internal</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {adsByType.promotional.map(ad => (
                  <div key={ad.id} className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <Switch
                          checked={ad.enabled}
                          onCheckedChange={() => toggleAd(ad.id)}
                        />
                        <div>
                          <h4 className="font-medium">{ad.title}</h4>
                          <p className="text-sm text-gray-600">{ad.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={ad.enabled ? "default" : "secondary"}>
                          {ad.enabled ? "Active" : "Inactive"}
                        </Badge>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => setSelectedAd(selectedAd === ad.id ? null : ad.id)}
                        >
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    {selectedAd === ad.id && (
                      <div className="ml-4 p-4 bg-gray-50 rounded-lg space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor={`title-${ad.id}`}>Title</Label>
                            <Input
                              id={`title-${ad.id}`}
                              value={ad.title || ''}
                              onChange={(e) => handleUpdateAd(ad.id, 'title', e.target.value)}
                            />
                          </div>
                          <div>
                            <Label htmlFor={`clickUrl-${ad.id}`}>Click URL</Label>
                            <Input
                              id={`clickUrl-${ad.id}`}
                              value={ad.clickUrl || ''}
                              onChange={(e) => handleUpdateAd(ad.id, 'clickUrl', e.target.value)}
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor={`description-${ad.id}`}>Description</Label>
                          <Textarea
                            id={`description-${ad.id}`}
                            value={ad.description || ''}
                            onChange={(e) => handleUpdateAd(ad.id, 'description', e.target.value)}
                          />
                        </div>
                        <div>
                          <Label htmlFor={`imageUrl-${ad.id}`}>Image URL</Label>
                          <Input
                            id={`imageUrl-${ad.id}`}
                            value={ad.imageUrl || ''}
                            onChange={(e) => handleUpdateAd(ad.id, 'imageUrl', e.target.value)}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="setup">
          <AdSetupGuide />
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle>Ad Performance Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">Analytics dashboard coming soon...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}