<?php
require_once 'includes/auth.php';
require_once 'includes/functions.php';

// Require authentication to access homepage
requireAuth();

$currentUser = getCurrentUser();
$batches = getBatches();
?>

<!DOCTYPE html>
<html lang="hi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Learn Here Free - Educational Video Platform</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        .hero-section {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 80px 0;
        }
        
        .batch-card {
            border: none;
            border-radius: 15px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            overflow: hidden;
        }
        
        .batch-card:hover {
            transform: translateY(-10px);
            box-shadow: 0 15px 30px rgba(0,0,0,0.2);
        }
        
        .batch-card .card-img-top {
            height: 200px;
            object-fit: cover;
        }
        
        .user-info {
            background: #f8f9fa;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 30px;
        }
        
        .navbar-brand {
            font-weight: bold;
            font-size: 1.5rem;
        }
        
        .btn-outline-light {
            border-color: rgba(255,255,255,0.3);
        }
        
        .feature-icon {
            font-size: 3rem;
            color: #667eea;
            margin-bottom: 20px;
        }
    </style>
</head>
<body>
    <!-- Navigation -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-primary">
        <div class="container">
            <a class="navbar-brand" href="index.php">
                <i class="fas fa-graduation-cap"></i> Learn Here Free
            </a>
            
            <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
                <span class="navbar-toggler-icon"></span>
            </button>
            
            <div class="collapse navbar-collapse" id="navbarNav">
                <ul class="navbar-nav me-auto">
                    <li class="nav-item">
                        <a class="nav-link active" href="index.php">Home</a>
                    </li>
                    <li class="nav-item">
                        <a class="nav-link" href="batches.php">All Batches</a>
                    </li>
                    <?php if ($currentUser && $currentUser['role'] === 'admin'): ?>
                    <li class="nav-item dropdown">
                        <a class="nav-link dropdown-toggle" href="#" id="adminDropdown" role="button" data-bs-toggle="dropdown">
                            Admin Panel
                        </a>
                        <ul class="dropdown-menu">
                            <li><a class="dropdown-item" href="admin/dashboard.php">Dashboard</a></li>
                            <li><a class="dropdown-item" href="admin/users.php">User Management</a></li>
                            <li><a class="dropdown-item" href="admin/batches.php">Manage Batches</a></li>
                        </ul>
                    </li>
                    <?php endif; ?>
                </ul>
                
                <ul class="navbar-nav">
                    <li class="nav-item dropdown">
                        <a class="nav-link dropdown-toggle" href="#" id="userDropdown" role="button" data-bs-toggle="dropdown">
                            <i class="fas fa-user-circle"></i> 
                            <?= htmlspecialchars($currentUser['first_name'] ?? 'User') ?>
                        </a>
                        <ul class="dropdown-menu">
                            <li><a class="dropdown-item" href="profile.php">Profile</a></li>
                            <li><hr class="dropdown-divider"></li>
                            <li><a class="dropdown-item" href="login.php?logout=1">Logout</a></li>
                        </ul>
                    </li>
                </ul>
            </div>
        </div>
    </nav>

    <!-- Hero Section -->
    <section class="hero-section">
        <div class="container text-center">
            <h1 class="display-4 mb-4">Welcome to Learn Here Free!</h1>
            <p class="lead mb-4">
                Access high-quality educational content across various subjects and batches
            </p>
            <p class="mb-4">
                Hello <strong><?= htmlspecialchars($currentUser['first_name'] ?? $currentUser['email']) ?></strong>! 
                Start your learning journey today.
            </p>
            <a href="batches.php" class="btn btn-light btn-lg">
                <i class="fas fa-play-circle"></i> Start Learning
            </a>
        </div>
    </section>

    <!-- User Info -->
    <div class="container mt-5">
        <div class="user-info">
            <div class="row align-items-center">
                <div class="col-md-8">
                    <h4>
                        <i class="fas fa-user-circle text-primary"></i> 
                        Account Information
                    </h4>
                    <p class="mb-1">
                        <strong>Email:</strong> <?= htmlspecialchars($currentUser['email']) ?>
                    </p>
                    <p class="mb-1">
                        <strong>Member since:</strong> 
                        <?= date('F j, Y', strtotime($currentUser['created_at'])) ?>
                    </p>
                    <p class="mb-0">
                        <span class="badge bg-<?= $currentUser['role'] === 'admin' ? 'danger' : 'primary' ?>">
                            <?= ucfirst($currentUser['role']) ?>
                        </span>
                        <span class="badge bg-success">Active</span>
                    </p>
                </div>
                <div class="col-md-4 text-md-end">
                    <a href="profile.php" class="btn btn-outline-primary">
                        <i class="fas fa-edit"></i> Edit Profile
                    </a>
                </div>
            </div>
        </div>
    </div>

    <!-- Featured Batches -->
    <div class="container mt-5">
        <div class="row">
            <div class="col-12">
                <h2 class="text-center mb-5">
                    <i class="fas fa-layer-group text-primary"></i> 
                    Available Learning Batches
                </h2>
            </div>
        </div>

        <?php if (!empty($batches)): ?>
        <div class="row">
            <?php foreach ($batches as $batch): ?>
            <div class="col-md-4 col-lg-3 mb-4">
                <div class="card batch-card h-100">
                    <?php if ($batch['thumbnail_url']): ?>
                    <img src="<?= htmlspecialchars($batch['thumbnail_url']) ?>" class="card-img-top" alt="<?= htmlspecialchars($batch['name']) ?>">
                    <?php else: ?>
                    <div class="card-img-top bg-primary d-flex align-items-center justify-content-center" style="height: 200px;">
                        <i class="fas fa-book-open text-white" style="font-size: 3rem;"></i>
                    </div>
                    <?php endif; ?>
                    
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title"><?= htmlspecialchars($batch['name']) ?></h5>
                        <p class="card-text flex-grow-1">
                            <?= htmlspecialchars($batch['description'] ?? 'Comprehensive learning content') ?>
                        </p>
                        <a href="batch.php?id=<?= urlencode($batch['id']) ?>" class="btn btn-primary">
                            <i class="fas fa-arrow-right"></i> View Subjects
                        </a>
                    </div>
                </div>
            </div>
            <?php endforeach; ?>
        </div>
        <?php else: ?>
        <div class="text-center py-5">
            <i class="fas fa-book-open text-muted" style="font-size: 4rem;"></i>
            <h3 class="mt-3">No Batches Available</h3>
            <p class="text-muted">Admin hasn't created any learning batches yet.</p>
            <?php if ($currentUser['role'] === 'admin'): ?>
            <a href="admin/batches.php" class="btn btn-primary">
                <i class="fas fa-plus"></i> Create First Batch
            </a>
            <?php endif; ?>
        </div>
        <?php endif; ?>
    </div>

    <!-- Features Section -->
    <div class="container mt-5 py-5">
        <div class="row text-center">
            <div class="col-md-4 mb-4">
                <i class="fas fa-video feature-icon"></i>
                <h4>Video Learning</h4>
                <p class="text-muted">High-quality educational videos with clear explanations</p>
            </div>
            <div class="col-md-4 mb-4">
                <i class="fas fa-mobile-alt feature-icon"></i>
                <h4>Mobile Friendly</h4>
                <p class="text-muted">Access your courses on any device, anywhere</p>
            </div>
            <div class="col-md-4 mb-4">
                <i class="fas fa-lock feature-icon"></i>
                <h4>Secure Access</h4>
                <p class="text-muted">Protected content with user authentication</p>
            </div>
        </div>
    </div>

    <!-- Footer -->
    <footer class="bg-dark text-white py-4 mt-5">
        <div class="container text-center">
            <p>&copy; <?= date('Y') ?> Learn Here Free. All rights reserved.</p>
            <p>
                <a href="mailto:spguide4you@gmail.com" class="text-white">
                    <i class="fas fa-envelope"></i> Contact Support
                </a>
            </p>
        </div>
    </footer>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>