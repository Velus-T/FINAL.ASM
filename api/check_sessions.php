<?php
session_start();
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Credentials: true');

if (isset($_SESSION['user'])) {
    echo json_encode([
        'logged_in' => true, 
        'user' => [
            'id' => $_SESSION['user']['id'],
            'name' => $_SESSION['user']['name'],
            'email' => $_SESSION['user']['email'],
            'phone' => $_SESSION['user']['phone'],
            'role' => $_SESSION['user']['role']
        ]
    ]);
} else {
    echo json_encode(['logged_in' => false]);
}
?>