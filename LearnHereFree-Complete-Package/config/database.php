<?php
$host = 'localhost';
$dbname = 'u693225584_learning_new';     // Hostinger database
$username = 'u693225584_webadmin';       // Hostinger user
$password = 'Admin@91700';              // Hostinger password

try {
    $db = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}
?>