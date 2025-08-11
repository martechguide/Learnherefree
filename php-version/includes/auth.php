<?php
require_once 'config/database.php';

// Check if user is logged in
function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

// Get current user data
function getCurrentUser() {
    if (!isLoggedIn()) {
        return null;
    }
    
    global $db;
    $stmt = $db->prepare("SELECT * FROM users WHERE id = ?");
    $stmt->execute([$_SESSION['user_id']]);
    return $stmt->fetch();
}

// Check if email is whitelisted
function isEmailWhitelisted($email) {
    global $db;
    $stmt = $db->prepare("SELECT id FROM whitelisted_emails WHERE email = ?");
    $stmt->execute([$email]);
    return $stmt->fetch() !== false;
}

// Login user
function loginUser($email, $firstName = '', $lastName = '', $profileImageUrl = '') {
    if (!isEmailWhitelisted($email)) {
        return false;
    }
    
    global $db;
    
    // Check if user exists
    $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    
    if ($user) {
        // Update existing user
        $stmt = $db->prepare("UPDATE users SET first_name = ?, last_name = ?, profile_image_url = ?, updated_at = CURRENT_TIMESTAMP WHERE email = ?");
        $stmt->execute([$firstName, $lastName, $profileImageUrl, $email]);
        $userId = $user['id'];
    } else {
        // Create new user
        $stmt = $db->prepare("INSERT INTO users (email, first_name, last_name, profile_image_url) VALUES (?, ?, ?, ?)");
        $stmt->execute([$email, $firstName, $lastName, $profileImageUrl]);
        $userId = $db->lastInsertId();
    }
    
    $_SESSION['user_id'] = $userId;
    $_SESSION['user_email'] = $email;
    return true;
}

// Logout user
function logoutUser() {
    session_destroy();
    session_start();
}

// Admin check (for simplicity, check if user email is admin)
function isAdmin() {
    if (!isLoggedIn()) {
        return false;
    }
    
    $user = getCurrentUser();
    return $user && ($user['email'] === 'admin@medquest360.com' || strpos($user['email'], 'admin') !== false);
}

// Require authentication
function requireAuth() {
    if (!isLoggedIn()) {
        header('Location: login.php');
        exit;
    }
}

// Require admin access
function requireAdmin() {
    requireAuth();
    if (!isAdmin()) {
        header('Location: index.php?error=access_denied');
        exit;
    }
}
?>