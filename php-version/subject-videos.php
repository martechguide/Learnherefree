<?php
session_start();
require_once 'config/database.php';
require_once 'includes/auth.php';
require_once 'includes/functions.php';

requireAuth();

$subjectId = $_GET['subject_id'] ?? null;
if (!$subjectId) {
    header('Location: index.php');
    exit;
}

$subject = getSubject($db, $subjectId);
if (!$subject) {
    header('Location: index.php?error=subject_not_found');
    exit;
}

$batch = getBatch($db, $subject['batch_id']);
$videos = getVideosBySubject($db, $subjectId);
$multiPlatformVideos = getMultiPlatformVideosBySubject($db, $subjectId);
$user = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo h($subject['name']); ?> - Videos</title>
    <meta name="description" content="Watch <?php echo h($subject['name']); ?> video lessons with protected YouTube player and progress tracking.">
    
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    
    <style>
        /* Video Protection System */
        .video-container {
            position: relative;
            width: 100%;
            height: 0;
            padding-bottom: 56.25%; /* 16:9 aspect ratio */
            background: #000;
            border-radius: 8px;
            overflow: hidden;
        }
        
        .video-container iframe {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            border: none;
        }
        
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
        
        .video-container:hover .video-blocker {
            opacity: 1;
        }
        
        /* Top blocker - covers full width */
        .top-blocker {
            top: 0;
            left: 0;
            right: 0;
            height: 15%;
        }
        
        /* Video ID patch - bottom center, permanently black */
        .video-id-patch {
            bottom: 15px;
            right: 15px;
            width: 80px;
            height: 25px;
            background: rgba(0, 0, 0, 1) !important;
            opacity: 1 !important;
            border-radius: 3px;
        }
        
        /* Right side blocker */
        .right-blocker {
            top: 15%;
            right: 0;
            bottom: 15%;
            width: 25%;
        }
        
        /* Bottom blocker */
        .bottom-blocker {
            bottom: 0;
            left: 0;
            right: 25%;
            height: 15%;
        }
        
        .video-card {
            transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .video-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }
    </style>
