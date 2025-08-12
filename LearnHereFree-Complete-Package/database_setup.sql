-- Database setup for Hostinger MySQL
-- Run this script in your phpMyAdmin or MySQL console

-- Create tables for the learning platform
-- Note: This assumes your database u693225584_learning_new already exists

-- Users table (updated with new fields)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(36) PRIMARY KEY,
  `email` VARCHAR(255) UNIQUE,
  `first_name` VARCHAR(100),
  `last_name` VARCHAR(100),
  `profile_image_url` VARCHAR(500),
  `role` VARCHAR(20) DEFAULT 'user',
  `status` VARCHAR(20) DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sessions table (for PHP sessions)
CREATE TABLE IF NOT EXISTS `sessions` (
  `sid` VARCHAR(128) PRIMARY KEY,
  `sess` JSON NOT NULL,
  `expire` TIMESTAMP NOT NULL,
  INDEX `IDX_session_expire` (`expire`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Whitelisted emails table (legacy - can be removed since we auto-approve now)
CREATE TABLE IF NOT EXISTS `whitelisted_emails` (
  `id` VARCHAR(36) PRIMARY KEY,
  `email` VARCHAR(255) UNIQUE NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Batches table
CREATE TABLE IF NOT EXISTS `batches` (
  `id` VARCHAR(36) PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `thumbnail_url` VARCHAR(500),
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Subjects table (renamed from courses for consistency)
CREATE TABLE IF NOT EXISTS `subjects` (
  `id` VARCHAR(36) PRIMARY KEY,
  `batch_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `thumbnail_url` VARCHAR(500),
  `order_index` INT DEFAULT 0,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`batch_id`) REFERENCES `batches`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Videos table
CREATE TABLE IF NOT EXISTS `videos` (
  `id` VARCHAR(36) PRIMARY KEY,
  `subject_id` VARCHAR(36) NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `video_url` VARCHAR(500) NOT NULL,
  `youtube_id` VARCHAR(50),
  `thumbnail_url` VARCHAR(500),
  `duration` INT DEFAULT 0,
  `order_index` INT DEFAULT 0,
  `is_active` BOOLEAN DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (`subject_id`) REFERENCES `subjects`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User progress tracking
CREATE TABLE IF NOT EXISTS `user_progress` (
  `id` VARCHAR(36) PRIMARY KEY,
  `user_id` VARCHAR(36) NOT NULL,
  `video_id` VARCHAR(36) NOT NULL,
  `watch_time` INT DEFAULT 0,
  `completed` BOOLEAN DEFAULT FALSE,
  `last_watched_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`video_id`) REFERENCES `videos`(`id`) ON DELETE CASCADE,
  UNIQUE KEY `unique_user_video` (`user_id`, `video_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert admin user (your email)
INSERT INTO `users` (`id`, `email`, `first_name`, `last_name`, `role`, `status`, `created_at`, `updated_at`) 
VALUES (
  UUID(), 
  'spguide4you@gmail.com', 
  'Admin', 
  'User', 
  'admin', 
  'active', 
  NOW(), 
  NOW()
) ON DUPLICATE KEY UPDATE `role` = 'admin';

-- Sample batch data (optional)
INSERT IGNORE INTO `batches` (`id`, `name`, `description`, `is_active`) VALUES
(UUID(), 'JEE Main 2025', 'Complete preparation course for JEE Main 2025', TRUE),
(UUID(), 'NEET 2025', 'Medical entrance exam preparation', TRUE),
(UUID(), 'Class 12 Physics', 'Complete Class 12 Physics curriculum', TRUE);

-- Sample subject data (you can add more)
SET @batch_id = (SELECT id FROM batches WHERE name = 'JEE Main 2025' LIMIT 1);
INSERT IGNORE INTO `subjects` (`id`, `batch_id`, `name`, `description`, `order_index`) VALUES
(UUID(), @batch_id, 'Physics', 'JEE Main Physics topics', 1),
(UUID(), @batch_id, 'Chemistry', 'JEE Main Chemistry topics', 2),
(UUID(), @batch_id, 'Mathematics', 'JEE Main Mathematics topics', 3);

-- Grant necessary privileges (run this if you face permission issues)
-- GRANT ALL PRIVILEGES ON `u693225584_learning_new`.* TO 'u693225584_webadmin'@'localhost';
-- FLUSH PRIVILEGES;