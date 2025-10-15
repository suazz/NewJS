#!/usr/bin/env node

/**
 * Field-Tech Pro Suite - Configuration Setup Script
 * 
 * This script helps you configure the application for InfinityFree deployment
 */

const fs = require('fs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const questions = [
  {
    key: 'domain',
    question: 'Enter your InfinityFree domain (e.g., yourdomain.infinityfreeapp.com): ',
    validate: (val) => val.length > 0
  },
  {
    key: 'dbHost',
    question: 'Enter your MySQL host (e.g., sql000.epizy.com): ',
    validate: (val) => val.length > 0
  },
  {
    key: 'dbName',
    question: 'Enter your database name (e.g., epiz_12345678_fieldtech): ',
    validate: (val) => val.length > 0
  },
  {
    key: 'dbUser',
    question: 'Enter your database username (e.g., epiz_12345678): ',
    validate: (val) => val.length > 0
  },
  {
    key: 'dbPass',
    question: 'Enter your database password: ',
    validate: (val) => val.length > 0
  }
];

const config = {};
let currentQuestion = 0;

function askQuestion() {
  if (currentQuestion >= questions.length) {
    rl.close();
    generateConfig();
    return;
  }

  const q = questions[currentQuestion];
  rl.question(q.question, (answer) => {
    if (q.validate(answer)) {
      config[q.key] = answer;
      currentQuestion++;
      askQuestion();
    } else {
      console.log('Invalid input. Please try again.');
      askQuestion();
    }
  });
}

function generateConfig() {
  console.log('\n📝 Generating configuration files...\n');

  // Generate .env.production
  const envContent = `# Production Environment Variables
REACT_APP_API_URL=https://${config.domain}/api
REACT_APP_NAME=Field-Tech Pro Suite
`;

  fs.writeFileSync('.env.production', envContent);
  console.log('✅ Created .env.production');

  // Update api/config.php
  const phpConfig = `<?php
// Database Configuration for InfinityFree
// Auto-generated configuration

define('DB_HOST', '${config.dbHost}');
define('DB_NAME', '${config.dbName}');
define('DB_USER', '${config.dbUser}');
define('DB_PASS', '${config.dbPass}');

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
        return $conn;
    } catch(PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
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
`;

  fs.writeFileSync('api/config.php', phpConfig);
  console.log('✅ Updated api/config.php');

  console.log('\n✨ Configuration complete!\n');
  console.log('📋 Next steps:');
  console.log('1. Import database/schema.sql to your MySQL database');
  console.log('2. Run: npm run build');
  console.log('3. Upload build/ folder contents to htdocs/');
  console.log('4. Upload api/ folder to htdocs/api/');
  console.log('5. Upload public/.htaccess to htdocs/.htaccess');
  console.log('\n📖 See DEPLOYMENT.md for detailed instructions\n');
}

console.log('🚀 Field-Tech Pro Suite - Configuration Setup\n');
console.log('This will configure your application for InfinityFree hosting.\n');
askQuestion();

