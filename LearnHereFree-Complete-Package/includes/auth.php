<?php
require_once __DIR__ . '/functions.php';

// Check if user is authenticated
function requireAuth() {
    if (!isLoggedIn()) {
        header('Location: /login.php?redirect=' . urlencode($_SERVER['REQUEST_URI']));
        exit;
    }
}

// Check if user has admin access
function checkAdminAccess() {
    requireAuth();
    
    $user = getCurrentUser();
    if (!$user || $user['role'] !== 'admin') {
        header('HTTP/1.1 403 Forbidden');
        echo '<h1>403 - Access Denied</h1><p>Admin access required.</p>';
        exit;
    }
}

// Google OAuth login (simplified for demo)
function handleGoogleLogin() {
    // In production, you would integrate with Google OAuth API
    // For now, we'll simulate with form login
    
    if ($_POST && isset($_POST['email'])) {
        $email = trim($_POST['email']);
        
        if (empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return ['success' => false, 'message' => 'Invalid email address'];
        }
        
        // Check if user exists
        $user = getUserByEmail($email);
        
        if ($user) {
            // User exists, check status
            if ($user['status'] === 'blocked') {
                return ['success' => false, 'message' => 'Your account has been blocked'];
            }
            
            // Create session
            createUserSession($user['id']);
            
            // Update admin role if needed
            updateUserRole($user['id'], $email);
            
            return ['success' => true, 'message' => 'Login successful'];
        } else {
            // Auto-signup new user
            $result = autoSignupUser($email);
            
            if ($result['success']) {
                // Create session for new user
                createUserSession($result['user_id']);
                
                // Update admin role if needed
                updateUserRole($result['user_id'], $email);
                
                return ['success' => true, 'message' => 'Account created and logged in successfully'];
            } else {
                return $result;
            }
        }
    }
    
    return ['success' => false, 'message' => 'Email is required'];
}

// Get redirect URL after login
function getRedirectUrl() {
    $redirect = $_GET['redirect'] ?? '/';
    
    // Sanitize redirect URL to prevent open redirects
    if (!filter_var($redirect, FILTER_VALIDATE_URL) && strpos($redirect, '/') === 0) {
        return $redirect;
    }
    
    return '/';
}
?>