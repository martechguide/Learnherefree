<?php
require_once '../includes/auth.php';
require_once '../includes/functions.php';

// Check admin access
checkAdminAccess();

$currentUser = getCurrentUser();

// Get statistics
try {
    $stats = [
        'total_users' => 0,
        'active_users' => 0,
        'total_batches' => 0,
        'total_videos' => 0
    ];
    
    $stmt = $db->prepare("SELECT COUNT(*) as count FROM users");
    $stmt->execute();
    $stats['total_users'] = $stmt->fetch()['count'];
    
    $stmt = $db->prepare("SELECT COUNT(*) as count FROM users WHERE status = 'active'");
    $stmt->execute();
    $stats['active_users'] = $stmt->fetch()['count'];
    
    $stmt = $db->prepare("SELECT COUNT(*) as count FROM batches WHERE is_active = 1");
    $stmt->execute();
    $stats['total_batches'] = $stmt->fetch()['count'];
    
    $stmt = $db->prepare("SELECT COUNT(*) as count FROM videos WHERE is_active = 1");
    $stmt->execute();
    $stats['total_videos'] = $stmt->fetch()['count'];
    
} catch (Exception $e) {
    $stats = [
        'total_users' => '?',
        'active_users' => '?',
        'total_batches' => '?',
        'total_videos' => '?'
    ];
}

// Get recent users
try {
    $stmt = $db->prepare("SELECT * FROM users ORDER BY created_at DESC LIMIT 5");
    $stmt->execute();
    $recent_users = $stmt->fetchAll();
} catch (Exception $e) {
    $recent_users = [];
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
            background-color: #f9fafb;
            min-height: 100vh;
        }
        
        .header {
            background: #4338ca;
            color: white;
            padding: 0.75rem 1.5rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .header-title {
            font-size: 1.125rem;
            font-weight: 600;
        }
        
        .admin-badge {
            background: rgba(255, 255, 255, 0.2);
            padding: 0.25rem 0.75rem;
            border-radius: 1rem;
            font-size: 0.875rem;
        }
        
        .nav-tabs {
            background: white;
            border-bottom: 1px solid #e5e7eb;
            padding: 0 1.5rem;
            display: flex;
            gap: 2rem;
        }
        
        .nav-tab {
            padding: 1rem 0;
            text-decoration: none;
            color: #6b7280;
            font-weight: 500;
            border-bottom: 2px solid transparent;
            transition: all 0.2s;
        }
        
        .nav-tab:hover {
            color: #374151;
            text-decoration: none;
        }
        
        .nav-tab.active {
            color: #7c3aed;
            border-bottom-color: #7c3aed;
        }
        
        .main-content {
            padding: 2rem 1.5rem;
        }
        
        .section-header {
            margin-bottom: 1.5rem;
        }
        
        .section-title {
            font-size: 1.5rem;
            font-weight: 600;
            color: #111827;
            margin-bottom: 0.5rem;
        }
        
        .section-subtitle {
            color: #6b7280;
        }
        
        .no-users {
            text-align: center;
            background: white;
            border-radius: 0.5rem;
            padding: 4rem;
            box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }
        
        .no-users-icon {
            font-size: 4rem;
            color: #d1d5db;
            margin-bottom: 1rem;
        }
        
        .no-users-title {
            font-size: 1.25rem;
            font-weight: 600;
            color: #111827;
            margin-bottom: 0.5rem;
        }
        
        .no-users-text {
            color: #6b7280;
        }
    </style>
</head>
<body>
    <header class="header">
        <h1 class="header-title">🛡️ Admin Dashboard</h1>
        <div>
            <span class="admin-badge">Admin</span>
            <span style="margin-left: 1rem;"><?= htmlspecialchars($currentUser['email']) ?></span>
        </div>
    </header>

    <nav class="nav-tabs">
        <a href="#" class="nav-tab">📊 Content Management</a>
        <a href="#" class="nav-tab">🎬 Multi Platform Videos</a>
        <a href="#" class="nav-tab">💰 Video Monetization</a>
        <a href="#" class="nav-tab">📱 Adsterra Management</a>
        <a href="#" class="nav-tab">📈 Standalone Adsterra</a>
        <a href="users.php" class="nav-tab active">👥 User Management</a>
    </nav>



    <main class="main-content">
        <div class="section-header">
            <h2 class="section-title">User Management</h2>
            <p class="section-subtitle">Manage user accounts, permissions, and access control</p>
        </div>

        <div class="no-users">
            <div class="no-users-icon">👥</div>
            <h3 class="no-users-title">No Users Found</h3>
            <p class="no-users-text">No registered users found in the system.</p>
        </div>
    </main>
</body>
</html>