<?php
session_start();
require_once 'config/database.php';
require_once 'includes/auth.php';

// If already logged in, redirect to home
if (isLoggedIn()) {
    header('Location: index.php');
    exit;
}

// Handle form submission
$error = '';
$success = '';

if ($_POST && isset($_POST['action'])) {
    if ($_POST['action'] === 'login') {
        $email = trim($_POST['email']);
        $firstName = trim($_POST['first_name'] ?? '');
        $lastName = trim($_POST['last_name'] ?? '');
        
        if (empty($email)) {
            $error = 'Email is required';
        } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $error = 'Please enter a valid email address';
        } elseif (loginUser($email, $firstName, $lastName)) {
            header('Location: index.php');
            exit;
        } else {
            $error = 'Access denied. Your email is not whitelisted for this platform.';
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login - Learn Here Free</title>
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
            display: flex;
            flex-direction: column;
            justify-content: center;
            padding: 48px 24px;
        }
        
        .container {
            max-width: 400px;
            margin: 0 auto;
            width: 100%;
        }
        
        .header {
            text-align: center;
            margin-bottom: 32px;
        }
        
        .logo {
            width: 48px;
            height: 48px;
            margin: 0 auto 24px;
            background: #4f46e5;
            border-radius: 8px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 24px;
            font-weight: bold;
        }
        
        .title {
            font-size: 30px;
            font-weight: 800;
            color: #111827;
            margin-bottom: 8px;
        }
        
        .subtitle {
            color: #6b7280;
            font-size: 14px;
        }
        
        .form-container {
            background: white;
            padding: 32px;
            border-radius: 8px;
            box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);
        }
        
        .alert {
            padding: 12px 16px;
            border-radius: 6px;
            margin-bottom: 16px;
            font-size: 14px;
        }
        
        .alert-error {
            background-color: #fef2f2;
            border: 1px solid #fecaca;
            color: #991b1b;
        }
        
        .alert-success {
            background-color: #f0fdf4;
            border: 1px solid #bbf7d0;
            color: #166534;
        }
        
        .form-group {
            margin-bottom: 24px;
        }
        
        .form-group-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 16px;
            margin-bottom: 24px;
        }
        
        .label {
            display: block;
            font-size: 14px;
            font-weight: 500;
            color: #374151;
            margin-bottom: 4px;
        }
        
        .input {
            width: 100%;
            padding: 8px 12px;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 14px;
            line-height: 20px;
            background-color: white;
            color: #111827;
            box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
        }
        
        .input:focus {
            outline: none;
            border-color: #4f46e5;
            box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.1);
        }
        
        .btn {
            width: 100%;
            padding: 10px 16px;
            background-color: #4f46e5;
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }
        
        .btn:hover {
            background-color: #4338ca;
        }
        
        .divider {
            margin: 24px 0;
            position: relative;
            text-align: center;
        }
        
        .divider::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 0;
            right: 0;
            height: 1px;
            background-color: #e5e7eb;
        }
        
        .divider span {
            background-color: white;
            padding: 0 8px;
            color: #6b7280;
            font-size: 14px;
        }
        
        .info-section {
            text-align: center;
            margin-top: 16px;
        }
        
        .info-item {
            color: #6b7280;
            font-size: 14px;
            margin-bottom: 8px;
        }
        
        .icon {
            display: inline-block;
            margin-right: 4px;
        }
        
        .google-btn {
            width: 100%;
            padding: 10px 16px;
            background-color: white;
            color: #374151;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 14px;
            font-weight: 500;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            margin-top: 16px;
        }
        
        .google-btn:hover {
            background-color: #f9fafb;
        }
        
        @media (max-width: 640px) {
            .form-group-row {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">LF</div>
            <h2 class="title">Sign in to Learn Here Free</h2>
            <p class="subtitle">Access comprehensive educational video content</p>
        </div>

        <div class="form-container">
            <?php if ($error): ?>
                <div class="alert alert-error">
                    ⚠️ <?php echo htmlspecialchars($error); ?>
                </div>
            <?php endif; ?>

            <?php if ($success): ?>
                <div class="alert alert-success">
                    ✅ <?php echo htmlspecialchars($success); ?>
                </div>
            <?php endif; ?>

            <form method="POST">
                <input type="hidden" name="action" value="login">
                
                <div class="form-group">
                    <label for="email" class="label">Email address</label>
                    <input 
                        id="email" 
                        name="email" 
                        type="email" 
                        required 
                        class="input" 
                        placeholder="Enter your email address"
                        value="<?php echo htmlspecialchars($_POST['email'] ?? ''); ?>"
                    >
                </div>

                <div class="form-group-row">
                    <div>
                        <label for="first_name" class="label">First Name</label>
                        <input 
                            id="first_name" 
                            name="first_name" 
                            type="text" 
                            class="input" 
                            placeholder="First name"
                            value="<?php echo htmlspecialchars($_POST['first_name'] ?? ''); ?>"
                        >
                    </div>
                    <div>
                        <label for="last_name" class="label">Last Name</label>
                        <input 
                            id="last_name" 
                            name="last_name" 
                            type="text" 
                            class="input" 
                            placeholder="Last name"
                            value="<?php echo htmlspecialchars($_POST['last_name'] ?? ''); ?>"
                        >
                    </div>
                </div>

                <button type="submit" class="btn">
                    🔐 Sign in
                </button>
            </form>

            <div class="divider">
                <span>Access Information</span>
            </div>

            <div class="info-section">
                <p class="info-item">
                    <span class="icon">🛡️</span>
                    Only whitelisted emails can access this platform
                </p>
                <p class="info-item">
                    <span class="icon">📧</span>
                    Contact admin for access: admin@medquest360.com
                </p>
            </div>
        </div>

        <div class="form-container" style="margin-top: 24px;">
            <div style="text-align: center;">
                <p style="color: #6b7280; font-size: 14px; margin-bottom: 12px;">Alternative: Quick Google Sign-In</p>
                <button onclick="alert('Google Sign-In integration can be added here')" class="google-btn">
                    🌐 Continue with Google
                </button>
            </div>
        </div>
    </div>
</body>
</html>