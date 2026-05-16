<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']); exit;
}

$action = $_GET['action'] ?? $_POST['action'] ?? 'list';

// ── LIST ALL STOCKS ───────────────────────────────────────
if ($action === 'list') {
    $search = trim($_GET['search'] ?? '');
    $sector = trim($_GET['sector'] ?? '');

    $where = [];
    if ($search) {
        $s = mysqli_real_escape_string($conn, $search);
        $where[] = "(stock_name LIKE '%$s%' OR stock_symbol LIKE '%$s%')";
    }
    if ($sector) {
        $sec = mysqli_real_escape_string($conn, $sector);
        $where[] = "sector = '$sec'";
    }

    $clause = $where ? 'WHERE ' . implode(' AND ', $where) : '';
    $result = mysqli_query($conn, "SELECT * FROM stocks $clause ORDER BY stock_name");

    $stocks = [];
    while ($row = mysqli_fetch_assoc($result)) {
        $stocks[] = $row;
    }
    echo json_encode(['success' => true, 'data' => $stocks]);
    exit;
}

// ── UPDATE PRICE (admin-like) ─────────────────────────────
if ($action === 'update_price' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $stock_id = intval($_POST['stock_id']);
    $price    = floatval($_POST['price']);

    if ($price <= 0) {
        echo json_encode(['success' => false, 'message' => 'Price must be positive.']); exit;
    }

    mysqli_query($conn, "UPDATE stocks SET current_price=$price WHERE stock_id=$stock_id");
    echo json_encode(['success' => true, 'message' => 'Price updated.']);
    exit;
}

// ── GET SECTORS ───────────────────────────────────────────
if ($action === 'sectors') {
    $result = mysqli_query($conn, "SELECT DISTINCT sector FROM stocks ORDER BY sector");
    $sectors = [];
    while ($row = mysqli_fetch_assoc($result)) $sectors[] = $row['sector'];
    echo json_encode(['success' => true, 'data' => $sectors]);
    exit;
}

echo json_encode(['error' => 'Unknown action']);
?>
