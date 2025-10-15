<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$conn = getDBConnection();

// Get user ID from query parameter
$userId = isset($_GET['user_id']) ? intval($_GET['user_id']) : null;

// GET - Fetch all jobs for a user
if ($method === 'GET') {
    if (!$userId) {
        sendResponse(['error' => 'User ID required'], 400);
    }
    
    try {
        $stmt = $conn->prepare("
            SELECT j.*, 
                   (SELECT general_notes FROM job_notes WHERE job_id = j.id LIMIT 1) as general_notes,
                   (SELECT structured_notes FROM job_notes WHERE job_id = j.id LIMIT 1) as structured_notes
            FROM jobs j
            WHERE j.user_id = ?
            ORDER BY j.updated_at DESC
        ");
        $stmt->execute([$userId]);
        $jobs = $stmt->fetchAll();
        
        // Decode JSON fields
        foreach ($jobs as &$job) {
            if ($job['structured_notes']) {
                $job['structured_notes'] = json_decode($job['structured_notes'], true);
            }
        }
        
        sendResponse(['jobs' => $jobs]);
    } catch(PDOException $e) {
        sendResponse(['error' => 'Failed to fetch jobs: ' . $e->getMessage()], 500);
    }
}

// POST - Create new job
if ($method === 'POST') {
    $data = getJsonInput();
    validateRequired($data, ['user_id', 'title', 'id']);
    
    try {
        $stmt = $conn->prepare("
            INSERT INTO jobs (id, user_id, title, description, client_name, location)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $data['id'],
            $data['user_id'],
            $data['title'],
            $data['description'] ?? '',
            $data['clientName'] ?? '',
            $data['location'] ?? ''
        ]);
        
        // Create empty notes entry
        $stmt = $conn->prepare("
            INSERT INTO job_notes (job_id, general_notes, structured_notes)
            VALUES (?, '', '{}')
        ");
        $stmt->execute([$data['id']]);
        
        sendResponse(['success' => true, 'job_id' => $data['id']], 201);
    } catch(PDOException $e) {
        sendResponse(['error' => 'Failed to create job: ' . $e->getMessage()], 500);
    }
}

// PUT - Update job
if ($method === 'PUT') {
    $data = getJsonInput();
    validateRequired($data, ['id', 'user_id']);
    
    try {
        // Update job
        $stmt = $conn->prepare("
            UPDATE jobs 
            SET title = ?, description = ?, client_name = ?, location = ?
            WHERE id = ? AND user_id = ?
        ");
        $stmt->execute([
            $data['title'] ?? '',
            $data['description'] ?? '',
            $data['clientName'] ?? '',
            $data['location'] ?? '',
            $data['id'],
            $data['user_id']
        ]);
        
        // Update notes if provided
        if (isset($data['notes']) || isset($data['structuredNotes'])) {
            $stmt = $conn->prepare("
                INSERT INTO job_notes (job_id, general_notes, structured_notes)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE
                general_notes = VALUES(general_notes),
                structured_notes = VALUES(structured_notes)
            ");
            $stmt->execute([
                $data['id'],
                $data['notes'] ?? '',
                json_encode($data['structuredNotes'] ?? [])
            ]);
        }
        
        sendResponse(['success' => true]);
    } catch(PDOException $e) {
        sendResponse(['error' => 'Failed to update job: ' . $e->getMessage()], 500);
    }
}

// DELETE - Delete job
if ($method === 'DELETE') {
    $jobId = isset($_GET['job_id']) ? $_GET['job_id'] : null;
    
    if (!$jobId || !$userId) {
        sendResponse(['error' => 'Job ID and User ID required'], 400);
    }
    
    try {
        $stmt = $conn->prepare("DELETE FROM jobs WHERE id = ? AND user_id = ?");
        $stmt->execute([$jobId, $userId]);
        
        sendResponse(['success' => true]);
    } catch(PDOException $e) {
        sendResponse(['error' => 'Failed to delete job: ' . $e->getMessage()], 500);
    }
}

sendResponse(['error' => 'Invalid request method'], 405);
?>

