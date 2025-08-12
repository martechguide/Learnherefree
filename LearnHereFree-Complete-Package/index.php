<?php
require_once 'includes/auth.php';
require_once 'includes/functions.php';

// Require authentication to access homepage
requireAuth();

$currentUser = getCurrentUser();
$batches = getBatches();
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Learn Here Free</title>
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
            background: white;
            box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
            border-bottom: 1px solid #e5e7eb;
        }
        
        .header-content {
            max-width: 1280px;
            margin: 0 auto;
            padding: 0 1rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            height: 4rem;
        }
        
        .logo-section {
            display: flex;
            align-items: center;
        }
        
        .logo {
            width: 2rem;
            height: 2rem;
            margin-right: 0.75rem;
            background: #4f46e5;
            border-radius: 0.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 1rem;
        }
        
        .site-title {
            font-size: 1.25rem;
            font-weight: 600;
            color: #111827;
        }
        
        .user-section {
            display: flex;
            align-items: center;
            gap: 1rem;
        }
        
        .admin-btn {
            padding: 0.375rem 0.75rem;
            background: white;
            border: 1px solid #d1d5db;
            border-radius: 0.375rem;
            font-size: 0.875rem;
            font-weight: 500;
            color: #374151;
            text-decoration: none;
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .admin-btn:hover {
            background: #f9fafb;
            color: #374151;
            text-decoration: none;
        }
        
        .user-info {
            display: flex;
            align-items: center;
            gap: 0.75rem;
        }
        
        .user-name {
            font-size: 0.875rem;
            color: #6b7280;
        }
        
        .user-avatar {
            width: 2rem;
            height: 2rem;
            border-radius: 50%;
            object-fit: cover;
        }
        
        .logout-btn {
            padding: 0.375rem;
            background: transparent;
            border: none;
            color: #6b7280;
            cursor: pointer;
            border-radius: 0.375rem;
        }
        
        .logout-btn:hover {
            background: #f3f4f6;
        }
        
        .main-content {
            max-width: 1280px;
            margin: 0 auto;
            padding: 2rem 1rem;
        }
        
        .welcome-section {
            margin-bottom: 2rem;
        }
        
        .welcome-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 1rem;
        }
        
        .welcome-title {
            font-size: 1.875rem;
            font-weight: bold;
            color: #111827;
            margin-bottom: 0.5rem;
        }
        
        .welcome-subtitle {
            color: #6b7280;
        }
        
        .view-toggle {
            display: flex;
            gap: 0.5rem;
        }
        
        .view-btn {
            padding: 0.375rem;
            background: white;
            border: 1px solid #d1d5db;
            border-radius: 0.375rem;
            cursor: pointer;
        }
        
        .view-btn.active {
            background: #4f46e5;
            border-color: #4f46e5;
            color: white;
        }
        
        .section-title {
            font-size: 1.125rem;
            font-weight: 600;
            color: #111827;
            margin-bottom: 1rem;
        }
        
        .batch-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 1.5rem;
        }
        
        .batch-card {
            background: white;
            border-radius: 0.5rem;
            box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
            overflow: hidden;
            transition: transform 0.2s, box-shadow 0.2s;
            text-decoration: none;
            color: inherit;
        }
        
        .batch-card:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            text-decoration: none;
            color: inherit;
        }
        
        .batch-image {
            width: 100%;
            height: 12rem;
            object-fit: cover;
            background: #f3f4f6;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #9ca3af;
            font-size: 3rem;
        }
        
        .batch-content {
            padding: 1.5rem;
        }
        
        .batch-title {
            font-size: 1.25rem;
            font-weight: 600;
            color: #111827;
            margin-bottom: 0.5rem;
        }
        
        .batch-description {
            color: #6b7280;
            margin-bottom: 1rem;
            flex-grow: 1;
        }
        
        .batch-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.875rem;
            color: #9ca3af;
        }
        
        .view-btn-card {
            background: #4f46e5;
            color: white;
            padding: 0.5rem 1rem;
            border-radius: 0.375rem;
            font-size: 0.875rem;
            text-decoration: none;
            display: inline-flex;
            align-items: center;
            gap: 0.5rem;
        }
        
        .view-btn-card:hover {
            background: #4338ca;
            color: white;
            text-decoration: none;
        }
        
        .no-content {
            text-align: center;
            padding: 3rem;
            background: white;
            border-radius: 0.5rem;
            box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }
        
        .no-content-icon {
            font-size: 4rem;
            color: #d1d5db;
            margin-bottom: 1rem;
        }
        
        .no-content-title {
            font-size: 1.125rem;
            font-weight: 500;
            color: #111827;
            margin-bottom: 0.5rem;
        }
        
        .no-content-text {
            color: #6b7280;
        }
        
        .bottom-ad {
            background: white;
            border-top: 1px solid #e5e7eb;
            margin-top: 2rem;
        }
        
        .bottom-ad-content {
            max-width: 1280px;
            margin: 0 auto;
            padding: 1rem;
        }
        
        @media (max-width: 768px) {
            .header-content {
                padding: 0 0.5rem;
            }
            
            .main-content {
                padding: 1rem 0.5rem;
            }
            
            .welcome-header {
                flex-direction: column;
                gap: 1rem;
            }
            
            .batch-grid {
                grid-template-columns: 1fr;
            }
            
            .user-section {
                gap: 0.5rem;
            }
            
            .user-name {
                display: none;
            }
        }
        
        .icon {
            width: 1rem;
            height: 1rem;
            display: inline-block;
        }
    </style>
