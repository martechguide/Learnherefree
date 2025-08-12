<?php
session_start();
require_once 'config/database.php';
require_once 'includes/auth.php';
require_once 'includes/functions.php';

requireAdmin();

$user = getCurrentUser();
$activeTab = $_GET['tab'] ?? 'overview';

// Handle form submissions
if ($_POST && isset($_POST['action'])) {
    $action = $_POST['action'];
    
    switch ($action) {
        case 'add_batch':
            $stmt = $db->prepare("INSERT INTO batches (name, description, thumbnail_url) VALUES (?, ?, ?)");
            $stmt->execute([$_POST['name'], $_POST['description'], $_POST['thumbnail_url']]);
            $success = "Batch added successfully!";
            break;
            
        case 'add_subject':
            $stmt = $db->prepare("INSERT INTO subjects (batch_id, name, description, icon, color) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([$_POST['batch_id'], $_POST['name'], $_POST['description'], $_POST['icon'], $_POST['color']]);
            $success = "Subject added successfully!";
            break;
            
        case 'add_video':
            $youtubeId = extractYouTubeId($_POST['video_url']);
            if ($youtubeId) {
                $stmt = $db->prepare("INSERT INTO videos (subject_id, batch_id, title, description, youtube_video_id, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)");
                $stmt->execute([$_POST['subject_id'], $_POST['batch_id'], $_POST['title'], $_POST['description'], $youtubeId, $_POST['duration'] ?? null]);
                $success = "YouTube video added successfully!";
            } else {
                $error = "Invalid YouTube URL";
            }
            break;
            
        case 'add_multi_video':
            $platform = $_POST['platform'];
            $videoId = extractVideoId($_POST['video_url'], $platform);
            if ($videoId) {
                $stmt = $db->prepare("INSERT INTO multi_platform_videos (subject_id, batch_id, title, description, platform, video_url, video_id) VALUES (?, ?, ?, ?, ?, ?, ?)");
                $stmt->execute([$_POST['subject_id'], $_POST['batch_id'], $_POST['title'], $_POST['description'], $platform, $_POST['video_url'], $videoId]);
                $success = "Multi-platform video added successfully!";
            } else {
                $error = "Invalid video URL for platform: $platform";
            }
            break;
            
        case 'add_whitelisted_email':
            $stmt = $db->prepare("INSERT INTO whitelisted_emails (email) VALUES (?)");
            try {
                $stmt->execute([$_POST['email']]);
                $success = "Email whitelisted successfully!";
            } catch (PDOException $e) {
                $error = "Email already exists or invalid";
            }
            break;
            
        case 'update_adsterra_config':
            $stmt = $db->prepare("UPDATE adsterra_config SET zone_id = ?, is_active = ? WHERE zone_type = ?");
            $stmt->execute([$_POST['zone_id'], isset($_POST['is_active']) ? 1 : 0, $_POST['zone_type']]);
            $success = "Adsterra configuration updated!";
            break;
    }
}

// Get data for display
$batches = getBatches($db);
$whitelistedEmails = $db->query("SELECT * FROM whitelisted_emails ORDER BY created_at DESC")->fetchAll();
$adsterraConfig = getAdsterraConfig($db);
$stats = [
    'total_batches' => $db->query("SELECT COUNT(*) FROM batches")->fetchColumn(),
    'total_subjects' => $db->query("SELECT COUNT(*) FROM subjects")->fetchColumn(),
    'total_videos' => $db->query("SELECT COUNT(*) FROM videos")->fetchColumn(),
    'total_users' => $db->query("SELECT COUNT(*) FROM users")->fetchColumn(),
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Panel - Learn Here Free</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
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
                    <h1 class="text-xl font-semibold text-gray-900">Admin Panel</h1>
                </div>
                
                <div class="flex items-center space-x-4">
                    <span class="text-sm text-gray-600">Welcome, <?php echo h($user['first_name']); ?></span>
                    <a href="logout.php" class="text-gray-400 hover:text-gray-500">
                        <i class="fas fa-sign-out-alt"></i>
                    </a>
                </div>
            </div>
        </div>
    </header>

    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Success/Error Messages -->
        <?php if (isset($success)): ?>
            <div class="mb-6 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">
                <i class="fas fa-check-circle mr-2"></i>
                <?php echo h($success); ?>
            </div>
        <?php endif; ?>
        
        <?php if (isset($error)): ?>
            <div class="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
                <i class="fas fa-exclamation-circle mr-2"></i>
                <?php echo h($error); ?>
            </div>
        <?php endif; ?>

        <!-- Navigation Tabs -->
        <div class="mb-8">
            <nav class="flex space-x-8">
                <a href="?tab=overview" class="<?php echo $activeTab === 'overview' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'; ?> pb-2 text-sm font-medium">
                    <i class="fas fa-chart-line mr-1"></i>
                    Overview
                </a>
                <a href="?tab=batches" class="<?php echo $activeTab === 'batches' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'; ?> pb-2 text-sm font-medium">
                    <i class="fas fa-graduation-cap mr-1"></i>
                    Batches
                </a>
                <a href="?tab=subjects" class="<?php echo $activeTab === 'subjects' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'; ?> pb-2 text-sm font-medium">
                    <i class="fas fa-book mr-1"></i>
                    Subjects
                </a>
                <a href="?tab=videos" class="<?php echo $activeTab === 'videos' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'; ?> pb-2 text-sm font-medium">
                    <i class="fas fa-video mr-1"></i>
                    Videos
                </a>
                <a href="?tab=users" class="<?php echo $activeTab === 'users' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'; ?> pb-2 text-sm font-medium">
                    <i class="fas fa-users mr-1"></i>
                    Users
                </a>
                <a href="?tab=adsterra" class="<?php echo $activeTab === 'adsterra' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'; ?> pb-2 text-sm font-medium">
                    <i class="fas fa-ad mr-1"></i>
                    Adsterra
                </a>
            </nav>
        </div>

        <!-- Content based on active tab -->
        <?php if ($activeTab === 'overview'): ?>
            <!-- Stats Cards -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div class="bg-white p-6 rounded-lg shadow-sm border">
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                            <i class="fas fa-graduation-cap text-blue-600"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-600">Batches</p>
                            <p class="text-2xl font-bold text-gray-900"><?php echo $stats['total_batches']; ?></p>
                        </div>
                    </div>
                </div>
                <div class="bg-white p-6 rounded-lg shadow-sm border">
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                            <i class="fas fa-book text-green-600"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-600">Subjects</p>
                            <p class="text-2xl font-bold text-gray-900"><?php echo $stats['total_subjects']; ?></p>
                        </div>
                    </div>
                </div>
                <div class="bg-white p-6 rounded-lg shadow-sm border">
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                            <i class="fas fa-video text-purple-600"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-600">Videos</p>
                            <p class="text-2xl font-bold text-gray-900"><?php echo $stats['total_videos']; ?></p>
                        </div>
                    </div>
                </div>
                <div class="bg-white p-6 rounded-lg shadow-sm border">
                    <div class="flex items-center">
                        <div class="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center mr-3">
                            <i class="fas fa-users text-yellow-600"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-gray-600">Users</p>
                            <p class="text-2xl font-bold text-gray-900"><?php echo $stats['total_users']; ?></p>
                        </div>
                    </div>
                </div>
            </div>

        <?php elseif ($activeTab === 'batches'): ?>
            <!-- Add Batch Form -->
            <div class="bg-white rounded-lg shadow-sm border p-6 mb-8">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Add New Batch</h3>
                <form method="POST" class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input type="hidden" name="action" value="add_batch">
                    <input type="text" name="name" placeholder="Batch Name" required class="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                    <input type="text" name="description" placeholder="Description" class="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                    <input type="url" name="thumbnail_url" placeholder="Thumbnail URL (optional)" class="px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                    <button type="submit" class="md:col-span-3 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        <i class="fas fa-plus mr-2"></i>
                        Add Batch
                    </button>
                </form>
            </div>
            
            <!-- Batches List -->
            <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div class="px-6 py-4 border-b border-gray-200">
                    <h3 class="text-lg font-semibold text-gray-900">All Batches</h3>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            <?php foreach ($batches as $batch): ?>
                                <tr>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <div class="text-sm font-medium text-gray-900"><?php echo h($batch['name']); ?></div>
                                    </td>
                                    <td class="px-6 py-4">
                                        <div class="text-sm text-gray-500"><?php echo h(substr($batch['description'] ?? '', 0, 100)); ?>...</div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <?php echo date('M j, Y', strtotime($batch['created_at'])); ?>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm">
                                        <a href="batch-subjects.php?batch_id=<?php echo $batch['id']; ?>" class="text-blue-600 hover:text-blue-800 mr-3">
                                            <i class="fas fa-eye mr-1"></i>View
                                        </a>
                                        <a href="?tab=subjects&batch_id=<?php echo $batch['id']; ?>" class="text-green-600 hover:text-green-800">
                                            <i class="fas fa-book mr-1"></i>Subjects
                                        </a>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>

        <?php elseif ($activeTab === 'adsterra'): ?>
            <!-- Adsterra Configuration -->
            <div class="bg-white rounded-lg shadow-sm border p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                    <i class="fas fa-ad text-green-600 mr-2"></i>
                    Adsterra Ad Configuration
                </h3>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <!-- Banner Ads -->
                    <div class="border border-gray-200 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-900 mb-3 flex items-center">
                            <i class="fas fa-rectangle-ad text-blue-600 mr-2"></i>
                            Banner Ads
                        </h4>
                        <form method="POST" class="space-y-3">
                            <input type="hidden" name="action" value="update_adsterra_config">
                            <input type="hidden" name="zone_type" value="banner">
                            <input type="text" name="zone_id" placeholder="Banner Zone ID" class="w-full px-3 py-2 border border-gray-300 rounded-md" value="<?php echo h(getAdsterraConfig($db, 'banner')[0]['zone_id'] ?? ''); ?>">
                            <label class="flex items-center">
                                <input type="checkbox" name="is_active" value="1" class="mr-2" <?php echo (getAdsterraConfig($db, 'banner')[0]['is_active'] ?? 0) ? 'checked' : ''; ?>>
                                <span class="text-sm text-gray-700">Active</span>
                            </label>
                            <button type="submit" class="w-full px-3 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm">
                                Update Banner Config
                            </button>
                        </form>
                    </div>

                    <!-- Native Ads -->
                    <div class="border border-gray-200 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-900 mb-3 flex items-center">
                            <i class="fas fa-newspaper text-green-600 mr-2"></i>
                            Native Ads
                        </h4>
                        <form method="POST" class="space-y-3">
                            <input type="hidden" name="action" value="update_adsterra_config">
                            <input type="hidden" name="zone_type" value="native">
                            <input type="text" name="zone_id" placeholder="Native Zone ID" class="w-full px-3 py-2 border border-gray-300 rounded-md" value="<?php echo h(getAdsterraConfig($db, 'native')[0]['zone_id'] ?? ''); ?>">
                            <label class="flex items-center">
                                <input type="checkbox" name="is_active" value="1" class="mr-2" <?php echo (getAdsterraConfig($db, 'native')[0]['is_active'] ?? 0) ? 'checked' : ''; ?>>
                                <span class="text-sm text-gray-700">Active</span>
                            </label>
                            <button type="submit" class="w-full px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-sm">
                                Update Native Config
                            </button>
                        </form>
                    </div>

                    <!-- Video Ads -->
                    <div class="border border-gray-200 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-900 mb-3 flex items-center">
                            <i class="fas fa-play text-red-600 mr-2"></i>
                            Video Ads
                        </h4>
                        <form method="POST" class="space-y-3">
                            <input type="hidden" name="action" value="update_adsterra_config">
                            <input type="hidden" name="zone_type" value="video">
                            <input type="text" name="zone_id" placeholder="Video Zone ID" class="w-full px-3 py-2 border border-gray-300 rounded-md" value="<?php echo h(getAdsterraConfig($db, 'video')[0]['zone_id'] ?? ''); ?>">
                            <label class="flex items-center">
                                <input type="checkbox" name="is_active" value="1" class="mr-2" <?php echo (getAdsterraConfig($db, 'video')[0]['is_active'] ?? 0) ? 'checked' : ''; ?>>
                                <span class="text-sm text-gray-700">Active</span>
                            </label>
                            <button type="submit" class="w-full px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 text-sm">
                                Update Video Config
                            </button>
                        </form>
                    </div>

                    <!-- Social Bar -->
                    <div class="border border-gray-200 rounded-lg p-4">
                        <h4 class="font-semibold text-gray-900 mb-3 flex items-center">
                            <i class="fas fa-share text-purple-600 mr-2"></i>
                            Social Bar
                        </h4>
                        <form method="POST" class="space-y-3">
                            <input type="hidden" name="action" value="update_adsterra_config">
                            <input type="hidden" name="zone_type" value="social_bar">
                            <input type="text" name="zone_id" placeholder="Social Bar Zone ID" class="w-full px-3 py-2 border border-gray-300 rounded-md" value="<?php echo h(getAdsterraConfig($db, 'social_bar')[0]['zone_id'] ?? ''); ?>">
                            <label class="flex items-center">
                                <input type="checkbox" name="is_active" value="1" class="mr-2" <?php echo (getAdsterraConfig($db, 'social_bar')[0]['is_active'] ?? 0) ? 'checked' : ''; ?>>
                                <span class="text-sm text-gray-700">Active</span>
                            </label>
                            <button type="submit" class="w-full px-3 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 text-sm">
                                Update Social Bar Config
                            </button>
                        </form>
                    </div>
                </div>

                <!-- Instructions -->
                <div class="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h4 class="font-semibold text-blue-900 mb-2">
                        <i class="fas fa-info-circle mr-2"></i>
                        Setup Instructions
                    </h4>
                    <ol class="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                        <li>Create an account at <a href="https://publishers.adsterra.com" target="_blank" class="underline">Adsterra Publishers</a></li>
                        <li>Create ad zones for each ad type (Banner, Native, Video, Social Bar)</li>
                        <li>Copy the Zone IDs from your Adsterra dashboard</li>
                        <li>Paste them in the forms above and activate the ads</li>
                        <li>Your ads will start showing on the website immediately</li>
                    </ol>
                </div>
            </div>

        <?php elseif ($activeTab === 'users'): ?>
            <!-- Add Whitelisted Email Form -->
            <div class="bg-white rounded-lg shadow-sm border p-6 mb-8">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">Add Whitelisted Email</h3>
                <form method="POST" class="flex space-x-4">
                    <input type="hidden" name="action" value="add_whitelisted_email">
                    <input type="email" name="email" placeholder="user@example.com" required class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                    <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                        <i class="fas fa-plus mr-2"></i>
                        Add Email
                    </button>
                </form>
            </div>
            
            <!-- Whitelisted Emails List -->
            <div class="bg-white rounded-lg shadow-sm border overflow-hidden">
                <div class="px-6 py-4 border-b border-gray-200">
                    <h3 class="text-lg font-semibold text-gray-900">Whitelisted Emails</h3>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead class="bg-gray-50">
                            <tr>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Added</th>
                                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                            </tr>
                        </thead>
                        <tbody class="bg-white divide-y divide-gray-200">
                            <?php foreach ($whitelistedEmails as $email): ?>
                                <tr>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <div class="text-sm font-medium text-gray-900"><?php echo h($email['email']); ?></div>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <?php echo timeAgo($email['created_at']); ?>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap">
                                        <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            <i class="fas fa-check mr-1"></i>
                                            Active
                                        </span>
                                    </td>
                                </tr>
                            <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </div>
        <?php endif; ?>
    </div>
</body>
</html>