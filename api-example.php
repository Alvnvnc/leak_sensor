<?php
/**
 * Contoh API Endpoint untuk menerima data dari ESP32
 * Simpan file ini di: yourwebsite.com/api/sensor-data.php
 * 
 * Format JSON yang diterima dari ESP32:
 * {
 *   "current": 0.0123,
 *   "status": "NORMAL",
 *   "timestamp": 12345678
 * }
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // jika perlu CORS
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Baca data JSON dari request body
$json = file_get_contents('php://input');
$data = json_decode($json, true);

// Validasi data
if (!$data || !isset($data['current']) || !isset($data['status'])) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid data format'
    ]);
    exit;
}

// Ambil data
$current = floatval($data['current']);
$status = $data['status'];
$timestamp = isset($data['timestamp']) ? intval($data['timestamp']) : time() * 1000;

// Koneksi database (contoh menggunakan MySQLi)
$host = 'localhost';
$dbname = 'leak_sensor_db';
$username = 'your_username';
$password = 'your_password';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Insert ke database
    $stmt = $pdo->prepare("
        INSERT INTO sensor_data (current, status, timestamp, created_at) 
        VALUES (:current, :status, :timestamp, NOW())
    ");
    
    $stmt->execute([
        ':current' => $current,
        ':status' => $status,
        ':timestamp' => $timestamp
    ]);
    
    // Response sukses
    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Data saved successfully',
        'id' => $pdo->lastInsertId()
    ]);
    
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
}

/**
 * SQL untuk membuat tabel:
 * 
 * CREATE TABLE sensor_data (
 *     id INT AUTO_INCREMENT PRIMARY KEY,
 *     current DECIMAL(10, 6) NOT NULL,
 *     status VARCHAR(20) NOT NULL,
 *     timestamp BIGINT NOT NULL,
 *     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
 *     INDEX idx_status (status),
 *     INDEX idx_timestamp (timestamp)
 * );
 */
?>

