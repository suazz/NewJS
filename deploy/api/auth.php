<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$conn = getDBConnection();

// Get all users (admin only)
if ($method === 'GET') {
    $action = isset($_GET['action']) ? $_GET['action'] : 'list';
    $adminId = isset($_GET['admin_id']) ? intval($_GET['admin_id']) : null;
    
    // Check if requesting user is admin
    if ($action === 'list' && $adminId) {
        try {
            // Verify admin status
            $stmt = $conn->prepare("SELECT is_admin FROM users WHERE id = ?");
            $stmt->execute([$adminId]);
            $admin = $stmt->fetch();
            
            if (!$admin || !$admin['is_admin']) {
                sendResponse(['error' => 'Unauthorized. Admin access required.'], 403);
            }
            
            // Get all users with admin status
            $stmt = $conn->prepare("SELECT id, username, email, is_admin, created_at FROM users ORDER BY username ASC");
            $stmt->execute();
            $users = $stmt->fetchAll();
            sendResponse(['users' => $users]);
        } catch(PDOException $e) {
            sendResponse(['error' => 'Failed to fetch users: ' . $e->getMessage()], 500);
        }
    } else {
        // Public user list (for login dropdown - no admin flag exposed)
        try {
            $stmt = $conn->prepare("SELECT id, username, email, created_at FROM users ORDER BY username ASC");
            $stmt->execute();
            $users = $stmt->fetchAll();
            sendResponse(['users' => $users]);
        } catch(PDOException $e) {
            sendResponse(['error' => 'Failed to fetch users: ' . $e->getMessage()], 500);
        }
    }
}

// Create new user or login
if ($method === 'POST') {
    $data = getJsonInput();
    
    if (!isset($data['action'])) {
        sendResponse(['error' => 'Action not specified'], 400);
    }
    
    // Login existing user
    if ($data['action'] === 'login') {
        validateRequired($data, ['username', 'pin']);
        
        try {
            $stmt = $conn->prepare("SELECT id, username, email, pin, is_admin, created_at FROM users WHERE username = ?");
            $stmt->execute([$data['username']]);
            $user = $stmt->fetch();
            
            if ($user) {
                // Verify PIN
                if ($user['pin'] === $data['pin']) {
                    // Remove PIN from response for security
                    unset($user['pin']);
                    sendResponse(['success' => true, 'user' => $user]);
                } else {
                    sendResponse(['error' => 'Invalid PIN'], 401);
                }
            } else {
                sendResponse(['error' => 'User not found'], 404);
            }
        } catch(PDOException $e) {
            sendResponse(['error' => 'Login failed: ' . $e->getMessage()], 500);
        }
    }
    
    // Admin: Create user
    if ($data['action'] === 'admin_create') {
        validateRequired($data, ['admin_id', 'username', 'email', 'pin']);
        
        try {
            // Verify admin status
            $stmt = $conn->prepare("SELECT is_admin FROM users WHERE id = ?");
            $stmt->execute([$data['admin_id']]);
            $admin = $stmt->fetch();
            
            if (!$admin || !$admin['is_admin']) {
                sendResponse(['error' => 'Unauthorized. Admin access required.'], 403);
            }
            
            // Validate PIN format (4 digits)
            if (!preg_match('/^\d{4}$/', $data['pin'])) {
                sendResponse(['error' => 'PIN must be exactly 4 digits'], 400);
            }
            
            // Check if username already exists
            $stmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
            $stmt->execute([$data['username']]);
            
            if ($stmt->fetch()) {
                sendResponse(['error' => 'Username already exists'], 409);
            }
            
            // Create new user
            $isAdmin = isset($data['is_admin']) ? intval($data['is_admin']) : 0;
            $stmt = $conn->prepare("INSERT INTO users (username, email, pin, is_admin) VALUES (?, ?, ?, ?)");
            $stmt->execute([$data['username'], $data['email'], $data['pin'], $isAdmin]);
            
            // Get the created user
            $userId = $conn->lastInsertId();
            $stmt = $conn->prepare("SELECT id, username, email, is_admin, created_at FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();
            
            sendResponse(['success' => true, 'user' => $user], 201);
        } catch(PDOException $e) {
            sendResponse(['error' => 'Failed to create user: ' . $e->getMessage()], 500);
        }
    }
    
    // Create new user
    if ($data['action'] === 'register') {
        validateRequired($data, ['username', 'email', 'pin']);
        
        // Validate PIN format (4 digits)
        if (!preg_match('/^\d{4}$/', $data['pin'])) {
            sendResponse(['error' => 'PIN must be exactly 4 digits'], 400);
        }
        
        try {
            // Check if username already exists
            $stmt = $conn->prepare("SELECT id FROM users WHERE username = ?");
            $stmt->execute([$data['username']]);
            
            if ($stmt->fetch()) {
                sendResponse(['error' => 'Username already exists'], 409);
            }
            
            // Create new user
            $stmt = $conn->prepare("INSERT INTO users (username, email, pin) VALUES (?, ?, ?)");
            $stmt->execute([$data['username'], $data['email'], $data['pin']]);
            
            // Get the created user
            $userId = $conn->lastInsertId();
            $stmt = $conn->prepare("SELECT id, username, email, is_admin, created_at FROM users WHERE id = ?");
            $stmt->execute([$userId]);
            $user = $stmt->fetch();
            
            sendResponse(['success' => true, 'user' => $user], 201);
        } catch(PDOException $e) {
            sendResponse(['error' => 'Registration failed: ' . $e->getMessage()], 500);
        }
    }
}

// Delete user (admin only)
if ($method === 'DELETE') {
    $userId = isset($_GET['user_id']) ? intval($_GET['user_id']) : null;
    $adminId = isset($_GET['admin_id']) ? intval($_GET['admin_id']) : null;
    
    if (!$userId || !$adminId) {
        sendResponse(['error' => 'User ID and Admin ID required'], 400);
    }
    
    try {
        // Verify admin status
        $stmt = $conn->prepare("SELECT is_admin FROM users WHERE id = ?");
        $stmt->execute([$adminId]);
        $admin = $stmt->fetch();
        
        if (!$admin || !$admin['is_admin']) {
            sendResponse(['error' => 'Unauthorized. Admin access required.'], 403);
        }
        
        // Prevent admin from deleting themselves
        if ($userId === $adminId) {
            sendResponse(['error' => 'Cannot delete your own admin account'], 400);
        }
        
        // Delete user and all their data
        $conn->beginTransaction();
        
        // Delete user's jobs and related data
        $stmt = $conn->prepare("DELETE FROM job_notes WHERE job_id IN (SELECT id FROM jobs WHERE user_id = ?)");
        $stmt->execute([$userId]);
        
        $stmt = $conn->prepare("DELETE FROM jobs WHERE user_id = ?");
        $stmt->execute([$userId]);
        
        // Delete user
        $stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
        $stmt->execute([$userId]);
        
        $conn->commit();
        sendResponse(['success' => true, 'message' => 'User and all associated data deleted']);
    } catch(PDOException $e) {
        $conn->rollBack();
        sendResponse(['error' => 'Failed to delete user: ' . $e->getMessage()], 500);
    }
}

sendResponse(['error' => 'Invalid request method'], 405);
?>

