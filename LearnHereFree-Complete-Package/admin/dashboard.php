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
<html lang="hi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Admin Dashboard - Learn Here Free</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        .sidebar {
            height: 100vh;
            position: fixed;
            top: 0;
            left: 0;
            z-index: 100;
            padding: 48px 0 0;
            box-shadow: inset -1px 0 0 rgba(0, 0, 0, .1);
        }
        
        .sidebar-sticky {
            position: relative;
            top: 0;
            height: calc(100vh - 48px);
            padding-top: .5rem;
            overflow-x: hidden;
            overflow-y: auto;
        }
        
        .stat-card {
            border: none;
            border-radius: 15px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
            transition: transform 0.3s ease;
        }
        
        .stat-card:hover {
            transform: translateY(-5px);
        }
        
        .stat-icon {
            font-size: 2.5rem;
            opacity: 0.7;
        }
        
        .main-content {
            margin-left: 240px;
            padding: 20px;
        }
        
        @media (max-width: 768px) {
            .sidebar {
                position: relative;
                height: auto;
            }
            .main-content {
                margin-left: 0;
            }
        }
    </style>
</head>
<body class="bg-light">
    <nav class="navbar navbar-dark sticky-top bg-dark flex-md-nowrap p-0 shadow">
        <a class="navbar-brand col-md-3 col-lg-2 me-0 px-3" href="../index.php">Learn Here Free</a>
        <div class="navbar-nav">
            <div class="nav-item text-nowrap">
                <a class="nav-link px-3" href="../login.php?logout=1">
                    <i class="fas fa-sign-out-alt"></i> Logout
                </a>
            </div>
        </div>
    </nav>

    <div class="container-fluid">
        <div class="row">
            <nav id="sidebarMenu" class="col-md-3 col-lg-2 d-md-block bg-light sidebar collapse">
                <div class="position-sticky pt-3">
                    <ul class="nav flex-column">
                        <li class="nav-item">
                            <a class="nav-link active" href="dashboard.php">
                                <i class="fas fa-home"></i> Dashboard
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="users.php">
                                <i class="fas fa-users"></i> User Management
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="batches.php">
                                <i class="fas fa-layer-group"></i> Batch Management
                            </a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" href="../index.php">
                                <i class="fas fa-arrow-left"></i> Back to Site
                            </a>
                        </li>
                    </ul>
                </div>
            </nav>

            <main class="col-md-9 ms-sm-auto col-lg-10 px-md-4 main-content">
                <div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
                    <h1 class="h2">
                        <i class="fas fa-tachometer-alt text-primary"></i> 
                        Dashboard
                    </h1>
                    <div class="btn-toolbar mb-2 mb-md-0">
                        <div class="btn-group me-2">
                            <button type="button" class="btn btn-sm btn-outline-secondary">
                                <i class="fas fa-download"></i> Export
                            </button>
                        </div>
                    </div>
                </div>

                <div class="row mb-4">
                    <div class="col-md-6 col-xl-3 mb-4">
                        <div class="card stat-card bg-primary text-white">
                            <div class="card-body">
                                <div class="d-flex justify-content-between">
                                    <div>
                                        <h4 class="card-title"><?= $stats['total_users'] ?></h4>
                                        <p class="card-text">Total Users</p>
                                    </div>
                                    <div>
                                        <i class="fas fa-users stat-icon"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6 col-xl-3 mb-4">
                        <div class="card stat-card bg-success text-white">
                            <div class="card-body">
                                <div class="d-flex justify-content-between">
                                    <div>
                                        <h4 class="card-title"><?= $stats['active_users'] ?></h4>
                                        <p class="card-text">Active Users</p>
                                    </div>
                                    <div>
                                        <i class="fas fa-user-check stat-icon"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6 col-xl-3 mb-4">
                        <div class="card stat-card bg-warning text-white">
                            <div class="card-body">
                                <div class="d-flex justify-content-between">
                                    <div>
                                        <h4 class="card-title"><?= $stats['total_batches'] ?></h4>
                                        <p class="card-text">Total Batches</p>
                                    </div>
                                    <div>
                                        <i class="fas fa-layer-group stat-icon"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-6 col-xl-3 mb-4">
                        <div class="card stat-card bg-info text-white">
                            <div class="card-body">
                                <div class="d-flex justify-content-between">
                                    <div>
                                        <h4 class="card-title"><?= $stats['total_videos'] ?></h4>
                                        <p class="card-text">Total Videos</p>
                                    </div>
                                    <div>
                                        <i class="fas fa-play-circle stat-icon"></i>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row">
                    <div class="col-md-8">
                        <div class="card">
                            <div class="card-header">
                                <h5 class="card-title mb-0">
                                    <i class="fas fa-chart-line"></i> Platform Overview
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="row text-center">
                                    <div class="col-md-4">
                                        <h3 class="text-primary"><?= $stats['total_users'] ?></h3>
                                        <p>Registered Users</p>
                                    </div>
                                    <div class="col-md-4">
                                        <h3 class="text-success"><?= $stats['total_batches'] ?></h3>
                                        <p>Active Batches</p>
                                    </div>
                                    <div class="col-md-4">
                                        <h3 class="text-info"><?= $stats['total_videos'] ?></h3>
                                        <p>Video Content</p>
                                    </div>
                                </div>
                                
                                <hr>
                                
                                <div class="text-center">
                                    <h6>System Status</h6>
                                    <span class="badge bg-success">All systems operational</span>
                                    <p class="mt-2 text-muted">
                                        Auto-signup is enabled. New users can join automatically.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    <div class="col-md-4">
                        <div class="card">
                            <div class="card-header">
                                <h5 class="card-title mb-0">
                                    <i class="fas fa-user-plus"></i> Recent Users
                                </h5>
                            </div>
                            <div class="card-body">
                                <?php if (!empty($recent_users)): ?>
                                    <?php foreach ($recent_users as $user): ?>
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <div>
                                            <h6 class="mb-1"><?= htmlspecialchars($user['first_name'] ?? 'User') ?></h6>
                                            <small class="text-muted"><?= htmlspecialchars($user['email']) ?></small>
                                        </div>
                                        <small class="text-muted">
                                            <?= date('M j', strtotime($user['created_at'])) ?>
                                        </small>
                                    </div>
                                    <?php endforeach; ?>
                                    
                                    <div class="text-center">
                                        <a href="users.php" class="btn btn-sm btn-outline-primary">
                                            View All Users
                                        </a>
                                    </div>
                                <?php else: ?>
                                    <p class="text-muted text-center">No users registered yet</p>
                                <?php endif; ?>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="row mt-4">
                    <div class="col-12">
                        <div class="card">
                            <div class="card-header">
                                <h5 class="card-title mb-0">
                                    <i class="fas fa-cogs"></i> Quick Actions
                                </h5>
                            </div>
                            <div class="card-body">
                                <div class="row">
                                    <div class="col-md-3 mb-2">
                                        <a href="users.php" class="btn btn-primary w-100">
                                            <i class="fas fa-users"></i> Manage Users
                                        </a>
                                    </div>
                                    <div class="col-md-3 mb-2">
                                        <a href="batches.php" class="btn btn-success w-100">
                                            <i class="fas fa-plus-circle"></i> Add Batch
                                        </a>
                                    </div>
                                    <div class="col-md-3 mb-2">
                                        <a href="../index.php" class="btn btn-info w-100">
                                            <i class="fas fa-eye"></i> View Site
                                        </a>
                                    </div>
                                    <div class="col-md-3 mb-2">
                                        <a href="#" class="btn btn-warning w-100">
                                            <i class="fas fa-chart-bar"></i> Reports
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>