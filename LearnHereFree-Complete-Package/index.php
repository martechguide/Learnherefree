<?php
session_start();

try {
    require_once 'config/database.php';
    require_once 'includes/auth.php';
    require_once 'includes/functions.php';
    
    // Check if user is logged in
    if (!isLoggedIn()) {
        header('Location: login.php');
        exit;
    }
    
    $user = getCurrentUser();
    $batches = getBatches($db);
} catch (Exception $e) {
    // Show error for debugging
    die("Setup Error: " . $e->getMessage() . "<br><br>Please ensure all files are uploaded properly and database is configured correctly.");
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Learn Here Free - Educational Video Platform</title>
    <meta name="description" content="Access comprehensive educational video content with batch-wise organization. Learn with interactive video players and track your progress.">
    
    <!-- Tailwind CSS CDN -->
    <script src="https://cdn.tailwindcss.com"></script>
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest/dist/umd/lucide.js"></script>
    <!-- Font Awesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    
    <style>
        /* Custom CSS for video protection and styling */
        .video-protection-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: transparent;
            z-index: 10;
            pointer-events: none;
        }
        
        .video-blocker {
            position: absolute;
            background: rgba(0, 0, 0, 0.8);
            transition: opacity 0.3s ease;
            opacity: 0;
        }
        
        .video-container:hover .video-blocker {
            opacity: 1;
        }
        
        .video-blocker.permanent {
            opacity: 1 !important;
            background: rgba(0, 0, 0, 1);
        }
        
        /* Adsterra Ad Styles */
        .ad-container {
            margin: 20px 0;
            text-align: center;
        }
        
        .ad-banner {
            display: inline-block;
            margin: 0 auto;
        }
    </style>