</head>
<body class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                <div class="flex items-center">
                    <a href="batch-subjects.php?batch_id=<?php echo $subject['batch_id']; ?>" class="text-gray-400 hover:text-gray-600 mr-4">
                        <i class="fas fa-arrow-left"></i>
                    </a>
                    <img src="assets/logo.png" alt="Logo" class="w-8 h-8 mr-3">
                    <div>
                        <h1 class="text-xl font-semibold text-gray-900"><?php echo h($subject['name']); ?></h1>
                        <p class="text-sm text-gray-500"><?php echo h($batch['name']); ?></p>
                    </div>
                </div>
                
                <div class="flex items-center space-x-4">
                    <a href="admin.php" class="text-gray-500 hover:text-gray-700">
                        <i class="fas fa-cog"></i>
                    </a>
                    <span class="text-sm text-gray-600"><?php echo h($user['first_name']); ?></span>
                    <a href="logout.php" class="text-gray-400 hover:text-gray-500">
                        <i class="fas fa-sign-out-alt"></i>
                    </a>
                </div>
            </div>
        </div>
    </header>

    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Subject Header -->
        <div class="bg-<?php echo h($subject['color']); ?>-600 rounded-lg p-6 mb-8 text-white">
            <div class="flex items-center mb-4">
                <div class="w-16 h-16 bg-white bg-opacity-20 rounded-lg flex items-center justify-center mr-4">
                    <i class="<?php echo h($subject['icon']); ?> text-2xl"></i>
                </div>
                <div>
                    <h2 class="text-2xl font-bold"><?php echo h($subject['name']); ?></h2>
                    <p class="opacity-90"><?php echo h($subject['description'] ?: 'Comprehensive video lessons and learning materials.'); ?></p>
                </div>
            </div>
            <div class="flex items-center text-sm opacity-75">
                <i class="fas fa-play mr-2"></i>
                <?php echo count($videos) + count($multiPlatformVideos); ?> Videos Available
                <span class="ml-4">
                    <i class="fas fa-clock mr-2"></i>
                    Updated <?php echo timeAgo($subject['updated_at']); ?>
                </span>
            </div>
        </div>

        <!-- Adsterra Banner Ad -->
        <div class="ad-container mb-8">
            <div class="text-center">
                <script type="text/javascript">
                    atOptions = {
                        'key': 'your-adsterra-banner-key',
                        'format': 'iframe',
                        'height': 90,
                        'width': 728,
                        'params': {}
                    };
                    document.write('<script type="text/javascript" src="//www.topcreativeformat.com/your-banner-code.js"><\/script>');
                </script>
            </div>
        </div>

        <!-- YouTube Videos Section -->
        <?php if (!empty($videos)): ?>
            <section class="mb-12">
                <h3 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <i class="fab fa-youtube text-red-600 mr-2"></i>
                    YouTube Videos
                </h3>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <?php foreach ($videos as $video): ?>
                        <div class="video-card bg-white rounded-lg shadow-sm border overflow-hidden">
                            <div class="video-container">
                                <iframe 
                                    src="https://www.youtube-nocookie.com/embed/<?php echo h($video['youtube_video_id']); ?>?rel=0&modestbranding=1&showinfo=0"
                                    title="<?php echo h($video['title']); ?>"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowfullscreen>
                                </iframe>
                                
                                <!-- Video Protection System -->
                                <div class="video-protection-overlay">
                                    <!-- Top blocker -->
                                    <div class="video-blocker top-blocker"></div>
                                    <!-- Right side blocker -->
                                    <div class="video-blocker right-blocker"></div>
                                    <!-- Bottom blocker -->
                                    <div class="video-blocker bottom-blocker"></div>
                                    <!-- Video ID patch (permanently black) -->
                                    <div class="video-id-patch"></div>
                                </div>
                            </div>
                            
                            <div class="p-4">
                                <h4 class="font-semibold text-gray-900 mb-2"><?php echo h($video['title']); ?></h4>
                                <?php if ($video['description']): ?>
                                    <p class="text-gray-600 text-sm mb-3 line-clamp-2"><?php echo h($video['description']); ?></p>
                                <?php endif; ?>
                                <div class="flex justify-between items-center text-xs text-gray-500">
                                    <span>
                                        <i class="fas fa-clock mr-1"></i>
                                        <?php echo $video['duration_seconds'] ? formatDuration($video['duration_seconds']) : 'Duration: N/A'; ?>
                                    </span>
                                    <a href="video-player.php?video_id=<?php echo $video['id']; ?>" class="text-blue-600 hover:text-blue-800">
                                        <i class="fas fa-external-link-alt mr-1"></i>
                                        Full Screen
                                    </a>
                                </div>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            </section>
        <?php endif; ?>

        <!-- Multi-Platform Videos Section -->
        <?php if (!empty($multiPlatformVideos)): ?>
            <section class="mb-12">
                <h3 class="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                    <i class="fas fa-video text-purple-600 mr-2"></i>
                    Multi-Platform Videos
                </h3>
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <?php foreach ($multiPlatformVideos as $video): ?>
                        <div class="video-card bg-white rounded-lg shadow-sm border overflow-hidden">
                            <div class="video-container">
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
                                
                                <!-- Video Protection System (same as YouTube) -->
                                <div class="video-protection-overlay">
                                    <div class="video-blocker top-blocker"></div>
                                    <div class="video-blocker right-blocker"></div>
                                    <div class="video-blocker bottom-blocker"></div>
                                    <div class="video-id-patch"></div>
                                </div>
                            </div>
                            
                            <div class="p-4">
                                <div class="flex items-center mb-2">
                                    <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 mr-2">
                                        <?php echo ucfirst(h($video['platform'])); ?>
                                    </span>
                                    <h4 class="font-semibold text-gray-900"><?php echo h($video['title']); ?></h4>
                                </div>
                                <?php if ($video['description']): ?>
                                    <p class="text-gray-600 text-sm mb-3 line-clamp-2"><?php echo h($video['description']); ?></p>
                                <?php endif; ?>
                                <div class="flex justify-between items-center text-xs text-gray-500">
                                    <span>
                                        <i class="fas fa-clock mr-1"></i>
                                        <?php echo $video['duration_seconds'] ? formatDuration($video['duration_seconds']) : 'Duration: N/A'; ?>
                                    </span>
                                    <a href="multi-video-player.php?video_id=<?php echo $video['id']; ?>" class="text-blue-600 hover:text-blue-800">
                                        <i class="fas fa-external-link-alt mr-1"></i>
                                        Full Screen
                                    </a>
                                </div>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            </section>
        <?php endif; ?>

        <!-- Empty State -->
        <?php if (empty($videos) && empty($multiPlatformVideos)): ?>
            <div class="text-center py-12">
                <div class="text-gray-400 mb-4">
                    <i class="fas fa-video text-4xl"></i>
                </div>
                <h3 class="text-lg font-medium text-gray-900 mb-2">No Videos Available</h3>
                <p class="text-gray-500 mb-6">Videos will appear here once they are added to this subject.</p>
                <?php if (isAdmin()): ?>
                    <a href="admin.php?tab=videos&subject_id=<?php echo $subjectId; ?>" class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        <i class="fas fa-plus mr-2"></i>
                        Add Videos
                    </a>
                <?php endif; ?>
            </div>
        <?php endif; ?>

        <!-- Navigation -->
        <div class="mt-12 flex justify-center space-x-4">
            <a href="batch-subjects.php?batch_id=<?php echo $subject['batch_id']; ?>" class="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                <i class="fas fa-arrow-left mr-2"></i>
                Back to Subjects
            </a>
            <a href="multi-video-viewer.php?subject_id=<?php echo $subjectId; ?>" class="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-purple-600 border border-transparent rounded-md hover:bg-purple-700">
                <i class="fas fa-th mr-2"></i>
                Multi-Platform Viewer
            </a>
        </div>

        <!-- Adsterra Native Ad -->
        <div class="ad-container mt-12">
            <div class="text-center">
                <script type="text/javascript">
                    atOptions = {
                        'key': 'your-adsterra-native-key',
                        'format': 'iframe',
                        'height': 250,
                        'width': 300,
                        'params': {}
                    };
                    document.write('<script type="text/javascript" src="//www.topcreativeformat.com/your-native-code.js"><\/script>');
                </script>
            </div>
        </div>
    </main>

    <script>
        // Video progress tracking (basic implementation)
        document.querySelectorAll('iframe').forEach((iframe, index) => {
            iframe.addEventListener('load', function() {
                console.log('Video loaded:', index);
                // Additional progress tracking can be implemented here
            });
        });
        
        // Lazy loading for performance
        if ('IntersectionObserver' in window) {
            const videoObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const iframe = entry.target.querySelector('iframe');
                        if (iframe && !iframe.src) {
                            iframe.src = iframe.dataset.src;
                        }
                    }
                });
            });
            
            document.querySelectorAll('.video-container').forEach(container => {
                videoObserver.observe(container);
            });
        }
    </script>
</body>
</html>