<?php
session_start();
require_once 'config/database.php';
require_once 'includes/auth.php';
require_once 'includes/functions.php';

requireAuth();

$batchId = $_GET['batch_id'] ?? null;
$subjectId = $_GET['subject_id'] ?? null;
$user = getCurrentUser();

if ($subjectId) {
    $subject = getSubject($db, $subjectId);
    $batch = getBatch($db, $subject['batch_id']);
    $videos = getVideosBySubject($db, $subjectId);
    $multiPlatformVideos = getMultiPlatformVideosBySubject($db, $subjectId);
    $pageTitle = "Multi-Platform Videos - {$subject['name']}";
} elseif ($batchId) {
    $batch = getBatch($db, $batchId);
    $subjects = getSubjectsByBatch($db, $batchId);
    $pageTitle = "Multi-Platform Videos - {$batch['name']}";
} else {
    header('Location: index.php');
    exit;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo h($pageTitle); ?></title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    
    <style>
        /* Platform-specific video container styling */
        .platform-video-container {
            position: relative;
            width: 100%;
            height: 0;
            padding-bottom: 56.25%;
            background: #000;
            border-radius: 8px;
            overflow: hidden;
        }
        
        .platform-video-container iframe {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            border: none;
        }
        
        /* Video protection system for all platforms */
        .video-protection-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 10;
            pointer-events: none;
        }
        
        .video-blocker {
            position: absolute;
            background: rgba(0, 0, 0, 0.8);
            transition: opacity 0.3s ease;
            opacity: 0;
            pointer-events: none;
        }
        
        .platform-video-container:hover .video-blocker {
            opacity: 1;
        }
        
        .top-blocker { top: 0; left: 0; right: 0; height: 15%; }
        .right-blocker { top: 15%; right: 0; bottom: 15%; width: 25%; }
        .bottom-blocker { bottom: 0; left: 0; right: 25%; height: 15%; }
        .video-id-patch { 
            bottom: 15px; right: 15px; width: 80px; height: 25px; 
            background: rgba(0, 0, 0, 1) !important; opacity: 1 !important; 
            border-radius: 3px; 
        }
        
        .platform-tab {
            transition: all 0.2s ease;
        }
        
        .platform-tab.active {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            transform: translateY(-1px);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
        }
    </style>
