<?php
require_once 'config.php';
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['error' => 'Unauthorized']); exit;
}

$user_id = intval($_SESSION['user_id']);
$action  = $_GET['action'] ?? 'summary';

// ── FULL DASHBOARD SUMMARY ────────────────────────────────
if ($action === 'summary') {
    // User info
    $ur = mysqli_query($conn, "SELECT name, wallet_balance FROM users WHERE user_id=$user_id");
    $user = mysqli_fetch_assoc($ur);

    // Portfolio with profit/loss
    $portfolio_sql = "
        SELECT
            p.portfolio_id,
            s.stock_id,
            s.stock_name,
            s.stock_symbol,
            s.current_price,
            s.sector,
            s.day_change,
            p.quantity,
            p.average_price,
            (p.quantity * p.average_price)  AS invested,
            (p.quantity * s.current_price)  AS current_value,
            ((s.current_price - p.average_price) * p.quantity) AS profit_loss,
            ROUND(((s.current_price - p.average_price) / p.average_price) * 100, 2) AS pnl_pct
        FROM portfolio p
        JOIN stocks s ON p.stock_id = s.stock_id
        WHERE p.user_id = $user_id
        ORDER BY current_value DESC
    ";
    $pr = mysqli_query($conn, $portfolio_sql);
    $portfolio = [];
    $total_invested = 0;
    $total_current  = 0;
    while ($row = mysqli_fetch_assoc($pr)) {
        $total_invested += floatval($row['invested']);
        $total_current  += floatval($row['current_value']);
        $portfolio[] = $row;
    }

    // Recent transactions
    $tr_sql = "
        SELECT t.*, s.stock_name, s.stock_symbol
        FROM transactions t
        JOIN stocks s ON t.stock_id = s.stock_id
        WHERE t.user_id = $user_id
        ORDER BY t.transaction_date DESC
        LIMIT 10
    ";
    $tr = mysqli_query($conn, $tr_sql);
    $transactions = [];
    while ($row = mysqli_fetch_assoc($tr)) $transactions[] = $row;

    // Top performing stocks (overall)
    $top_sql = "
        SELECT s.stock_name, s.stock_symbol, s.current_price, s.day_change, s.sector,
               COUNT(t.transaction_id) AS trade_count
        FROM stocks s
        LEFT JOIN transactions t ON s.stock_id = t.stock_id
        GROUP BY s.stock_id
        ORDER BY s.day_change DESC
        LIMIT 5
    ";
    $topr = mysqli_query($conn, $top_sql);
    $top_stocks = [];
    while ($row = mysqli_fetch_assoc($topr)) $top_stocks[] = $row;

    echo json_encode([
        'success'       => true,
        'user'          => $user,
        'portfolio'     => $portfolio,
        'transactions'  => $transactions,
        'top_stocks'    => $top_stocks,
        'summary' => [
            'total_invested'  => $total_invested,
            'total_current'   => $total_current,
            'total_pnl'       => $total_current - $total_invested,
            'wallet_balance'  => floatval($user['wallet_balance']),
            'net_worth'       => $total_current + floatval($user['wallet_balance']),
        ]
    ]);
    exit;
}

// ── ALL TRANSACTIONS ──────────────────────────────────────
if ($action === 'transactions') {
    $type = $_GET['type'] ?? '';
    $clause = $type ? "AND t.transaction_type='".mysqli_real_escape_string($conn,$type)."'" : '';

    $sql = "
        SELECT t.*, s.stock_name, s.stock_symbol
        FROM transactions t
        JOIN stocks s ON t.stock_id = s.stock_id
        WHERE t.user_id = $user_id $clause
        ORDER BY t.transaction_date DESC
    ";
    $result = mysqli_query($conn, $sql);
    $rows = [];
    while ($row = mysqli_fetch_assoc($result)) $rows[] = $row;
    echo json_encode(['success' => true, 'data' => $rows]);
    exit;
}

echo json_encode(['error' => 'Unknown action']);
?>