</head>
<body>
    <header class="header">
        <div class="header-content">
            <div class="logo-section">
                <div class="logo">LF</div>
                <h1 class="site-title">Learn Here Free</h1>
            </div>
            
            <div class="user-section">
                <?php if ($currentUser && $currentUser['role'] === 'admin'): ?>
                <a href="admin/dashboard.php" class="admin-btn">
                    <span class="icon">⚙️</span>
                    Admin
                </a>
                <?php endif; ?>
                
                <div class="user-info">
                    <div class="user-name">
                        <?= htmlspecialchars($currentUser['first_name'] ?? '') ?> <?= htmlspecialchars($currentUser['last_name'] ?? '') ?>
                    </div>
                    <?php if (!empty($currentUser['profile_image_url'])): ?>
                    <img src="<?= htmlspecialchars($currentUser['profile_image_url']) ?>" alt="User Profile" class="user-avatar">
                    <?php endif; ?>
                </div>
                
                <a href="login.php?logout=1" class="logout-btn" title="Logout">
                    <span class="icon">🚪</span>
                </a>
            </div>
        </div>
    </header>

    <main class="main-content">
        <div class="welcome-section">
            <div class="welcome-header">
                <div>
                    <h2 class="welcome-title">Welcome back!</h2>
                    <p class="welcome-subtitle">Choose your learning path</p>
                </div>
                <div class="view-toggle">
                    <button class="view-btn" onclick="toggleView('list')" title="List View">☰</button>
                    <button class="view-btn active" onclick="toggleView('grid')" title="Grid View">⊞</button>
                    <button class="view-btn" onclick="toggleView('large')" title="Large Grid">⊡</button>
                </div>
            </div>
        </div>

        <div class="section-title">Video Learning Batches</div>

        <?php if (!empty($batches)): ?>
        <div class="batch-grid" id="batchGrid">
            <?php foreach ($batches as $batch): ?>
            <a href="batch.php?id=<?= urlencode($batch['id']) ?>" class="batch-card">
                <?php if (!empty($batch['thumbnail_url'])): ?>
                <img src="<?= htmlspecialchars($batch['thumbnail_url']) ?>" alt="<?= htmlspecialchars($batch['name']) ?>" class="batch-image">
                <?php else: ?>
                <div class="batch-image">📚</div>
                <?php endif; ?>
                
                <div class="batch-content">
                    <h3 class="batch-title"><?= htmlspecialchars($batch['name']) ?></h3>
                    <p class="batch-description">
                        <?= htmlspecialchars($batch['description'] ?? 'Complete preparation course') ?>
                    </p>
                    <div class="batch-meta">
                        <span>Created <?= date('n/j/Y', strtotime($batch['created_at'])) ?></span>
                        <span class="view-btn-card">
                            View →
                        </span>
                    </div>
                </div>
            </a>
            <?php endforeach; ?>
        </div>
        <?php else: ?>
        <div class="no-content">
            <div class="no-content-icon">📚</div>
            <h3 class="no-content-title">No batches available</h3>
            <p class="no-content-text">Contact your administrator to get access to learning content.</p>
        </div>
        <?php endif; ?>
    </main>

    <div class="bottom-ad">
        <div class="bottom-ad-content">
            <!-- Ad space for monetization -->
        </div>
    </div>

    <script>
        function toggleView(viewType) {
            const grid = document.getElementById('batchGrid');
            const buttons = document.querySelectorAll('.view-btn');
            
            // Remove active class from all buttons
            buttons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            event.target.classList.add('active');
            
            // Update grid layout
            if (viewType === 'list') {
                grid.style.gridTemplateColumns = '1fr';
            } else if (viewType === 'grid') {
                grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
            } else if (viewType === 'large') {
                grid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(400px, 1fr))';
            }
        }
    </script>
</body>
</html>