</head>
<body class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                <div class="flex items-center">
                    <a href="<?php echo $subjectId ? "subject-videos.php?subject_id=$subjectId" : "batch-subjects.php?batch_id=$batchId"; ?>" class="text-gray-400 hover:text-gray-600 mr-4">
                        <i class="fas fa-arrow-left"></i>
                    </a>
                    <img src="assets/logo.png" alt="Logo" class="w-8 h-8 mr-3">
                    <div>
                        <h1 class="text-xl font-semibold text-gray-900">Multi-Platform Videos</h1>
                        <p class="text-sm text-gray-500"><?php echo h($batch['name']); ?></p>
                    </div>
                </div>
                
                <div class="flex items-center space-x-4">
                    <span class="text-sm text-gray-600"><?php echo h($user['first_name']); ?></span>
                    <a href="logout.php" class="text-gray-400 hover:text-gray-500">
                        <i class="fas fa-sign-out-alt"></i>
                    </a>
                </div>
            </div>
        </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Platform Header -->
        <div class="bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg p-6 mb-8 text-white">
            <h2 class="text-2xl font-bold mb-2">Multi-Platform Video Experience</h2>
            <p class="opacity-90">Watch videos from YouTube, Vimeo, Facebook, DailyMotion, and Twitch - all in one place</p>
            <div class="mt-4 flex items-center text-sm opacity-75">
                <i class="fas fa-video mr-2"></i>
                Universal video protection system active
                <span class="ml-4">
                    <i class="fas fa-shield-alt mr-2"></i>
                    Download prevention enabled
                </span>
            </div>
        </div>

        <!-- Platform Tabs -->
        <div class="mb-8">
            <div class="flex flex-wrap gap-2">
                <button onclick="showPlatform('youtube')" id="tab-youtube" class="platform-tab px-4 py-2 rounded-lg border transition-all duration-200 bg-white hover:bg-gray-50">
                    <i class="fab fa-youtube text-red-600 mr-2"></i>
                    YouTube
                </button>
                <button onclick="showPlatform('vimeo')" id="tab-vimeo" class="platform-tab px-4 py-2 rounded-lg border transition-all duration-200 bg-white hover:bg-gray-50">
                    <i class="fab fa-vimeo text-blue-500 mr-2"></i>
                    Vimeo
                </button>
                <button onclick="showPlatform('facebook')" id="tab-facebook" class="platform-tab px-4 py-2 rounded-lg border transition-all duration-200 bg-white hover:bg-gray-50">
                    <i class="fab fa-facebook text-blue-600 mr-2"></i>
                    Facebook
                </button>
                <button onclick="showPlatform('dailymotion')" id="tab-dailymotion" class="platform-tab px-4 py-2 rounded-lg border transition-all duration-200 bg-white hover:bg-gray-50">
                    <i class="fas fa-video text-orange-500 mr-2"></i>
                    DailyMotion
                </button>
                <button onclick="showPlatform('twitch')" id="tab-twitch" class="platform-tab px-4 py-2 rounded-lg border transition-all duration-200 bg-white hover:bg-gray-50">
                    <i class="fab fa-twitch text-purple-600 mr-2"></i>
                    Twitch
                </button>
                <button onclick="showPlatform('all')" id="tab-all" class="platform-tab px-4 py-2 rounded-lg border transition-all duration-200 bg-white hover:bg-gray-50 active">
                    <i class="fas fa-th mr-2"></i>
                    All Platforms
                </button>
            </div>
        </div>

        <!-- YouTube Videos -->
        <div id="platform-youtube" class="platform-content hidden">
            <h3 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <i class="fab fa-youtube text-red-600 mr-2"></i>
                YouTube Videos
            </h3>
            <?php if (isset($videos) && !empty($videos)): ?>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <?php foreach ($videos as $video): ?>
                        <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
                            <div class="platform-video-container">
                                <iframe 
                                    src="https://www.youtube-nocookie.com/embed/<?php echo h($video['youtube_video_id']); ?>?rel=0&modestbranding=1&showinfo=0"
                                    title="<?php echo h($video['title']); ?>"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowfullscreen>
                                </iframe>
                                <div class="video-protection-overlay">
                                    <div class="video-blocker top-blocker"></div>
                                    <div class="video-blocker right-blocker"></div>
                                    <div class="video-blocker bottom-blocker"></div>
                                    <div class="video-id-patch"></div>
                                </div>
                            </div>
                            <div class="p-4">
                                <h4 class="font-semibold text-gray-900 mb-2"><?php echo h($video['title']); ?></h4>
                                <p class="text-gray-600 text-sm line-clamp-2"><?php echo h($video['description'] ?? 'YouTube video content'); ?></p>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php else: ?>
                <div class="text-center py-8 text-gray-500">
                    <i class="fab fa-youtube text-4xl text-red-600 mb-4"></i>
                    <p>No YouTube videos available</p>
                </div>
            <?php endif; ?>
        </div>

        <!-- Multi-Platform Videos by Platform -->
        <?php 
        $platforms = ['vimeo', 'facebook', 'dailymotion', 'twitch'];
        foreach ($platforms as $platform): 
            $platformVideos = array_filter($multiPlatformVideos ?? [], function($v) use ($platform) {
                return $v['platform'] === $platform;
            });
        ?>
        <div id="platform-<?php echo $platform; ?>" class="platform-content hidden">
            <h3 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <i class="<?php 
                    echo $platform === 'vimeo' ? 'fab fa-vimeo text-blue-500' : 
                        ($platform === 'facebook' ? 'fab fa-facebook text-blue-600' : 
                        ($platform === 'dailymotion' ? 'fas fa-video text-orange-500' : 
                        'fab fa-twitch text-purple-600')); 
                ?> mr-2"></i>
                <?php echo ucfirst($platform); ?> Videos
            </h3>
            
            <?php if (!empty($platformVideos)): ?>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <?php foreach ($platformVideos as $video): ?>
                        <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
                            <div class="platform-video-container">
                                <?php
                                $embedUrl = '';
                                switch ($platform) {
                                    case 'vimeo':
                                        $embedUrl = "https://player.vimeo.com/video/{$video['video_id']}";
                                        break;
                                    case 'facebook':
                                        $embedUrl = "https://www.facebook.com/plugins/video.php?href=" . urlencode($video['video_url']);
                                        break;
                                    case 'dailymotion':
                                        $embedUrl = "https://www.dailymotion.com/embed/video/{$video['video_id']}";
                                        break;
                                    case 'twitch':
                                        $embedUrl = "https://player.twitch.tv/?video={$video['video_id']}&parent=" . $_SERVER['HTTP_HOST'];
                                        break;
                                }
                                ?>
                                <iframe 
                                    src="<?php echo h($embedUrl); ?>"
                                    title="<?php echo h($video['title']); ?>"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowfullscreen>
                                </iframe>
                                <div class="video-protection-overlay">
                                    <div class="video-blocker top-blocker"></div>
                                    <div class="video-blocker right-blocker"></div>
                                    <div class="video-blocker bottom-blocker"></div>
                                    <div class="video-id-patch"></div>
                                </div>
                            </div>
                            <div class="p-4">
                                <h4 class="font-semibold text-gray-900 mb-2"><?php echo h($video['title']); ?></h4>
                                <p class="text-gray-600 text-sm line-clamp-2"><?php echo h($video['description'] ?? ucfirst($platform) . ' video content'); ?></p>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php else: ?>
                <div class="text-center py-8 text-gray-500">
                    <i class="<?php 
                        echo $platform === 'vimeo' ? 'fab fa-vimeo text-4xl text-blue-500' : 
                            ($platform === 'facebook' ? 'fab fa-facebook text-4xl text-blue-600' : 
                            ($platform === 'dailymotion' ? 'fas fa-video text-4xl text-orange-500' : 
                            'fab fa-twitch text-4xl text-purple-600')); 
                    ?> mb-4"></i>
                    <p>No <?php echo ucfirst($platform); ?> videos available</p>
                </div>
            <?php endif; ?>
        </div>
        <?php endforeach; ?>

        <!-- All Platforms View -->
        <div id="platform-all" class="platform-content">
            <h3 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <i class="fas fa-th text-purple-600 mr-2"></i>
                All Platform Videos
            </h3>
            
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- YouTube Videos -->
                <?php if (isset($videos)): ?>
                    <?php foreach ($videos as $video): ?>
                        <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
                            <div class="platform-video-container">
                                <iframe 
                                    src="https://www.youtube-nocookie.com/embed/<?php echo h($video['youtube_video_id']); ?>?rel=0&modestbranding=1&showinfo=0"
                                    title="<?php echo h($video['title']); ?>"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowfullscreen>
                                </iframe>
                                <div class="video-protection-overlay">
                                    <div class="video-blocker top-blocker"></div>
                                    <div class="video-blocker right-blocker"></div>
                                    <div class="video-blocker bottom-blocker"></div>
                                    <div class="video-id-patch"></div>
                                </div>
                            </div>
                            <div class="p-4">
                                <div class="flex items-center mb-2">
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 mr-2">
                                        <i class="fab fa-youtube mr-1"></i>
                                        YouTube
                                    </span>
                                    <h4 class="font-semibold text-gray-900"><?php echo h($video['title']); ?></h4>
                                </div>
                                <p class="text-gray-600 text-sm line-clamp-2"><?php echo h($video['description'] ?? 'YouTube video content'); ?></p>
                            </div>
                        </div>
                    <?php endforeach; ?>
                <?php endif; ?>

                <!-- Multi-Platform Videos -->
                <?php if (isset($multiPlatformVideos)): ?>
                    <?php foreach ($multiPlatformVideos as $video): ?>
                        <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
                            <div class="platform-video-container">
                                <?php
                                $embedUrl = '';
                                switch ($video['platform']) {
                                    case 'vimeo':
                                        $embedUrl = "https://player.vimeo.com/video/{$video['video_id']}";
                                        break;
                                    case 'facebook':
                                        $embedUrl = "https://www.facebook.com/plugins/video.php?href=" . urlencode($video['video_url']);
                                        break;
                                    case 'dailymotion':
                                        $embedUrl = "https://www.dailymotion.com/embed/video/{$video['video_id']}";
                                        break;
                                    case 'twitch':
                                        $embedUrl = "https://player.twitch.tv/?video={$video['video_id']}&parent=" . $_SERVER['HTTP_HOST'];
                                        break;
                                }
                                ?>
                                <iframe 
                                    src="<?php echo h($embedUrl); ?>"
                                    title="<?php echo h($video['title']); ?>"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowfullscreen>
                                </iframe>
                                <div class="video-protection-overlay">
                                    <div class="video-blocker top-blocker"></div>
                                    <div class="video-blocker right-blocker"></div>
                                    <div class="video-blocker bottom-blocker"></div>
                                    <div class="video-id-patch"></div>
                                </div>
                            </div>
                            <div class="p-4">
                                <div class="flex items-center mb-2">
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium <?php 
                                        echo $video['platform'] === 'vimeo' ? 'bg-blue-100 text-blue-800' : 
                                            ($video['platform'] === 'facebook' ? 'bg-blue-100 text-blue-800' : 
                                            ($video['platform'] === 'dailymotion' ? 'bg-orange-100 text-orange-800' : 
                                            'bg-purple-100 text-purple-800')); 
                                    ?> mr-2">
                                        <?php echo ucfirst($video['platform']); ?>
                                    </span>
                                    <h4 class="font-semibold text-gray-900"><?php echo h($video['title']); ?></h4>
                                </div>
                                <p class="text-gray-600 text-sm line-clamp-2"><?php echo h($video['description'] ?? ucfirst($video['platform']) . ' video content'); ?></p>
                            </div>
                        </div>
                    <?php endforeach; ?>
                <?php endif; ?>
            </div>

            <!-- Empty State -->
            <?php if (empty($videos ?? []) && empty($multiPlatformVideos ?? [])): ?>
                <div class="text-center py-12">
                    <div class="text-gray-400 mb-4">
                        <i class="fas fa-video text-4xl"></i>
                    </div>
                    <h3 class="text-lg font-medium text-gray-900 mb-2">No Videos Available</h3>
                    <p class="text-gray-500 mb-6">Add videos from various platforms to see them here.</p>
                    <?php if (isAdmin()): ?>
                        <a href="admin.php?tab=videos" class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                            <i class="fas fa-plus mr-2"></i>
                            Add Videos
                        </a>
                    <?php endif; ?>
                </div>
            <?php endif; ?>
        </div>
    </main>

    <script>
        function showPlatform(platform) {
            // Hide all platform content
            document.querySelectorAll('.platform-content').forEach(content => {
                content.classList.add('hidden');
            });
            
            // Remove active class from all tabs
            document.querySelectorAll('.platform-tab').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Show selected platform content
            document.getElementById('platform-' + platform).classList.remove('hidden');
            
            // Add active class to selected tab
            document.getElementById('tab-' + platform).classList.add('active');
        }
        
        // Initialize with 'all' platform view
        document.addEventListener('DOMContentLoaded', function() {
            showPlatform('all');
        });
        
        // Lazy loading for better performance
        if ('IntersectionObserver' in window) {
            const videoObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const iframe = entry.target.querySelector('iframe');
                        if (iframe && iframe.dataset.src) {
                            iframe.src = iframe.dataset.src;
                            iframe.removeAttribute('data-src');
                        }
                    }
                });
            });
            
            document.querySelectorAll('.platform-video-container').forEach(container => {
                videoObserver.observe(container);
            });
        }
    </script>
</body>
</html>