</head>
<body class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center h-16">
                <div class="flex items-center">
                    <img src="assets/logo.png" alt="Logo" class="w-8 h-8 mr-3">
                    <h1 class="text-xl font-semibold text-gray-900">Learn Here Free</h1>
                </div>
                
                <div class="flex items-center space-x-4">
                    <a href="admin.php" class="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                        <i class="fas fa-cog mr-2"></i>
                        Admin
                    </a>
                    <div class="flex items-center space-x-3">
                        <div class="text-sm text-gray-600">
                            <span><?php echo htmlspecialchars($user['first_name'] . ' ' . $user['last_name']); ?></span>
                        </div>
                        <?php if ($user['profile_image_url']): ?>
                            <img src="<?php echo htmlspecialchars($user['profile_image_url']); ?>" alt="User Profile" class="w-8 h-8 rounded-full object-cover">
                        <?php endif; ?>
                    </div>
                    <a href="logout.php" class="text-gray-400 hover:text-gray-500">
                        <i class="fas fa-sign-out-alt"></i>
                    </a>
                </div>
            </div>
        </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Welcome Section -->
        <div class="mb-8">
            <h2 class="text-3xl font-bold text-gray-900 mb-2">
                Welcome back, <?php echo htmlspecialchars($user['first_name']); ?>!
            </h2>
            <p class="text-lg text-gray-600">Continue your learning journey with our comprehensive video courses.</p>
        </div>

        <!-- View Toggle -->
        <div class="mb-6 flex justify-between items-center">
            <div>
                <h3 class="text-xl font-semibold text-gray-900 mb-2">Available Batches</h3>
                <p class="text-gray-600">Choose a batch to explore subjects and video content</p>
            </div>
            <div class="flex space-x-2">
                <button onclick="setViewMode('grid-small')" class="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50" id="grid-small-btn">
                    <i class="fas fa-th"></i>
                </button>
                <button onclick="setViewMode('grid-medium')" class="px-3 py-2 text-sm bg-blue-100 border border-blue-300 rounded-md" id="grid-medium-btn">
                    <i class="fas fa-th-large"></i>
                </button>
                <button onclick="setViewMode('list')" class="px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50" id="list-btn">
                    <i class="fas fa-list"></i>
                </button>
            </div>
        </div>

        <!-- Adsterra Banner Ad (Top) -->
        <div class="ad-container">
            <div id="adsterra-banner-top" class="ad-banner">
                <!-- Adsterra Banner Ad Code will be inserted here -->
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

        <!-- Batches Grid -->
        <div id="batches-container" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <?php foreach ($batches as $batch): ?>
                <div class="batch-card bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow duration-200">
                    <div class="aspect-video bg-gradient-to-br from-blue-500 to-purple-600 rounded-t-lg relative overflow-hidden">
                        <?php if ($batch['thumbnail_url']): ?>
                            <img src="<?php echo htmlspecialchars($batch['thumbnail_url']); ?>" alt="<?php echo htmlspecialchars($batch['name']); ?>" class="w-full h-full object-cover">
                        <?php else: ?>
                            <div class="flex items-center justify-center h-full">
                                <i class="fas fa-graduation-cap text-white text-4xl"></i>
                            </div>
                        <?php endif; ?>
                        <div class="absolute inset-0 bg-black bg-opacity-20"></div>
                        <div class="absolute bottom-4 left-4 text-white">
                            <h3 class="text-lg font-semibold"><?php echo htmlspecialchars($batch['name']); ?></h3>
                        </div>
                    </div>
                    <div class="p-6">
                        <p class="text-gray-600 text-sm mb-4 line-clamp-2">
                            <?php echo htmlspecialchars($batch['description'] ?: 'Comprehensive learning materials and video content for structured education.'); ?>
                        </p>
                        <div class="flex justify-between items-center">
                            <div class="text-xs text-gray-500">
                                <i class="fas fa-calendar mr-1"></i>
                                <?php echo date('M Y', strtotime($batch['created_at'])); ?>
                            </div>
                            <a href="batch-subjects.php?batch_id=<?php echo $batch['id']; ?>" class="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors">
                                View Subjects
                                <i class="fas fa-arrow-right ml-2"></i>
                            </a>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>

        <!-- Adsterra Native Ad (Bottom) -->
        <div class="ad-container mt-12">
            <div id="adsterra-native-ad" class="ad-banner">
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

        <!-- Quick Links -->
        <div class="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
            <a href="monetization.php" class="bg-green-50 border border-green-200 rounded-lg p-6 hover:bg-green-100 transition-colors">
                <div class="text-green-600 mb-2">
                    <i class="fas fa-dollar-sign text-2xl"></i>
                </div>
                <h3 class="font-semibold text-gray-900 mb-1">Monetization</h3>
                <p class="text-sm text-gray-600">Adsterra integration & earnings</p>
            </a>
            
            <a href="adsterra-management.php" class="bg-blue-50 border border-blue-200 rounded-lg p-6 hover:bg-blue-100 transition-colors">
                <div class="text-blue-600 mb-2">
                    <i class="fas fa-ad text-2xl"></i>
                </div>
                <h3 class="font-semibold text-gray-900 mb-1">Ad Management</h3>
                <p class="text-sm text-gray-600">Configure ad placements</p>
            </a>
            
            <a href="admin.php" class="bg-purple-50 border border-purple-200 rounded-lg p-6 hover:bg-purple-100 transition-colors">
                <div class="text-purple-600 mb-2">
                    <i class="fas fa-cog text-2xl"></i>
                </div>
                <h3 class="font-semibold text-gray-900 mb-1">Admin Panel</h3>
                <p class="text-sm text-gray-600">Manage content & users</p>
            </a>
            
            <a href="multi-video-viewer.php" class="bg-orange-50 border border-orange-200 rounded-lg p-6 hover:bg-orange-100 transition-colors">
                <div class="text-orange-600 mb-2">
                    <i class="fas fa-video text-2xl"></i>
                </div>
                <h3 class="font-semibold text-gray-900 mb-1">Multi-Platform</h3>
                <p class="text-sm text-gray-600">YouTube, Vimeo, Facebook</p>
            </a>
        </div>
    </main>

    <script>
        // View mode functionality
        let currentViewMode = localStorage.getItem('home-view-mode') || 'grid-medium';
        
        function setViewMode(mode) {
            currentViewMode = mode;
            localStorage.setItem('home-view-mode', mode);
            updateViewMode();
        }
        
        function updateViewMode() {
            const container = document.getElementById('batches-container');
            const buttons = document.querySelectorAll('[id$="-btn"]');
            
            // Reset button styles
            buttons.forEach(btn => {
                btn.className = 'px-3 py-2 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50';
            });
            
            // Set active button
            document.getElementById(currentViewMode + '-btn').className = 'px-3 py-2 text-sm bg-blue-100 border border-blue-300 rounded-md';
            
            // Update grid classes
            switch (currentViewMode) {
                case 'grid-small':
                    container.className = 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4';
                    break;
                case 'grid-medium':
                    container.className = 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6';
                    break;
                case 'list':
                    container.className = 'space-y-4';
                    break;
            }
        }
        
        // Initialize view mode
        updateViewMode();
        
        // Initialize Lucide icons
        lucide.createIcons();
    </script>
</body>
</html>