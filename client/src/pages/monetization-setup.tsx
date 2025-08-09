import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MonetizedVideoPlayer } from '@/components/monetization/monetized-video-player';
import UpdatedVideoMonetization from '@/components/monetization/updated-video-monetization';
import AdsterraAdTypes from '@/components/monetization/adsterra-ad-types';
import AdditionalNetworks from '@/components/monetization/additional-networks';
import AdvancedVideoPlayer from '@/components/monetization/advanced-video-player';
import { DollarSign, TrendingUp, Users, PlayCircle, Settings, ExternalLink, AlertTriangle } from 'lucide-react';

export default function MonetizationSetup() {
  const [selectedPlatform, setSelectedPlatform] = useState('adsterra');

  const adPlatforms = [
    {
      id: 'adsterra',
      name: 'Adsterra',
      cpm: '$15-25',
      fillRate: '99%',
      payment: 'Net-15',
      minPayout: '$25',
      difficulty: 'Easy',
      badge: 'Highest CPM',
      color: 'bg-green-500',
      signupUrl: 'https://publishers.adsterra.com/signup',
      description: 'Best for maximum earnings with guaranteed fill rates'
    },
    {
      id: 'google',
      name: 'Google AdSense',
      cpm: '$8-15',
      fillRate: '95%',
      payment: 'Monthly',
      minPayout: '$100',
      difficulty: 'Medium',
      badge: 'Most Popular',
      color: 'bg-blue-500',
      signupUrl: 'https://www.google.com/adsense/',
      description: 'Reliable platform with good integration options'
    },
    {
      id: 'propeller',
      name: 'PropellerAds',
      cpm: '$5-12',
      fillRate: '90%',
      payment: 'Net-30',
      minPayout: '$25',
      difficulty: 'Easy',
      badge: 'Fast Approval',
      color: 'bg-purple-500',
      signupUrl: 'https://propellerads.com/publishers/',
      description: 'Quick approval process with decent rates'
    },
    {
      id: 'meta',
      name: 'Meta Audience Network',
      cpm: '$7-12',
      fillRate: '85%',
      payment: 'Net-30',
      minPayout: '$25',
      difficulty: 'Hard',
      badge: 'Mobile Focus',
      color: 'bg-indigo-500',
      signupUrl: 'https://www.facebook.com/audiencenetwork/',
      description: 'Great for mobile traffic and social audiences'
    }
  ];

  const videoTypes = [
    {
      type: 'Pre-Roll Ads',
      earnings: '$20-40 CPM',
      description: 'Play before video starts - highest earning but impacts user experience',
      implementation: 'Auto-triggered when user clicks play'
    },
    {
      type: 'Mid-Roll Ads',
      earnings: '$15-25 CPM',
      description: 'Inserted during video breaks - good balance of earnings and UX',
      implementation: 'Triggered at natural break points (every 3-5 minutes)'
    },
    {
      type: 'Banner Overlay',
      earnings: '$8-15 CPM',
      description: 'Small banner over video - least intrusive',
      implementation: 'Appears after 30 seconds of viewing'
    },
    {
      type: 'Post-Roll Display',
      earnings: '$5-10 CPM',
      description: 'Shows after video ends - catches engaged viewers',
      implementation: 'Multiple banners after video completion'
    }
  ];

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Video Monetization Setup</h1>
        <p className="text-gray-600 dark:text-gray-400">
          Transform your video content into revenue streams with multiple advertising platforms
        </p>
      </div>

      {/* Revenue Potential Calculator */}
      <Card className="mb-8 p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Revenue Potential Calculator
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">$25-50</p>
            <p className="text-sm text-gray-600">Per 1,000 Views</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">$750-1,500</p>
            <p className="text-sm text-gray-600">Per 30,000 Views/Month</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">$3,000-6,000</p>
            <p className="text-sm text-gray-600">Per 120,000 Views/Month</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">$10,000+</p>
            <p className="text-sm text-gray-600">Per 400,000+ Views/Month</p>
          </div>
        </div>
      </Card>

      {/* Market Update Alert */}
      <Card className="mb-6 p-4 bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-orange-800 dark:text-orange-200">Important Update</h3>
            <p className="text-sm text-orange-700 dark:text-orange-300 mt-1">
              Adsterra stopped providing VAST video ads in 2024. Google AdSense has strict approval requirements. 
              The "Updated Networks" tab shows the best current alternatives with easier approval processes.
            </p>
          </div>
        </div>
      </Card>

      <Tabs defaultValue="updated" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 lg:grid-cols-7">
          <TabsTrigger value="updated">Updated Networks</TabsTrigger>
          <TabsTrigger value="adsterra">Adsterra</TabsTrigger>
          <TabsTrigger value="additional">VDO.ai/ExoClick</TabsTrigger>
          <TabsTrigger value="platforms">Original</TabsTrigger>
          <TabsTrigger value="types">Ad Types</TabsTrigger>
          <TabsTrigger value="demo">Demo</TabsTrigger>
          <TabsTrigger value="setup">Setup</TabsTrigger>
        </TabsList>

        {/* Updated Networks Tab */}
        <TabsContent value="updated" className="space-y-6">
          <UpdatedVideoMonetization />
        </TabsContent>

        {/* Adsterra Ad Types Tab */}
        <TabsContent value="adsterra" className="space-y-6">
          <AdsterraAdTypes />
        </TabsContent>

        {/* Additional Networks Tab */}
        <TabsContent value="additional" className="space-y-6">
          <AdditionalNetworks />
        </TabsContent>

        {/* Original Ad Platforms Tab */}
        <TabsContent value="platforms" className="space-y-6">
          <h2 className="text-2xl font-semibold">Choose Your Ad Platforms</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Recommend using 2-3 platforms simultaneously for maximum revenue
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {adPlatforms.map((platform) => (
              <Card key={platform.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold">{platform.name}</h3>
                    <Badge className={`${platform.color} text-white mt-1`}>
                      {platform.badge}
                    </Badge>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold text-green-600">{platform.cpm}</p>
                    <p className="text-sm text-gray-500">CPM Range</p>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  {platform.description}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <p className="font-medium">Fill Rate</p>
                    <p className="text-gray-600">{platform.fillRate}</p>
                  </div>
                  <div>
                    <p className="font-medium">Payment</p>
                    <p className="text-gray-600">{platform.payment}</p>
                  </div>
                  <div>
                    <p className="font-medium">Min Payout</p>
                    <p className="text-gray-600">{platform.minPayout}</p>
                  </div>
                  <div>
                    <p className="font-medium">Setup</p>
                    <p className="text-gray-600">{platform.difficulty}</p>
                  </div>
                </div>

                <Button 
                  className="w-full" 
                  onClick={() => window.open(platform.signupUrl, '_blank')}
                >
                  Sign Up for {platform.name}
                  <ExternalLink className="h-4 w-4 ml-2" />
                </Button>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Ad Types Tab */}
        <TabsContent value="types" className="space-y-6">
          <h2 className="text-2xl font-semibold">Video Ad Types & Earnings</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Different ad placements generate different revenue levels
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {videoTypes.map((type, index) => (
              <Card key={index} className="p-6">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-semibold">{type.type}</h3>
                  <Badge variant="secondary">{type.earnings}</Badge>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-3">
                  {type.description}
                </p>
                <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                  <p className="text-sm font-medium mb-1">Implementation:</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {type.implementation}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Advanced Demo Tab */}
        <TabsContent value="demo" className="space-y-6">
          <h2 className="text-2xl font-semibold">Advanced Video Ad Testing Platform</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Complete video monetization system with all ad types, time controls, and network management
          </p>
          
          <AdvancedVideoPlayer />

          {/* Network Status Alert */}
          <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 p-4 rounded mb-6">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <h3 className="font-semibold text-orange-800 dark:text-orange-200 mb-2">
                  2024+ Network Updates - Important Changes
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <h4 className="font-medium text-orange-700 dark:text-orange-300 mb-1">No Longer Available:</h4>
                    <ul className="text-orange-600 dark:text-orange-400 space-y-1">
                      <li>• <s>Adsterra VAST Video Ads</s> (Discontinued 2024)</li>
                      <li>• <s>Google AdSense</s> (Strict approval requirements)</li>
                      <li>• <s>VDO.ai</s> (Limited availability)</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-orange-700 dark:text-orange-300 mb-1">Working Alternatives:</h4>
                    <ul className="text-orange-600 dark:text-orange-400 space-y-1">
                      <li>• <strong>PropellerAds</strong> - Instant approval, no video ads</li>
                      <li>• <strong>Ezoic</strong> - High CPM, traffic requirements</li>
                      <li>• <strong>Connatix</strong> - Video specialists</li>
                      <li>• <strong>Mediavine</strong> - Premium network</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded">
              <h3 className="font-semibold text-green-800 dark:text-green-200 mb-2">Available Ad Types (Updated 2024):</h3>
              <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                <li>• Pre-Roll Video Ads (Ezoic, Connatix only)</li>
                <li>• Mid-Roll Video Ads (Ezoic, Connatix only)</li>
                <li>• Post-Roll Video Ads (Ezoic, Connatix only)</li>
                <li>• Banner Overlays (All networks)</li>
                <li>• Social Bar Ads (PropellerAds)</li>
                <li>• Popunder Ads (PropellerAds)</li>
                <li>• Native Content Ads (PropellerAds, Ezoic)</li>
              </ul>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded">
              <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Approval Requirements:</h3>
              <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                <li>• <strong>PropellerAds</strong>: Instant approval</li>
                <li>• <strong>Ezoic</strong>: 10K+ monthly page views</li>
                <li>• <strong>Connatix</strong>: Video content focus</li>
                <li>• <strong>Mediavine</strong>: 50K+ monthly sessions</li>
                <li>• Enhanced skip controls and revenue tracking</li>
                <li>• Real-time CPM: $4.20-$18.75</li>
                <li>• Network comparison and optimization</li>
              </ul>
            </div>
          </div>

          {/* Demo Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <Card className="p-4 text-center">
              <PlayCircle className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <p className="text-2xl font-bold">3.2K</p>
              <p className="text-sm text-gray-600">Total Views</p>
            </Card>
            <Card className="p-4 text-center">
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="text-2xl font-bold">$78.45</p>
              <p className="text-sm text-gray-600">Total Earnings</p>
            </Card>
            <Card className="p-4 text-center">
              <Users className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <p className="text-2xl font-bold">$24.51</p>
              <p className="text-sm text-gray-600">Average CPM</p>
            </Card>
          </div>
        </TabsContent>

        {/* Implementation Tab */}
        <TabsContent value="setup" className="space-y-6">
          <h2 className="text-2xl font-semibold">Implementation Guide</h2>
          
          <div className="space-y-6">
            {/* Step 1 */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">1</span>
                Sign Up for Ad Networks
              </h3>
              <div className="space-y-3">
                <p>Start with these recommended platforms in order of earnings potential:</p>
                <ol className="list-decimal list-inside space-y-1 ml-4">
                  <li><strong>Adsterra</strong> - Highest CPM rates ($15-25)</li>
                  <li><strong>Google AdSense</strong> - Most reliable ($8-15)</li>
                  <li><strong>PropellerAds</strong> - Quick approval ($5-12)</li>
                </ol>
              </div>
            </Card>

            {/* Step 2 */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">2</span>
                Get Your Ad Codes
              </h3>
              <div className="space-y-3">
                <p>After approval, collect these IDs from each platform:</p>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded">
                  <code className="text-sm">
                    Google AdSense: ca-pub-XXXXXXXXXXXXXXXX<br/>
                    Adsterra Zone ID: XXXXXXXXX<br/>
                    PropellerAds Zone ID: XXXXXXXXX
                  </code>
                </div>
              </div>
            </Card>

            {/* Step 3 */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">3</span>
                Replace Existing Video Component
              </h3>
              <div className="space-y-3">
                <p>Replace your current video players with the MonetizedVideoPlayer:</p>
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded">
                  <code className="text-sm">
                    {`<MonetizedVideoPlayer
  youtubeVideoId="YOUR_VIDEO_ID"
  title="Your Video Title"
  onProgress={handleProgress}
  onComplete={handleComplete}
/>`}
                  </code>
                </div>
              </div>
            </Card>

            {/* Step 4 */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <span className="bg-blue-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">4</span>
                Configure Ad Settings
              </h3>
              <div className="space-y-3">
                <p>Update the ad configuration in MonetizedVideoPlayer with your actual IDs.</p>
                <Button className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Configure Ad Settings Now
                </Button>
              </div>
            </Card>
          </div>

          {/* Expected Earnings */}
          <Card className="p-6 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800">
            <h3 className="text-lg font-semibold mb-3 text-green-800 dark:text-green-200">
              Expected Monthly Earnings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="font-medium">Conservative Estimate:</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  10,000 views/month = $250-500/month
                </p>
              </div>
              <div>
                <p className="font-medium">Optimistic Estimate:</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  50,000 views/month = $1,250-2,500/month
                </p>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}