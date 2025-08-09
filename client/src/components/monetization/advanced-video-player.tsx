import React, { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Settings, 
  Clock,
  Eye,
  X,
  DollarSign,
  RotateCcw,
  SkipForward
} from 'lucide-react';

interface AdConfig {
  enabled: boolean;
  frequency: number;
  duration: number;
  skipAfter: number;
}

interface NetworkConfig {
  enabled: boolean;
  publisherId: string;
  preRoll: AdConfig;
  midRoll: AdConfig;
  postRoll: AdConfig;
  bannerOverlay: AdConfig;
  socialBar?: AdConfig;
  popunder?: AdConfig;
  native?: AdConfig;
}

export default function AdvancedVideoPlayer() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(50);
  const [showControls, setShowControls] = useState(false);
  
  // Ad states
  const [currentAd, setCurrentAd] = useState<{
    type: 'pre-roll' | 'mid-roll' | 'post-roll' | 'banner' | 'social' | 'popunder' | 'native' | null;
    network: string;
    timeLeft: number;
    skippable: boolean;
  }>({ type: null, network: '', timeLeft: 0, skippable: false });
  
  const [adRevenue, setAdRevenue] = useState({
    total: 0,
    today: 0,
    impressions: 0
  });
  
  const [showAdSettings, setShowAdSettings] = useState(false);

  // Network configurations
  const [networkConfigs, setNetworkConfigs] = useState<Record<string, NetworkConfig>>({
    'adsterra': {
      enabled: true,
      publisherId: '',
      preRoll: { enabled: true, frequency: 1, duration: 15, skipAfter: 5 },
      midRoll: { enabled: true, frequency: 2, duration: 20, skipAfter: 5 },
      postRoll: { enabled: true, frequency: 1, duration: 10, skipAfter: 3 },
      bannerOverlay: { enabled: true, frequency: 3, duration: 30, skipAfter: 0 },
      socialBar: { enabled: true, frequency: 1, duration: 0, skipAfter: 0 },
      popunder: { enabled: true, frequency: 1, duration: 0, skipAfter: 0 },
      native: { enabled: true, frequency: 2, duration: 0, skipAfter: 0 }
    },
    'vdo-ai': {
      enabled: true,
      publisherId: '',
      preRoll: { enabled: true, frequency: 1, duration: 15, skipAfter: 5 },
      midRoll: { enabled: true, frequency: 2, duration: 20, skipAfter: 5 },
      postRoll: { enabled: true, frequency: 1, duration: 10, skipAfter: 3 },
      bannerOverlay: { enabled: true, frequency: 2, duration: 25, skipAfter: 0 }
    },
    'exoclick': {
      enabled: false,
      publisherId: '',
      preRoll: { enabled: true, frequency: 1, duration: 10, skipAfter: 3 },
      midRoll: { enabled: true, frequency: 3, duration: 15, skipAfter: 3 },
      postRoll: { enabled: true, frequency: 1, duration: 8, skipAfter: 2 },
      bannerOverlay: { enabled: true, frequency: 4, duration: 20, skipAfter: 0 }
    },
    'clickadilla': {
      enabled: false,
      publisherId: '',
      preRoll: { enabled: true, frequency: 1, duration: 12, skipAfter: 4 },
      midRoll: { enabled: true, frequency: 2, duration: 18, skipAfter: 4 },
      postRoll: { enabled: true, frequency: 1, duration: 10, skipAfter: 3 },
      bannerOverlay: { enabled: true, frequency: 3, duration: 30, skipAfter: 0 }
    }
  });

  // Sample test ads
  const sampleAds = {
    'pre-roll': {
      title: 'Sample Pre-Roll Ad',
      content: 'Premium Product Advertisement',
      duration: 15,
      cpm: 8.50
    },
    'mid-roll': {
      title: 'Sample Mid-Roll Ad', 
      content: 'Service Advertisement',
      duration: 20,
      cpm: 12.25
    },
    'post-roll': {
      title: 'Sample Post-Roll Ad',
      content: 'Brand Advertisement',
      duration: 10,
      cpm: 6.75
    },
    'banner': {
      title: 'Banner Overlay',
      content: 'Visit our website for exclusive deals',
      duration: 30,
      cpm: 4.20
    },
    'social': {
      title: 'Social Bar Ad',
      content: 'Join thousands of satisfied customers',
      duration: 0,
      cpm: 3.50
    },
    'popunder': {
      title: 'Popunder Ad',
      content: 'Discover amazing offers',
      duration: 0,
      cpm: 5.80
    },
    'native': {
      title: 'Native Ad',
      content: 'Recommended for you',
      duration: 0,
      cpm: 7.30
    }
  };

  // Ad countdown timer
  useEffect(() => {
    if (currentAd.type && currentAd.timeLeft > 0) {
      const timer = setTimeout(() => {
        setCurrentAd(prev => ({ ...prev, timeLeft: prev.timeLeft - 1 }));
      }, 1000);
      return () => clearTimeout(timer);
    } else if (currentAd.type && currentAd.timeLeft === 0) {
      handleAdComplete();
    }
  }, [currentAd.timeLeft]);

  const handlePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        // Check for pre-roll ad first
        if (currentTime === 0 && shouldShowAd('pre-roll')) {
          showAd('pre-roll', 'adsterra');
          return;
        }
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const shouldShowAd = (type: string): boolean => {
    const enabledNetworks = Object.entries(networkConfigs).filter(([_, config]) => config.enabled);
    return enabledNetworks.some(([_, config]) => {
      const adConfig = config[type as keyof NetworkConfig] as AdConfig;
      return adConfig?.enabled;
    });
  };

  const showAd = (type: string, network: string) => {
    const config = networkConfigs[network];
    const adConfig = config[type as keyof NetworkConfig] as AdConfig;
    
    if (!adConfig?.enabled) return;

    const duration = adConfig.duration || sampleAds[type as keyof typeof sampleAds].duration;
    const skipAfter = adConfig.skipAfter;
    
    setCurrentAd({
      type: type as any,
      network,
      timeLeft: duration,
      skippable: skipAfter > 0
    });

    // Simulate ad impression
    setAdRevenue(prev => ({
      ...prev,
      impressions: prev.impressions + 1,
      today: prev.today + sampleAds[type as keyof typeof sampleAds].cpm / 1000,
      total: prev.total + sampleAds[type as keyof typeof sampleAds].cpm / 1000
    }));

    // Auto-trigger specific ad types
    if (type === 'popunder') {
      setTimeout(() => handlePopunder(network), 1000);
    }
    if (type === 'social') {
      setTimeout(() => handleSocialBar(network), 500);
    }
  };

  const handleAdComplete = () => {
    setCurrentAd({ type: null, network: '', timeLeft: 0, skippable: false });
    
    // Resume video if it was a video ad
    if (currentAd.type === 'pre-roll' && videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSkipAd = () => {
    if (currentAd.skippable && currentAd.timeLeft <= (getCurrentAdConfig()?.skipAfter || 0)) {
      handleAdComplete();
    }
  };

  const getCurrentAdConfig = () => {
    const config = networkConfigs[currentAd.network];
    return config?.[currentAd.type as keyof NetworkConfig] as AdConfig;
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setCurrentTime(time);
      
      // Check for mid-roll ads
      if (Math.floor(time) === 30 && shouldShowAd('mid-roll')) {
        videoRef.current.pause();
        setIsPlaying(false);
        showAd('mid-roll', 'adsterra');
      }
      
      // Show banner overlay randomly
      if (Math.floor(time) % 45 === 0 && shouldShowAd('bannerOverlay')) {
        showAd('banner', 'vdo-ai');
      }
    }
  };

  const handleVideoEnd = () => {
    setIsPlaying(false);
    if (shouldShowAd('post-roll')) {
      showAd('post-roll', 'adsterra');
    }
  };

  const handlePopunder = (network: string) => {
    // Simulate popunder (would normally open new window)
    console.log(`Popunder ad triggered from ${network}`);
    setTimeout(() => {
      setCurrentAd({ type: null, network: '', timeLeft: 0, skippable: false });
    }, 2000);
  };

  const handleSocialBar = (network: string) => {
    // Show social bar for longer duration
    setTimeout(() => {
      if (currentAd.type === 'social') {
        setCurrentAd({ type: null, network: '', timeLeft: 0, skippable: false });
      }
    }, 5000);
  };

  const updateNetworkConfig = (network: string, updates: Partial<NetworkConfig>) => {
    setNetworkConfigs(prev => ({
      ...prev,
      [network]: { ...prev[network], ...updates }
    }));
  };

  const updateAdConfig = (network: string, adType: string, updates: Partial<AdConfig>) => {
    setNetworkConfigs(prev => ({
      ...prev,
      [network]: {
        ...prev[network],
        [adType]: { ...(prev[network][adType as keyof NetworkConfig] as AdConfig), ...updates }
      }
    }));
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      {/* Revenue Dashboard */}
      <Card className="mb-6 p-4 bg-green-50 dark:bg-green-900/20">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Live Ad Revenue Tracking</h3>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAdSettings(!showAdSettings)}
          >
            <Settings className="h-4 w-4 mr-2" />
            Ad Settings
          </Button>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <DollarSign className="h-4 w-4 text-green-600" />
              <span className="text-2xl font-bold text-green-600">
                ${adRevenue.today.toFixed(2)}
              </span>
            </div>
            <p className="text-sm text-gray-600">Today's Earnings</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Eye className="h-4 w-4 text-blue-600" />
              <span className="text-2xl font-bold text-blue-600">{adRevenue.impressions}</span>
            </div>
            <p className="text-sm text-gray-600">Ad Impressions</p>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <Clock className="h-4 w-4 text-purple-600" />
              <span className="text-2xl font-bold text-purple-600">
                ${(adRevenue.impressions > 0 ? (adRevenue.today / adRevenue.impressions * 1000) : 0).toFixed(2)}
              </span>
            </div>
            <p className="text-sm text-gray-600">Avg CPM</p>
          </div>
        </div>
      </Card>

      {/* Video Player Container */}
      <Card className="p-6">
        <div 
          className="relative bg-black rounded-lg overflow-hidden"
          onMouseEnter={() => setShowControls(true)}
          onMouseLeave={() => setShowControls(false)}
        >
          {/* Main Video */}
          <video
            ref={videoRef}
            className="w-full aspect-video"
            src="https://sample-videos.com/zip/10/mp4/SampleVideo_1280x720_1mb.mp4"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={() => setDuration(videoRef.current?.duration || 0)}
            onEnded={handleVideoEnd}
          />

          {/* Ad Overlays */}
          {currentAd.type === 'pre-roll' && (
            <div className="absolute inset-0 bg-blue-900 flex items-center justify-center">
              <div className="text-center text-white p-8">
                <h3 className="text-2xl font-bold mb-2">{sampleAds['pre-roll'].title}</h3>
                <p className="mb-4">{sampleAds['pre-roll'].content}</p>
                <div className="flex items-center justify-center gap-4">
                  <Badge className="bg-blue-600">
                    {currentAd.network.toUpperCase()} - ${sampleAds['pre-roll'].cpm} CPM
                  </Badge>
                  <span className="text-lg">⏱ {currentAd.timeLeft}s</span>
                  {currentAd.skippable && currentAd.timeLeft <= (getCurrentAdConfig()?.skipAfter || 0) && (
                    <Button onClick={handleSkipAd} size="sm">
                      Skip Ad
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentAd.type === 'mid-roll' && (
            <div className="absolute inset-0 bg-orange-900 flex items-center justify-center">
              <div className="text-center text-white p-8">
                <h3 className="text-2xl font-bold mb-2">{sampleAds['mid-roll'].title}</h3>
                <p className="mb-4">{sampleAds['mid-roll'].content}</p>
                <div className="flex items-center justify-center gap-4">
                  <Badge className="bg-orange-600">
                    {currentAd.network.toUpperCase()} - ${sampleAds['mid-roll'].cpm} CPM
                  </Badge>
                  <span className="text-lg">⏱ {currentAd.timeLeft}s</span>
                  {currentAd.skippable && currentAd.timeLeft <= (getCurrentAdConfig()?.skipAfter || 0) && (
                    <Button onClick={handleSkipAd} size="sm">
                      Skip Ad
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {currentAd.type === 'post-roll' && (
            <div className="absolute inset-0 bg-purple-900 flex items-center justify-center">
              <div className="text-center text-white p-8">
                <h3 className="text-2xl font-bold mb-2">{sampleAds['post-roll'].title}</h3>
                <p className="mb-4">{sampleAds['post-roll'].content}</p>
                <div className="flex items-center justify-center gap-4">
                  <Badge className="bg-purple-600">
                    {currentAd.network.toUpperCase()} - ${sampleAds['post-roll'].cpm} CPM
                  </Badge>
                  <span className="text-lg">⏱ {currentAd.timeLeft}s</span>
                  {currentAd.skippable && currentAd.timeLeft <= (getCurrentAdConfig()?.skipAfter || 0) && (
                    <Button onClick={handleSkipAd} size="sm">
                      Skip Ad
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Banner Overlay */}
          {currentAd.type === 'banner' && (
            <div className="absolute bottom-16 left-4 right-4 bg-yellow-600 text-white p-3 rounded flex justify-between items-center">
              <div>
                <h4 className="font-semibold">{sampleAds.banner.title}</h4>
                <p className="text-sm">{sampleAds.banner.content}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-yellow-800">${sampleAds.banner.cpm} CPM</Badge>
                <Button size="sm" variant="ghost" onClick={handleAdComplete}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          )}

          {/* Social Bar */}
          {currentAd.type === 'social' && (
            <div className="absolute top-0 left-0 right-0 bg-indigo-600 text-white p-2 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold">{sampleAds.social.title}</span>
                <span className="text-sm">{sampleAds.social.content}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge className="bg-indigo-800">${sampleAds.social.cpm} CPM</Badge>
                <Button size="sm" variant="ghost" onClick={handleAdComplete}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          )}

          {/* Popunder Notification */}
          {currentAd.type === 'popunder' && (
            <div className="absolute top-4 right-4 bg-red-600 text-white p-3 rounded shadow-lg">
              <div className="flex items-center gap-2 mb-2">
                <h4 className="font-semibold">{sampleAds.popunder.title}</h4>
                <Button size="sm" variant="ghost" onClick={handleAdComplete}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
              <p className="text-sm">{sampleAds.popunder.content}</p>
              <Badge className="bg-red-800 mt-1">${sampleAds.popunder.cpm} CPM</Badge>
            </div>
          )}

          {/* Native Ad */}
          {currentAd.type === 'native' && (
            <div className="absolute bottom-20 right-4 bg-gray-800 text-white p-4 rounded shadow-lg max-w-xs">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold text-sm">{sampleAds.native.title}</h4>
                <Button size="sm" variant="ghost" onClick={handleAdComplete}>
                  <X className="h-3 w-3" />
                </Button>
              </div>
              <p className="text-xs mb-2">{sampleAds.native.content}</p>
              <Badge className="bg-gray-700 text-xs">${sampleAds.native.cpm} CPM</Badge>
            </div>
          )}

          {/* Video Controls */}
          {showControls && !currentAd.type && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <div className="flex items-center gap-4">
                <Button onClick={handlePlay} size="sm">
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </Button>
                
                <div className="flex-1">
                  <Slider
                    value={[currentTime]}
                    max={duration}
                    step={1}
                    onValueChange={([value]) => {
                      if (videoRef.current) {
                        videoRef.current.currentTime = value;
                        setCurrentTime(value);
                      }
                    }}
                  />
                </div>
                
                <span className="text-white text-sm">
                  {Math.floor(currentTime)}s / {Math.floor(duration)}s
                </span>
                
                <Button 
                  onClick={() => setIsMuted(!isMuted)} 
                  size="sm"
                  variant="ghost"
                >
                  {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Test Ad Buttons */}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => showAd('pre-roll', 'adsterra')} size="sm" variant="outline">
            Test Pre-Roll
          </Button>
          <Button onClick={() => showAd('mid-roll', 'vdo-ai')} size="sm" variant="outline">
            Test Mid-Roll
          </Button>
          <Button onClick={() => showAd('post-roll', 'adsterra')} size="sm" variant="outline">
            Test Post-Roll
          </Button>
          <Button onClick={() => showAd('banner', 'clickadilla')} size="sm" variant="outline">
            Test Banner
          </Button>
          <Button onClick={() => showAd('social', 'adsterra')} size="sm" variant="outline">
            Test Social Bar
          </Button>
          <Button onClick={() => showAd('popunder', 'adsterra')} size="sm" variant="outline">
            Test Popunder
          </Button>
          <Button onClick={() => showAd('native', 'exoclick')} size="sm" variant="outline">
            Test Native
          </Button>
          <Button 
            onClick={() => setAdRevenue({total: 0, today: 0, impressions: 0})} 
            size="sm" 
            variant="outline"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Reset Stats
          </Button>
        </div>
      </Card>

      {/* Ad Settings Panel */}
      {showAdSettings && (
        <Card className="mt-6 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold">Advanced Ad Network Settings</h3>
            <Button onClick={() => setShowAdSettings(false)} variant="ghost" size="sm">
              <X className="h-4 w-4" />
            </Button>
          </div>

          {Object.entries(networkConfigs).map(([network, config]) => (
            <div key={network} className="mb-8 p-4 border rounded">
              <div className="flex justify-between items-center mb-4">
                <h4 className="text-md font-semibold capitalize">{network.replace('-', '.')}</h4>
                <Switch
                  checked={config.enabled}
                  onCheckedChange={(enabled) => updateNetworkConfig(network, { enabled })}
                />
              </div>

              {config.enabled && (
                <div className="space-y-6">
                  <div>
                    <Label htmlFor={`${network}-publisher-id`}>Publisher ID</Label>
                    <Input
                      id={`${network}-publisher-id`}
                      value={config.publisherId}
                      onChange={(e) => updateNetworkConfig(network, { publisherId: e.target.value })}
                      placeholder="Enter your Publisher ID"
                    />
                  </div>

                  {/* Ad Type Configurations */}
                  {Object.entries(config).map(([adType, adConfig]) => {
                    if (typeof adConfig !== 'object' || adType === 'enabled' || adType === 'publisherId') return null;
                    
                    return (
                      <div key={adType} className="p-3 bg-gray-50 dark:bg-gray-800 rounded">
                        <div className="flex justify-between items-center mb-3">
                          <Label className="capitalize">{adType.replace(/([A-Z])/g, ' $1')}</Label>
                          <Switch
                            checked={adConfig.enabled}
                            onCheckedChange={(enabled) => updateAdConfig(network, adType, { enabled })}
                          />
                        </div>

                        {adConfig.enabled && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                              <Label>Frequency per session</Label>
                              <Input
                                type="number"
                                min="1"
                                max="10"
                                value={adConfig.frequency}
                                onChange={(e) => updateAdConfig(network, adType, { frequency: parseInt(e.target.value) })}
                              />
                            </div>
                            {adConfig.duration > 0 && (
                              <div>
                                <Label>Duration (seconds)</Label>
                                <Input
                                  type="number"
                                  min="5"
                                  max="60"
                                  value={adConfig.duration}
                                  onChange={(e) => updateAdConfig(network, adType, { duration: parseInt(e.target.value) })}
                                />
                              </div>
                            )}
                            {adConfig.skipAfter >= 0 && (
                              <div>
                                <Label>Skip after (seconds)</Label>
                                <Input
                                  type="number"
                                  min="0"
                                  max="30"
                                  value={adConfig.skipAfter}
                                  onChange={(e) => updateAdConfig(network, adType, { skipAfter: parseInt(e.target.value) })}
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}