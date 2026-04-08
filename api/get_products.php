<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$conn = new mysqli('localhost', 'root', '', 'velus_fashion');
if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'DB connection failed']);
    exit;
}

$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
$cat = isset($_GET['cat']) ? $_GET['cat'] : '';
$sub = isset($_GET['sub']) ? $_GET['sub'] : '';
$sale = isset($_GET['sale']) ? $_GET['sale'] : '';

if ($id > 0) {
    $stmt = $conn->prepare("SELECT * FROM products WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();
    $result = $stmt->get_result();
    $product = $result->fetch_assoc();
    echo json_encode(['success' => true, 'product' => $product]);
    $conn->close();
    exit;
}

$sql = "SELECT * FROM products WHERE 1=1";
$params = [];
$types = "";

if (!empty($cat)) {
    $sql .= " AND category = ?";
    $params[] = $cat;
    $types .= "s";
}
if (!empty($sub)) {
    $sql .= " AND subcategory = ?";
    $params[] = $sub;
    $types .= "s";
}
if ($sale == '1') {
    $sql .= " AND old_price IS NOT NULL AND old_price > 0";
}

$sql .= " ORDER BY id DESC";

$stmt = $conn->prepare($sql);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$result = $stmt->get_result();

$products = [];
while ($row = $result->fetch_assoc()) {
    $products[] = $row;
}

echo json_encode(['success' => true, 'products' => $products, 'count' => count($products)]);
$conn->close();
?>