<?php
echo "PHP is working! Version: " . PHP_VERSION . "\n";
echo "Current time: " . date('Y-m-d H:i:s') . "\n";
echo "Server: " . $_SERVER['SERVER_NAME'] ?? 'localhost' . "\n";
echo "Port: " . $_SERVER['SERVER_PORT'] ?? '5000' . "\n";
?>