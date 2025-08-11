<?php
// Database helper functions

// Get all batches
function getBatches($db) {
    $stmt = $db->prepare("SELECT * FROM batches WHERE is_active = 1 ORDER BY created_at DESC");
    $stmt->execute();
    return $stmt->fetchAll();
}

// Get batch by ID
function getBatch($db, $batchId) {
    $stmt = $db->prepare("SELECT * FROM batches WHERE id = ? AND is_active = 1");
    $stmt->execute([$batchId]);
    return $stmt->fetch();
}

// Get subjects by batch ID
function getSubjectsByBatch($db, $batchId) {
    $stmt = $db->prepare("SELECT * FROM subjects WHERE batch_id = ? ORDER BY order_index ASC, created_at ASC");
    $stmt->execute([$batchId]);
    return $stmt->fetchAll();
}

// Get subject by ID
function getSubject($db, $subjectId) {
    $stmt = $db->prepare("SELECT * FROM subjects WHERE id = ?");
    $stmt->execute([$subjectId]);
    return $stmt->fetch();
}

// Get videos by subject ID
function getVideosBySubject($db, $subjectId) {
    $stmt = $db->prepare("SELECT * FROM videos WHERE subject_id = ? AND is_active = 1 ORDER BY order_index ASC, created_at ASC");
    $stmt->execute([$subjectId]);
    return $stmt->fetchAll();
}

// Get multi-platform videos by subject ID
function getMultiPlatformVideosBySubject($db, $subjectId) {
    $stmt = $db->prepare("SELECT * FROM multi_platform_videos WHERE subject_id = ? AND is_active = 1 ORDER BY order_index ASC, created_at ASC");
    $stmt->execute([$subjectId]);
    return $stmt->fetchAll();
}

// Get video by ID
function getVideo($db, $videoId) {
    $stmt = $db->prepare("SELECT * FROM videos WHERE id = ?");
    $stmt->execute([$videoId]);
    return $stmt->fetch();
}

// Get multi-platform video by ID
function getMultiPlatformVideo($db, $videoId) {
    $stmt = $db->prepare("SELECT * FROM multi_platform_videos WHERE id = ?");
    $stmt->execute([$videoId]);
    return $stmt->fetch();
}

// Update user progress
function updateUserProgress($db, $userId, $videoId, $watchTime, $completed = false) {
    // Check if progress record exists
    $stmt = $db->prepare("SELECT id FROM user_progress WHERE user_id = ? AND video_id = ?");
    $stmt->execute([$userId, $videoId]);
    $progress = $stmt->fetch();
    
    if ($progress) {
        // Update existing progress
        $stmt = $db->prepare("UPDATE user_progress SET watch_time_seconds = ?, completed = ?, last_watched_at = CURRENT_TIMESTAMP WHERE user_id = ? AND video_id = ?");
        $stmt->execute([$watchTime, $completed ? 1 : 0, $userId, $videoId]);
    } else {
        // Create new progress record
        $stmt = $db->prepare("INSERT INTO user_progress (user_id, video_id, watch_time_seconds, completed) VALUES (?, ?, ?, ?)");
        $stmt->execute([$userId, $videoId, $watchTime, $completed ? 1 : 0]);
    }
}

// Get user progress for video
function getUserProgress($db, $userId, $videoId) {
    $stmt = $db->prepare("SELECT * FROM user_progress WHERE user_id = ? AND video_id = ?");
    $stmt->execute([$userId, $videoId]);
    return $stmt->fetch();
}

// Extract YouTube video ID from URL
function extractYouTubeId($url) {
    $pattern = '/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]+)/';
    preg_match($pattern, $url, $matches);
    return isset($matches[1]) ? $matches[1] : null;
}

// Extract video ID from various platforms
function extractVideoId($url, $platform) {
    switch ($platform) {
        case 'youtube':
            return extractYouTubeId($url);
        case 'vimeo':
            $pattern = '/vimeo\.com\/([0-9]+)/';
            break;
        case 'facebook':
            $pattern = '/facebook\.com\/.*\/videos\/([0-9]+)/';
            break;
        case 'dailymotion':
            $pattern = '/dailymotion\.com\/video\/([a-zA-Z0-9]+)/';
            break;
        case 'twitch':
            $pattern = '/twitch\.tv\/videos\/([0-9]+)/';
            break;
        default:
            return null;
    }
    
    preg_match($pattern, $url, $matches);
    return isset($matches[1]) ? $matches[1] : null;
}

// Get Adsterra configuration
function getAdsterraConfig($db, $zoneType = null, $placement = null) {
    $sql = "SELECT * FROM adsterra_config WHERE is_active = 1";
    $params = [];
    
    if ($zoneType) {
        $sql .= " AND zone_type = ?";
        $params[] = $zoneType;
    }
    
    if ($placement) {
        $sql .= " AND placement = ?";
        $params[] = $placement;
    }
    
    $sql .= " ORDER BY created_at ASC";
    
    $stmt = $db->prepare($sql);
    $stmt->execute($params);
    
    return $zoneType || $placement ? $stmt->fetchAll() : $stmt->fetchAll();
}

// Generate Adsterra ad code
function generateAdsterraCode($zoneId, $zoneType, $width = 728, $height = 90) {
    switch ($zoneType) {
        case 'banner':
            return "<script type='text/javascript'>
                atOptions = {
                    'key' : '$zoneId',
                    'format' : 'iframe',
                    'height' : $height,
                    'width' : $width,
                    'params' : {}
                };
                document.write('<script type=\"text/javascript\" src=\"//www.topcreativeformat.com/' + atOptions.key + '.js\"></script>');
                </script>";
        
        case 'native':
            return "<script type='text/javascript'>
                atOptions = {
                    'key' : '$zoneId',
                    'format' : 'iframe',
                    'height' : 300,
                    'width' : 160,
                    'params' : {}
                };
                document.write('<script type=\"text/javascript\" src=\"//www.topcreativeformat.com/' + atOptions.key + '.js\"></script>');
                </script>";
        
        case 'video':
            return "<script type='text/javascript' src='//pl15895690.toprevenuegate.com/$zoneId.js'></script>";
        
        case 'social_bar':
            return "<script type='text/javascript' src='//pl15895690.toprevenuegate.com/$zoneId.js'></script>";
        
        default:
            return "<!-- Invalid zone type -->";
    }
}

// Sanitize HTML output
function h($string) {
    return htmlspecialchars($string, ENT_QUOTES, 'UTF-8');
}

// Format duration from seconds
function formatDuration($seconds) {
    if ($seconds < 3600) {
        return gmdate("i:s", $seconds);
    } else {
        return gmdate("H:i:s", $seconds);
    }
}

// Get relative time
function timeAgo($datetime) {
    $time = time() - strtotime($datetime);
    
    if ($time < 60) return 'just now';
    if ($time < 3600) return floor($time/60) . ' minutes ago';
    if ($time < 86400) return floor($time/3600) . ' hours ago';
    if ($time < 2592000) return floor($time/86400) . ' days ago';
    if ($time < 31536000) return floor($time/2592000) . ' months ago';
    return floor($time/31536000) . ' years ago';
}
?>