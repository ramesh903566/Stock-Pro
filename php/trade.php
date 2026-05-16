<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']); exit;
}

$user_id = intval($_SESSION['user_id']);
$action  = $_POST['action'] ?? '';

// ── BUY STOCK ─────────────────────────────────────────────
if ($action === 'buy') {
    $stock_id = intval($_POST['stock_id']);
    $quantity = intval($_POST['quantity']);

    if ($quantity <= 0) {
        echo json_encode(['success' => false, 'message' => 'Quantity must be at least 1.']); exit;
    }

    // Get stock price
    $sr = mysqli_query($conn, "SELECT * FROM stocks WHERE stock_id=$stock_id");
    $stock = mysqli_fetch_assoc($sr);
    if (!$stock) { echo json_encode(['success' => false, 'message' => 'Stock not found.']); exit; }

    $price  = floatval($stock['current_price']);
    $total  = $price * $quantity;

    // Get wallet
    $ur = mysqli_query($conn, "SELECT wallet_balance FROM users WHERE user_id=$user_id");
    $user = mysqli_fetch_assoc($ur);
    $wallet = floatval($user['wallet_balance']);

    if ($wallet < $total) {
        echo json_encode(['success' => false, 'message' => "Insufficient balance. Need ₹".number_format($total,2).", have ₹".number_format($wallet,2)]);
        exit;
    }

    // Deduct wallet
    mysqli_query($conn, "UPDATE users SET wallet_balance = wallet_balance - $total WHERE user_id=$user_id");

    // Upsert portfolio (update average price if already held)
    $pr = mysqli_query($conn, "SELECT * FROM portfolio WHERE user_id=$user_id AND stock_id=$stock_id");
    if ($existing = mysqli_fetch_assoc($pr)) {
        $old_qty   = intval($existing['quantity']);
        $old_avg   = floatval($existing['average_price']);
        $new_qty   = $old_qty + $quantity;
        $new_avg   = (($old_avg * $old_qty) + ($price * $quantity)) / $new_qty;
        mysqli_query($conn,
            "UPDATE portfolio SET quantity=$new_qty, average_price=$new_avg
             WHERE user_id=$user_id AND stock_id=$stock_id"
        );
    } else {
        mysqli_query($conn,
            "INSERT INTO portfolio (user_id, stock_id, quantity, average_price)
             VALUES ($user_id, $stock_id, $quantity, $price)"
        );
    }

    // Log transaction
    mysqli_query($conn,
        "INSERT INTO transactions (user_id, stock_id, transaction_type, quantity, price, total_amount, transaction_date)
         VALUES ($user_id, $stock_id, 'BUY', $quantity, $price, $total, NOW())"
    );

    echo json_encode(['success' => true, 'message' => "Bought $quantity shares of {$stock['stock_symbol']} for ₹".number_format($total,2)]);
    exit;
}

// ── SELL STOCK ────────────────────────────────────────────
if ($action === 'sell') {
    $stock_id = intval($_POST['stock_id']);
    $quantity = intval($_POST['quantity']);

    if ($quantity <= 0) {
        echo json_encode(['success' => false, 'message' => 'Quantity must be at least 1.']); exit;
    }

    // Check holding
    $pr = mysqli_query($conn, "SELECT * FROM portfolio WHERE user_id=$user_id AND stock_id=$stock_id");
    $holding = mysqli_fetch_assoc($pr);
    if (!$holding || intval($holding['quantity']) < $quantity) {
        echo json_encode(['success' => false, 'message' => 'Not enough shares to sell.']); exit;
    }

    // Get current price
    $sr = mysqli_query($conn, "SELECT * FROM stocks WHERE stock_id=$stock_id");
    $stock = mysqli_fetch_assoc($sr);
    $price = floatval($stock['current_price']);
    $total = $price * $quantity;

    // Update portfolio
    $new_qty = intval($holding['quantity']) - $quantity;
    if ($new_qty === 0) {
        mysqli_query($conn, "DELETE FROM portfolio WHERE user_id=$user_id AND stock_id=$stock_id");
    } else {
        mysqli_query($conn, "UPDATE portfolio SET quantity=$new_qty WHERE user_id=$user_id AND stock_id=$stock_id");
    }

    // Add to wallet
    mysqli_query($conn, "UPDATE users SET wallet_balance = wallet_balance + $total WHERE user_id=$user_id");

    // Log transaction
    mysqli_query($conn,
        "INSERT INTO transactions (user_id, stock_id, transaction_type, quantity, price, total_amount, transaction_date)
         VALUES ($user_id, $stock_id, 'SELL', $quantity, $price, $total, NOW())"
    );

    echo json_encode(['success' => true, 'message' => "Sold $quantity shares of {$stock['stock_symbol']} for ₹".number_format($total,2)]);
    exit;
}

echo json_encode(['error' => 'Unknown action']);
?>
