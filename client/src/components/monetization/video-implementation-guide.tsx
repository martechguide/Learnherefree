import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { 
  Copy, 
  PlayCircle, 
  Code, 
  Monitor,
  Smartphone,
  Globe,
  CheckCircle,
  ArrowRight,
  AlertTriangle,
  ExternalLink
} from 'lucide-react';

export default function VideoImplementationGuide() {
  const [activeExample, setActiveExample] = useState('youtube');

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    const toast = document.createElement('div');
    toast.textContent = `${type} copied to clipboard!`;
    toast.style.cssText = 'position: fixed; top: 20px; right: 20px; background: #10b981; color: white; padding: 12px 24px; border-radius: 8px; z-index: 10000; font-weight: 500;';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  const implementationExamples = {
    youtube: {
      name: 'YouTube/Vimeo Embed',
      description: 'Add ads to YouTube or Vimeo embedded videos',
      code: `<!-- Your Video Player Container -->
<div id="video-container" style="position: relative; width: 100%; max-width: 800px;">
  <!-- YouTube/Vimeo Embed -->
  <iframe id="main-video" 
    width="100%" 
    height="450" 
    src="https://www.youtube.com/embed/VIDEO_ID" 
    frameborder="0" 
    allowfullscreen>
  </iframe>
  
  <!-- PRE-ROLL AD CODE - Paste from "Video Ad Setup" tab -->
  <div id="preroll-ad" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); z-index: 10; display: flex; align-items: center; justify-content: center;">
    <div style="background: white; padding: 20px; border-radius: 8px; text-align: center;">
      <!-- PASTE YOUR PRE-ROLL AD CODE HERE -->
      <div id="adsterra-preroll"></div>
      <button onclick="skipPrerollAd()" style="margin-top: 15px; padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 4px;">Skip Ad</button>
    </div>
  </div>
  
  <!-- BANNER OVERLAY AD CODE - Paste from "Video Ad Setup" tab -->
  <!-- PASTE YOUR BANNER OVERLAY CODE HERE -->
</div>

<script>
function skipPrerollAd() {
  document.getElementById('preroll-ad').style.display = 'none';
  document.getElementById('main-video').src += '&autoplay=1';
}
</script>`
    },
    html5: {
      name: 'HTML5 Video Player',
      description: 'Add ads to HTML5 video players',
      code: `<!-- Your HTML5 Video Player -->
<div id="video-container" style="position: relative; width: 100%; max-width: 800px;">
  <video id="main-video" controls width="100%" height="450">
    <source src="your-video.mp4" type="video/mp4">
  </video>
  
  <!-- PRE-ROLL AD CODE - Paste from "Video Ad Setup" tab -->
  <!-- PASTE YOUR PRE-ROLL AD CODE HERE -->
  
  <!-- BANNER OVERLAY AD CODE - Paste from "Video Ad Setup" tab -->
  <!-- PASTE YOUR BANNER OVERLAY CODE HERE -->
  
  <!-- MID-ROLL AD CODE - Paste from "Video Ad Setup" tab -->
  <!-- PASTE YOUR MID-ROLL AD CODE HERE -->
  
  <!-- POST-ROLL AD CODE - Paste from "Video Ad Setup" tab -->
  <!-- PASTE YOUR POST-ROLL AD CODE HERE -->
</div>

<script>
// Your HTML5 video is ready for ads!
// The pasted ad codes will handle everything automatically
console.log('Video player with ads ready!');
</script>`
    },
    react: {
      name: 'React Video Component',
      description: 'Add ads to React video components',
      code: `import React, { useRef, useEffect } from 'react';

function VideoPlayerWithAds({ videoSrc }) {
  const videoRef = useRef(null);

  useEffect(() => {
    // PASTE YOUR MID-ROLL AD CODE HERE (inside useEffect)
    // PASTE YOUR POST-ROLL AD CODE HERE (inside useEffect)
  }, []);

  return (
    <div id="video-container" style={{ position: 'relative', width: '100%', maxWidth: '800px' }}>
      <video 
        ref={videoRef}
        id="main-video"
        controls 
        width="100%" 
        height="450"
        src={videoSrc}
      />
      
      {/* PRE-ROLL AD - Paste JSX version here */}
      {/* BANNER OVERLAY AD - Paste JSX version here */}
    </div>
  );
}

export default VideoPlayerWithAds;`
    },
    wordpress: {
      name: 'WordPress Video',
      description: 'Add ads to WordPress video posts',
      code: `<!-- In your WordPress post/page editor (HTML mode) -->
<div id="video-container" style="position: relative; width: 100%; max-width: 800px;">
  <!-- WordPress Video Embed or HTML5 video -->
  [video src="your-video.mp4" width="800" height="450"]
  
  <!-- OR for YouTube -->
  [embed]https://www.youtube.com/watch?v=VIDEO_ID[/embed]
  
  <!-- PRE-ROLL AD CODE - Paste below video -->
  <!-- PASTE YOUR PRE-ROLL AD CODE HERE -->
  
  <!-- BANNER OVERLAY AD CODE -->
  <!-- PASTE YOUR BANNER OVERLAY CODE HERE -->
</div>

<!-- Add to your theme's functions.php or use a code snippet plugin -->
<script>
// PASTE YOUR MID-ROLL AD CODE HERE
// PASTE YOUR POST-ROLL AD CODE HERE
</script>`
    }
  };

  const stepByStepProcess = [
    {
      step: 1,
      title: 'Apply to Ad Networks',
      description: 'Go to "Network Management" → Click "Apply Now" for networks like Google AdSense, ExoClick, PropellerAds',
      action: 'Get approved and obtain Publisher ID + Zone ID',
      time: '1-7 days'
    },
    {
      step: 2,
      title: 'Configure Networks',
      description: 'Go to "Network Management" → "Configuration" tab',
      action: 'Enter your Publisher ID and Zone ID, click "Save Configuration"',
      time: '5 minutes'
    },
    {
      step: 3,
      title: 'Generate Ad Codes',
      description: 'Go to "Video Ad Setup" → Choose ad type (Pre-Roll, Mid-Roll, etc.)',
      action: 'Select network, configure timing, click "Copy Code"',
      time: '10 minutes'
    },
    {
      step: 4,
      title: 'Implement in Video Player',
      description: 'Paste the copied ad codes in your video player HTML/JavaScript',
      action: 'Follow the implementation examples below',
      time: '30 minutes'
    },
    {
      step: 5,
      title: 'Test Your Setup',
      description: 'Go to "Live Demo" to preview how ads will appear',
      action: 'Verify timing and placement work correctly',
      time: '15 minutes'
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="h-5 w-5" />
            How to Place Ad Codes in Your Video Player
          </CardTitle>
          <p className="text-gray-600 dark:text-gray-400">
            Complete guide to implementing generated ad codes in different video players
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            {stepByStepProcess.map((step, index) => (
              <div key={step.step} className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="w-8 h-8 bg-blue-500 text-white rounded-full mx-auto mb-2 flex items-center justify-center font-bold">
                  {step.step}
                </div>
                <h4 className="font-medium text-sm mb-1">{step.title}</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">{step.time}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeExample} onValueChange={setActiveExample} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="youtube">YouTube/Vimeo</TabsTrigger>
          <TabsTrigger value="html5">HTML5 Video</TabsTrigger>
          <TabsTrigger value="react">React Component</TabsTrigger>
          <TabsTrigger value="wordpress">WordPress</TabsTrigger>
        </TabsList>

        {Object.entries(implementationExamples).map(([key, example]) => (
          <TabsContent key={key} value={key} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Monitor className="h-5 w-5" />
                  {example.name}
                </CardTitle>
                <p className="text-gray-600 dark:text-gray-400">{example.description}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">Implementation Code</h4>
                      <Button
                        size="sm"
                        onClick={() => copyToClipboard(example.code, 'Implementation code')}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy Code
                      </Button>
                    </div>
                    <Textarea
                      value={example.code}
                      className="font-mono text-sm h-96"
                      readOnly
                    />
                  </div>
                  
                  <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h5 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                      How to use this code:
                    </h5>
                    <ol className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                      <li>1. Copy the code above</li>
                      <li>2. Replace "PASTE YOUR AD CODE HERE" with codes from Video Ad Setup</li>
                      <li>3. Replace video URLs/sources with your actual videos</li>
                      <li>4. Test the implementation using Live Demo</li>
                    </ol>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-500" />
            Important Notes
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <h5 className="font-medium text-green-800 dark:text-green-200 mb-2">✓ Do This</h5>
              <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                <li>• Test ads in "Live Demo" first</li>
                <li>• Configure networks before copying codes</li>
                <li>• Use multiple networks for better fill rates</li>
                <li>• Check ad placement timing carefully</li>
              </ul>
            </div>
            
            <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <h5 className="font-medium text-red-800 dark:text-red-200 mb-2">✗ Avoid This</h5>
              <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                <li>• Don't use codes without Publisher ID</li>
                <li>• Don't place too many ads (annoys viewers)</li>
                <li>• Don't skip testing phase</li>
                <li>• Don't forget mobile responsiveness</li>
              </ul>
            </div>
          </div>
          
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <h5 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">Revenue Optimization Tips</h5>
            <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
              <li>• Pre-Roll ads have highest CPM rates</li>
              <li>• Use 2-3 Mid-Roll breaks for longer videos (10+ minutes)</li>
              <li>• Banner overlays work best in bottom-right position</li>
              <li>• Post-Roll ads capture completion bonus revenue</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}