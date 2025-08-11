<?php
session_start();
require_once 'config/database.php';
require_once 'includes/auth.php';
require_once 'includes/functions.php';

requireAuth();

$batchId = $_GET['batch_id'] ?? null;
if (!$batchId) {
    header('Location: index.php');
    exit;
}

$batch = getBatch($db, $batchId);
if (!$batch) {
    header('Location: index.php?error=batch_not_found');
    exit;
}

$subjects = getSubjectsByBatch($db, $batchId);
$user = getCurrentUser();
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo h($batch['name']); ?> - Subjects</title>
    <meta name="description" content="Explore subjects in <?php echo h($batch['name']); ?> batch. Access organized video content by subject.">
    
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
    
    <style>
        .subject-card {
            transition: transform 0.2s, box-shadow 0.2s;
        }
        
        .subject-card:hover {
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
                    <a href="index.php" class="text-gray-400 hover:text-gray-600 mr-4">
                        <i class="fas fa-arrow-left"></i>
                    </a>
                    <img src="assets/logo.png" alt="Logo" class="w-8 h-8 mr-3">
                    <div>
                        <h1 class="text-xl font-semibold text-gray-900"><?php echo h($batch['name']); ?></h1>
                        <p class="text-sm text-gray-500">Subjects</p>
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
        <!-- Batch Info -->
        <div class="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 mb-8 text-white">
            <h2 class="text-2xl font-bold mb-2"><?php echo h($batch['name']); ?></h2>
            <p class="opacity-90"><?php echo h($batch['description'] ?: 'Explore subjects and comprehensive video content in this batch.'); ?></p>
            <div class="mt-4 flex items-center text-sm opacity-75">
                <i class="fas fa-calendar mr-2"></i>
                Created <?php echo timeAgo($batch['created_at']); ?>
                <span class="ml-4">
                    <i class="fas fa-book mr-2"></i>
                    <?php echo count($subjects); ?> Subjects Available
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

        <!-- Subjects Grid -->
        <?php if (empty($subjects)): ?>
            <div class="text-center py-12">
                <div class="text-gray-400 mb-4">
                    <i class="fas fa-book text-4xl"></i>
                </div>
                <h3 class="text-lg font-medium text-gray-900 mb-2">No Subjects Available</h3>
                <p class="text-gray-500">Subjects will appear here once they are added to this batch.</p>
                <?php if (isAdmin()): ?>
                    <a href="admin.php?tab=subjects&batch_id=<?php echo $batchId; ?>" class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 mt-4">
                        <i class="fas fa-plus mr-2"></i>
                        Add Subjects
                    </a>
                <?php endif; ?>
            </div>
        <?php else: ?>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <?php foreach ($subjects as $subject): ?>
                    <div class="subject-card bg-white rounded-lg shadow-sm border overflow-hidden">
                        <div class="p-6">
                            <div class="flex items-center mb-4">
                                <div class="flex-shrink-0">
                                    <div class="w-12 h-12 bg-<?php echo h($subject['color']); ?>-100 rounded-lg flex items-center justify-center">
                                        <i class="<?php echo h($subject['icon']); ?> text-<?php echo h($subject['color']); ?>-600 text-xl"></i>
                                    </div>
                                </div>
                                <div class="ml-4">
                                    <h3 class="text-lg font-semibold text-gray-900"><?php echo h($subject['name']); ?></h3>
                                </div>
                            </div>
                            
                            <p class="text-gray-600 text-sm mb-6 line-clamp-3">
                                <?php echo h($subject['description'] ?: 'Comprehensive video content and learning materials for ' . $subject['name'] . '.'); ?>
                            </p>
                            
                            <div class="flex justify-between items-center">
                                <div class="text-xs text-gray-500">
                                    <i class="fas fa-play mr-1"></i>
                                    Videos Available
                                </div>
                                <a href="subject-videos.php?subject_id=<?php echo $subject['id']; ?>" class="inline-flex items-center px-4 py-2 bg-<?php echo h($subject['color']); ?>-600 text-white text-sm font-medium rounded-md hover:bg-<?php echo h($subject['color']); ?>-700 transition-colors">
                                    View Videos
                                    <i class="fas fa-arrow-right ml-2"></i>
                                </a>
                            </div>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        <?php endif; ?>

        <!-- Navigation -->
        <div class="mt-12 flex justify-center">
            <nav class="flex space-x-4">
                <a href="index.php" class="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50">
                    <i class="fas fa-home mr-2"></i>
                    Back to Home
                </a>
                <a href="multi-video-viewer.php?batch_id=<?php echo $batchId; ?>" class="inline-flex items-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700">
                    <i class="fas fa-video mr-2"></i>
                    Multi-Platform Videos
                </a>
            </nav>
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
</body>
</html>