<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

if (!isset($_SESSION['user']) || $_SESSION['user']['role'] !== 'admin') {
    echo json_encode(['success' => false, 'message' => 'Bạn không có quyền thực hiện']);
    exit;
}

$conn = new mysqli('localhost', 'root', '', 'velus_fashion');
if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$name = $data['name'] ?? '';
$category = $data['category'] ?? '';
$subcategory = $data['subcategory'] ?? '';
$price = (int)($data['price'] ?? 0);
$old_price = !empty($data['old_price']) ? (int)$data['old_price'] : null;
$image = $data['image'] ?? '';
$description = $data['description'] ?? '';

if (empty($name) || empty($category) || empty($subcategory) || $price <= 0) {
    echo json_encode(['success' => false, 'message' => 'Vui lòng điền đầy đủ thông tin']);
    exit;
}

$stmt = $conn->prepare("INSERT INTO products (name, category, subcategory, price, old_price, image, description) VALUES (?, ?, ?, ?, ?, ?, ?)");
$stmt->bind_param("sssiiss", $name, $category, $subcategory, $price, $old_price, $image, $description);

if ($stmt->execute()) {
    echo json_encode(['success' => true, 'id' => $conn->insert_id]);
} else {
    echo json_encode(['success' => false, 'message' => 'Thêm sản phẩm thất bại']);
}
$conn->close();
?>