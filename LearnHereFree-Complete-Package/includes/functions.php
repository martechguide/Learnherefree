<?php
require_once __DIR__ . '/../config/database.php';

// Auto-approve signup function
function autoSignupUser($email, $firstName = '', $lastName = '', $profileImage = '') {
    global $db;
    
    try {
        // Generate UUID for user
        $userId = generateUUID();
        
        // Insert user with active status (auto-approved)
        $stmt = $db->prepare("INSERT INTO users (id, email, first_name, last_name, profile_image_url, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, 'user', 'active', NOW(), NOW())");
        $stmt->execute([$userId, $email, $firstName, $lastName, $profileImage]);
        
        return [
            'success' => true,
            'user_id' => $userId,
            'message' => 'User registered successfully'
        ];
    } catch (PDOException $e) {
        return [
            'success' => false,
            'message' => 'Error registering user: ' . $e->getMessage()
        ];
    }
}

// Generate simple UUID
function generateUUID() {
    return sprintf('%04x%04x-%04x-%04x-%04x-%04x%04x%04x',
        mt_rand(0, 0xffff), mt_rand(0, 0xffff),
        mt_rand(0, 0xffff),
        mt_rand(0, 0x0fff) | 0x4000,
        mt_rand(0, 0x3fff) | 0x8000,
        mt_rand(0, 0xffff), mt_rand(0, 0xffff), mt_rand(0, 0xffff)
    );
}

// Get user by email
function getUserByEmail($email) {
    global $db;
    
    try {
        $stmt = $db->prepare("SELECT * FROM users WHERE email = ? LIMIT 1");
        $stmt->execute([$email]);
        return $stmt->fetch();
    } catch (PDOException $e) {
        return false;
    }
}

// Get user by ID
function getUserById($userId) {
    global $db;
    
    try {
        $stmt = $db->prepare("SELECT * FROM users WHERE id = ? LIMIT 1");
        $stmt->execute([$userId]);
        return $stmt->fetch();
    } catch (PDOException $e) {
        return false;
    }
}

// Get all batches
function getBatches() {
    global $db;
    
    try {
        $stmt = $db->prepare("SELECT * FROM batches WHERE is_active = 1 ORDER BY created_at DESC");
        $stmt->execute();
        return $stmt->fetchAll();
    } catch (PDOException $e) {
        return [];
    }
}

// Get subjects by batch
function getSubjectsByBatch($batchId) {
    global $db;
    
    try {
        $stmt = $db->prepare("SELECT * FROM subjects WHERE batch_id = ? ORDER BY order_index ASC, created_at ASC");
        $stmt->execute([$batchId]);
        return $stmt->fetchAll();
    } catch (PDOException $e) {
        return [];
    }
}

// Get videos by subject
function getVideosBySubject($subjectId) {
    global $db;
    
    try {
        $stmt = $db->prepare("SELECT * FROM videos WHERE subject_id = ? AND is_active = 1 ORDER BY order_index ASC, created_at ASC");
        $stmt->execute([$subjectId]);
        return $stmt->fetchAll();
    } catch (PDOException $e) {
        return [];
    }
}

// Create user session
function createUserSession($userId) {
    session_start();
    $_SESSION['user_id'] = $userId;
    $_SESSION['logged_in'] = true;
    
    // Update last login
    global $db;
    try {
        $stmt = $db->prepare("UPDATE users SET updated_at = NOW() WHERE id = ?");
        $stmt->execute([$userId]);
    } catch (PDOException $e) {
        // Silent fail
    }
}

// Check if user is logged in
function isLoggedIn() {
    if (session_status() == PHP_SESSION_NONE) {
        session_start();
    }
    return isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true;
}

// Get current user
function getCurrentUser() {
    if (!isLoggedIn()) {
        return false;
    }
    
    return getUserById($_SESSION['user_id']);
}

// Logout user
function logoutUser() {
    if (session_status() == PHP_SESSION_NONE) {
        session_start();
    }
    
    session_destroy();
    header('Location: /login.php');
    exit;
}

// Check if email is admin (first user or predefined admin)
function isAdmin($email) {
    $adminEmails = ['spguide4you@gmail.com']; // Add your admin emails here
    return in_array($email, $adminEmails);
}

// Update user role to admin if needed
function updateUserRole($userId, $email) {
    if (isAdmin($email)) {
        global $db;
        try {
            $stmt = $db->prepare("UPDATE users SET role = 'admin' WHERE id = ?");
            $stmt->execute([$userId]);
        } catch (PDOException $e) {
            // Silent fail
        }
    }
}
?>