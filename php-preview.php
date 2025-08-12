<?php
// Simple PHP preview for the LearnHereFree website
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Learn Here Free - PHP Preview</title>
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
        
        .logout-btn {
            padding: 0.375rem;
            background: transparent;
            border: none;
            color: #6b7280;
            cursor: pointer;
            border-radius: 0.375rem;
            text-decoration: none;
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

        .preview-banner {
            background: #fef3c7;
            border: 1px solid #d97706;
            color: #92400e;
            padding: 0.75rem 1rem;
            text-align: center;
            font-size: 0.875rem;
            font-weight: 500;
        }
    </style>
</head>
<body>
    <div class="preview-banner">
        🔍 PHP Website Preview - This is exactly how your deployed website will look
    </div>

    <header class="header">
        <div class="header-content">
            <div class="logo-section">
                <div class="logo">LF</div>
                <h1 class="site-title">Learn Here Free</h1>
            </div>
            
            <div class="user-section">
                <a href="/admin-preview.php" class="admin-btn">
                    <span>⚙️</span>
                    Admin
                </a>
                
                <div class="user-info">
                    <div class="user-name">SPGuide 4you</div>
                </div>
                
                <a href="#" class="logout-btn" title="Logout">
                    <span>🚪</span>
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
                    <button class="view-btn" title="List View">☰</button>
                    <button class="view-btn active" title="Grid View">⊞</button>
                    <button class="view-btn" title="Large Grid">⊡</button>
                </div>
            </div>
        </div>

        <div class="section-title">Video Learning Batches</div>

        <div class="batch-grid">
            <a href="#" class="batch-card">
                <div class="batch-image">📚</div>
                <div class="batch-content">
                    <h3 class="batch-title">Medical Lectures</h3>
                    <p class="batch-description">Created 8/7/2025</p>
                    <div class="batch-meta">
                        <span>Created 8/7/2025</span>
                        <span class="view-btn-card">View →</span>
                    </div>
                </div>
            </a>

            <a href="#" class="batch-card">
                <div class="batch-image">📚</div>
                <div class="batch-content">
                    <h3 class="batch-title">Facebook</h3>
                    <p class="batch-description">Created 8/3/2025</p>
                    <div class="batch-meta">
                        <span>Created 8/3/2025</span>
                        <span class="view-btn-card">View →</span>
                    </div>
                </div>
            </a>

            <a href="#" class="batch-card">
                <div class="batch-image">📚</div>
                <div class="batch-content">
                    <h3 class="batch-title">Complete Web Development Course</h3>
                    <p class="batch-description">Learn HTML, CSS, JavaScript, React and Node.js from scratch</p>
                    <div class="batch-meta">
                        <span>Created 8/12/2025</span>
                        <span class="view-btn-card">View →</span>
                    </div>
                </div>
            </a>

            <a href="#" class="batch-card">
                <div class="batch-image">📚</div>
                <div class="batch-content">
                    <h3 class="batch-title">Data Science & Analytics</h3>
                    <p class="batch-description">Created 8/5/2025</p>
                    <div class="batch-meta">
                        <span>Created 8/5/2025</span>
                        <span class="view-btn-card">View →</span>
                    </div>
                </div>
            </a>
        </div>
    </main>

    <div style="background: white; border-top: 1px solid #e5e7eb; margin-top: 2rem;">
        <div style="max-width: 1280px; margin: 0 auto; padding: 1rem;">
            <!-- Ad space for monetization -->
        </div>
    </div>
</body>
</html>