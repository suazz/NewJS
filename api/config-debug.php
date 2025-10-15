<?php
// TEMPORARY DEBUG VERSION - Use this to see what's wrong
// Replace your config.php with this temporarily to see errors

error_reporting(E_ALL);
ini_set('display_errors', 1);

// ⚠️ IMPORTANT: Update these with your ACTUAL InfinityFree MySQL credentials!
// Find them in: InfinityFree Control Panel → MySQL Databases

define('DB_HOST', 'sql101.infinityfree.com');              // MySQL Hostname (from InfinityFree)
define('DB_NAME', 'if0_38527655_XXXXXXXX');               // ⚠️ REPLACE XXXXXXXX with your database name!
define('DB_USER', 'if0_38527655');                        // MySQL Username (should match your account)
define('DB_PASS', 'YOUR_MYSQL_PASSWORD');                 // ⚠️ REPLACE with your MySQL password!

// CORS Headers - Allow requests from your frontend
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Database Connection Function
function getDBConnection() {
    try {
        echo json_encode(['debug' => 'Attempting database connection...']) . "\n";
        
        $conn = new PDO(
            "mysql:host=" . DB_HOST . ";dbname=" . DB_NAME . ";charset=utf8mb4",
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false
            ]
        );
        
        echo json_encode(['debug' => 'Database connected successfully!']) . "\n";
        return $conn;
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode([
            'error' => 'Database connection failed',
            'details' => $e->getMessage(),
            'host' => DB_HOST,
            'database' => DB_NAME,
            'user' => DB_USER
        ]);
        exit();
    }
}

// Helper function to send JSON response
function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit();
}

// Helper function to get JSON input
function getJsonInput() {
    $input = file_get_contents('php://input');
    return json_decode($input, true);
}

// Helper function to validate required fields
function validateRequired($data, $fields) {
    $missing = [];
    foreach ($fields as $field) {
        if (!isset($data[$field]) || empty($data[$field])) {
            $missing[] = $field;
        }
    }
    if (!empty($missing)) {
        sendResponse(['error' => 'Missing required fields: ' . implode(', ', $missing)], 400);
    }
}
?>

