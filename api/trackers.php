<?php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];
$conn = getDBConnection();

$type = isset($_GET['type']) ? $_GET['type'] : null; // 'lock', 'sst', 'invoice', 'pdf'
$userId = isset($_GET['user_id']) ? intval($_GET['user_id']) : null;

if (!$type || !$userId) {
    sendResponse(['error' => 'Type and User ID required'], 400);
}

// Determine table name
$tableMap = [
    'lock' => 'lock_tracker',
    'sst' => 'sst_tracker',
    'invoice' => 'invoice_jobs',
    'pdf' => 'pdf_templates'
];

if (!isset($tableMap[$type])) {
    sendResponse(['error' => 'Invalid tracker type'], 400);
}

$table = $tableMap[$type];

// GET - Fetch data
if ($method === 'GET') {
    try {
        if ($type === 'invoice') {
            // Invoice jobs have specific structure
            $stmt = $conn->prepare("SELECT * FROM $table WHERE user_id = ? ORDER BY updated_at DESC");
            $stmt->execute([$userId]);
            $data = $stmt->fetchAll();
            
            foreach ($data as &$item) {
                $item['invoice_data'] = json_decode($item['invoice_data'], true);
            }
            
            sendResponse(['data' => $data]);
        } elseif ($type === 'pdf') {
            // PDF templates
            $stmt = $conn->prepare("SELECT * FROM $table WHERE user_id = ? ORDER BY pdf_name ASC");
            $stmt->execute([$userId]);
            $data = $stmt->fetchAll();
            
            foreach ($data as &$item) {
                $item['standard_fields'] = json_decode($item['standard_fields'], true);
                $item['custom_fields'] = json_decode($item['custom_fields'], true);
                $item['data_values'] = json_decode($item['data_values'], true);
            }
            
            sendResponse(['data' => $data]);
        } else {
            // Lock and SST trackers
            $customer = isset($_GET['customer']) ? $_GET['customer'] : null;
            
            if ($customer) {
                // Get specific customer data
                $stmt = $conn->prepare("SELECT * FROM $table WHERE user_id = ? AND customer_name = ?");
                $stmt->execute([$userId, $customer]);
                $result = $stmt->fetch();
                
                if ($result) {
                    $result['data'] = json_decode($result['data'], true);
                    sendResponse(['data' => $result]);
                } else {
                    sendResponse(['data' => null]);
                }
            } else {
                // Get list of customers
                $stmt = $conn->prepare("SELECT customer_name, updated_at FROM $table WHERE user_id = ? ORDER BY customer_name ASC");
                $stmt->execute([$userId]);
                $customers = $stmt->fetchAll();
                sendResponse(['customers' => $customers]);
            }
        }
    } catch(PDOException $e) {
        sendResponse(['error' => 'Failed to fetch data: ' . $e->getMessage()], 500);
    }
}

// POST - Create or update data
if ($method === 'POST') {
    $data = getJsonInput();
    
    try {
        if ($type === 'invoice') {
            validateRequired($data, ['job_id', 'job_name', 'invoice_data']);
            
            $stmt = $conn->prepare("
                INSERT INTO $table (id, user_id, job_name, invoice_data)
                VALUES (?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                job_name = VALUES(job_name),
                invoice_data = VALUES(invoice_data)
            ");
            $stmt->execute([
                $data['job_id'],
                $userId,
                $data['job_name'],
                json_encode($data['invoice_data'])
            ]);
            
            sendResponse(['success' => true]);
        } elseif ($type === 'pdf') {
            validateRequired($data, ['pdf_name']);
            
            $stmt = $conn->prepare("
                INSERT INTO $table (user_id, pdf_name, is_selected, standard_fields, custom_fields, data_values)
                VALUES (?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE
                is_selected = VALUES(is_selected),
                standard_fields = VALUES(standard_fields),
                custom_fields = VALUES(custom_fields),
                data_values = VALUES(data_values)
            ");
            $stmt->execute([
                $userId,
                $data['pdf_name'],
                $data['is_selected'] ?? false,
                json_encode($data['standard_fields'] ?? []),
                json_encode($data['custom_fields'] ?? []),
                json_encode($data['data_values'] ?? [])
            ]);
            
            sendResponse(['success' => true]);
        } else {
            validateRequired($data, ['customer_name', 'data']);
            
            $stmt = $conn->prepare("
                INSERT INTO $table (user_id, customer_name, data)
                VALUES (?, ?, ?)
                ON DUPLICATE KEY UPDATE
                data = VALUES(data)
            ");
            $stmt->execute([
                $userId,
                $data['customer_name'],
                json_encode($data['data'])
            ]);
            
            sendResponse(['success' => true]);
        }
    } catch(PDOException $e) {
        sendResponse(['error' => 'Failed to save data: ' . $e->getMessage()], 500);
    }
}

// DELETE - Delete data
if ($method === 'DELETE') {
    try {
        if ($type === 'invoice') {
            $jobId = isset($_GET['job_id']) ? $_GET['job_id'] : null;
            if (!$jobId) {
                sendResponse(['error' => 'Job ID required'], 400);
            }
            
            $stmt = $conn->prepare("DELETE FROM $table WHERE id = ? AND user_id = ?");
            $stmt->execute([$jobId, $userId]);
        } else {
            $customer = isset($_GET['customer']) ? $_GET['customer'] : null;
            if (!$customer) {
                sendResponse(['error' => 'Customer name required'], 400);
            }
            
            $stmt = $conn->prepare("DELETE FROM $table WHERE user_id = ? AND customer_name = ?");
            $stmt->execute([$userId, $customer]);
        }
        
        sendResponse(['success' => true]);
    } catch(PDOException $e) {
        sendResponse(['error' => 'Failed to delete data: ' . $e->getMessage()], 500);
    }
}

sendResponse(['error' => 'Invalid request method'], 405);
?>

