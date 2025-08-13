<?php
// Database Connection Test for CloudPanel
echo "<h2>Database Connection Test</h2>";

// Test different possible configurations
$configs = [
    [
        'host' => 'localhost',
        'dbname' => 'eduplatform',
        'username' => 'u693225584_webadmin',
        'password' => 'Learnhere@2024'
    ],
    [
        'host' => 'localhost', 
        'dbname' => 'u693225584_eduplatform',
        'username' => 'u693225584_webadmin',
        'password' => 'Learnhere@2024'
    ],
    [
        'host' => '127.0.0.1',
        'dbname' => 'eduplatform',
        'username' => 'u693225584_webadmin', 
        'password' => 'Learnhere@2024'
    ]
];

foreach ($configs as $i => $config) {
    echo "<h3>Test Configuration " . ($i + 1) . "</h3>";
    echo "Host: " . $config['host'] . "<br>";
    echo "Database: " . $config['dbname'] . "<br>";
    echo "Username: " . $config['username'] . "<br>";
    echo "Password: " . str_repeat('*', strlen($config['password'])) . "<br>";
    
    try {
        $pdo = new PDO(
            "mysql:host={$config['host']};dbname={$config['dbname']};charset=utf8",
            $config['username'],
            $config['password']
        );
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        
        // Test query
        $result = $pdo->query("SELECT 1 as test");
        $row = $result->fetch();
        
        echo "<span style='color: green; font-weight: bold;'>✅ CONNECTION SUCCESSFUL!</span><br>";
        echo "Test Query Result: " . $row['test'] . "<br>";
        break; // Stop after first successful connection
        
    } catch(PDOException $e) {
        echo "<span style='color: red; font-weight: bold;'>❌ CONNECTION FAILED</span><br>";
        echo "Error: " . $e->getMessage() . "<br>";
    }
    echo "<hr>";
}

// Show current PHP MySQL info
echo "<h3>PHP MySQL Information</h3>";
if (extension_loaded('pdo_mysql')) {
    echo "✅ PDO MySQL extension is loaded<br>";
} else {
    echo "❌ PDO MySQL extension is NOT loaded<br>";
}

if (extension_loaded('mysqli')) {
    echo "✅ MySQLi extension is loaded<br>";
} else {
    echo "❌ MySQLi extension is NOT loaded<br>";
}

echo "<br>PHP Version: " . phpversion() . "<br>";
if (function_exists('mysql_get_client_info')) {
    echo "MySQL Client Version: " . mysql_get_client_info() . "<br>";
}
?>