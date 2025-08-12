-- Create MySQL database tables with same structure as PostgreSQL schema

-- Sessions table
CREATE TABLE sessions (
    sid VARCHAR(128) PRIMARY KEY,
    sess JSON NOT NULL,
    expire TIMESTAMP NOT NULL,
    INDEX IDX_session_expire (expire)
);

-- Users table
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) UNIQUE,
    first_name VARCHAR(255),
    last_name VARCHAR(255),
    profile_image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Whitelisted emails table
CREATE TABLE whitelisted_emails (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    email VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Batches table
CREATE TABLE batches (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE courses (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    batch_id VARCHAR(36) NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    thumbnail_url VARCHAR(500),
    order_index INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

-- Subjects table
CREATE TABLE subjects (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    batch_id VARCHAR(36) NOT NULL,
    course_id VARCHAR(36),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon VARCHAR(100) DEFAULT 'fas fa-book',
    color VARCHAR(50) DEFAULT 'blue',
    order_index INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- Videos table
CREATE TABLE videos (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    subject_id VARCHAR(36),
    course_id VARCHAR(36),
    batch_id VARCHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    youtube_video_id VARCHAR(100) NOT NULL,
    duration_seconds INT,
    order_index INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

-- Multi-platform videos table
CREATE TABLE multi_platform_videos (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    subject_id VARCHAR(36),
    course_id VARCHAR(36),
    batch_id VARCHAR(36) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    platform VARCHAR(50) NOT NULL,
    video_url VARCHAR(500) NOT NULL,
    video_id VARCHAR(200) NOT NULL,
    thumbnail VARCHAR(500),
    duration_seconds INT,
    order_index INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

-- User progress tracking table
CREATE TABLE user_progress (
    id VARCHAR(36) PRIMARY KEY DEFAULT (UUID()),
    user_id VARCHAR(36) NOT NULL,
    video_id VARCHAR(36) NOT NULL,
    completed BOOLEAN DEFAULT FALSE,
    watch_time_seconds INT DEFAULT 0,
    last_watched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
);

-- Adsterra configuration table
CREATE TABLE adsterra_config (
    id INT PRIMARY KEY AUTO_INCREMENT,
    zone_type VARCHAR(50) NOT NULL,
    zone_id VARCHAR(100) NOT NULL,
    placement VARCHAR(100) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO whitelisted_emails (email) VALUES 
('admin@medquest360.com'),
('user@example.com');

INSERT INTO batches (name, description) VALUES
('JEE Main 2025', 'Complete preparation course for JEE Main examination'),
('NEET 2025', 'Comprehensive medical entrance preparation'),
('Class 12 Physics', 'Physics course for Class 12 board examination');

INSERT INTO subjects (batch_id, name, description, icon, color) VALUES
((SELECT id FROM batches WHERE name = 'JEE Main 2025'), 'Mathematics', 'Calculus, Algebra, and Coordinate Geometry', 'fas fa-calculator', 'blue'),
((SELECT id FROM batches WHERE name = 'JEE Main 2025'), 'Physics', 'Mechanics, Thermodynamics, and Modern Physics', 'fas fa-atom', 'green'),
((SELECT id FROM batches WHERE name = 'NEET 2025'), 'Biology', 'Botany, Zoology, and Human Physiology', 'fas fa-dna', 'red'),
((SELECT id FROM batches WHERE name = 'NEET 2025'), 'Chemistry', 'Organic, Inorganic, and Physical Chemistry', 'fas fa-flask', 'purple');

-- Sample Adsterra configuration
INSERT INTO adsterra_config (zone_type, zone_id, placement, is_active) VALUES
('banner', 'banner_zone_id_here', 'header', TRUE),
('native', 'native_zone_id_here', 'content', TRUE),
('video', 'video_zone_id_here', 'pre_roll', TRUE),
('social_bar', 'social_zone_id_here', 'bottom', TRUE);