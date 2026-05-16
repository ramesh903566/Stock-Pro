<?php
require_once 'config.php';
header('Content-Type: application/json');

$action = $_POST['action'] ?? '';

// ── REGISTER ──────────────────────────────────────────────
if ($action === 'register') {
    $name   = trim($_POST['name'] ?? '');
    $email  = trim($_POST['email'] ?? '');
    $pass   = $_POST['password'] ?? '';

    if (!$name || !$email || !$pass) {
        echo json_encode(['success' => false, 'message' => 'All fields are required.']);
        exit;
    }

    // Check duplicate email
    $check = mysqli_query($conn, "SELECT user_id FROM users WHERE email='".mysqli_real_escape_string($conn,$email)."'");
    if (mysqli_num_rows($check) > 0) {
        echo json_encode(['success' => false, 'message' => 'Email already registered.']);
        exit;
    }

    $hashed = password_hash($pass, PASSWORD_DEFAULT);
    $esc_name  = mysqli_real_escape_string($conn, $name);
    $esc_email = mysqli_real_escape_string($conn, $email);

    $sql = "INSERT INTO users (name, email, password, wallet_balance)
            VALUES ('$esc_name', '$esc_email', '$hashed', 100000.00)";

    if (mysqli_query($conn, $sql)) {
        echo json_encode(['success' => true, 'message' => 'Account created! You can now login.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Registration failed. Try again.']);
    }
    exit;
}

// ── LOGIN ─────────────────────────────────────────────────
if ($action === 'login') {
    $email = trim($_POST['email'] ?? '');
    $pass  = $_POST['password'] ?? '';

    $esc_email = mysqli_real_escape_string($conn, $email);
    $result = mysqli_query($conn, "SELECT * FROM users WHERE email='$esc_email'");

    if ($row = mysqli_fetch_assoc($result)) {
        if (password_verify($pass, $row['password'])) {
            $_SESSION['user_id']   = $row['user_id'];
            $_SESSION['user_name'] = $row['name'];
            echo json_encode(['success' => true, 'name' => $row['name']]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Wrong password.']);
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Email not found.']);
    }
    exit;
}

// ── LOGOUT ────────────────────────────────────────────────
if ($action === 'logout') {
    session_destroy();
    echo json_encode(['success' => true]);
    exit;
}

echo json_encode(['success' => false, 'message' => 'Invalid action.']);
?>
