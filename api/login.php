<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');

$conn = new mysqli('localhost', 'root', '', 'velus_fashion');
if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'DB connection failed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$email = $data['email'] ?? '';
$pass = $data['password'] ?? '';

if (empty($email) || empty($pass)) {
    echo json_encode(['success' => false, 'message' => 'Vui lòng nhập email và mật khẩu']);
    exit;
}

$stmt = $conn->prepare("SELECT id, name, email, phone, role FROM users WHERE email = ? AND password = ?");
$stmt->bind_param("ss", $email, $pass);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();

if ($user) {
    $_SESSION['user'] = $user;
    echo json_encode(['success' => true, 'user' => $user]);
} else {
    echo json_encode(['success' => false, 'message' => 'Sai email hoặc mật khẩu']);
}
$conn->close();
?>