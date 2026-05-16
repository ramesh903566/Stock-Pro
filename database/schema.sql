-- =============================================
-- Smart Stock Market & Portfolio Management
-- Database: stock_portfolio_db
-- =============================================

CREATE DATABASE IF NOT EXISTS stock_portfolio_db;
USE stock_portfolio_db;

-- =============================================
-- TABLE: users
-- =============================================
CREATE TABLE IF NOT EXISTS users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    wallet_balance DECIMAL(10,2) DEFAULT 100000.00,
    created_at DATETIME DEFAULT NOW()
);

-- =============================================
-- TABLE: stocks
-- =============================================
CREATE TABLE IF NOT EXISTS stocks (
    stock_id INT PRIMARY KEY AUTO_INCREMENT,
    stock_name VARCHAR(100) NOT NULL,
    stock_symbol VARCHAR(20) UNIQUE NOT NULL,
    current_price DECIMAL(10,2) NOT NULL,
    sector VARCHAR(50),
    day_change DECIMAL(5,2) DEFAULT 0.00
);

-- =============================================
-- TABLE: portfolio
-- =============================================
CREATE TABLE IF NOT EXISTS portfolio (
    portfolio_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    stock_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    average_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (stock_id) REFERENCES stocks(stock_id) ON DELETE CASCADE,
    UNIQUE KEY unique_holding (user_id, stock_id)
);

-- =============================================
-- TABLE: transactions
-- =============================================
CREATE TABLE IF NOT EXISTS transactions (
    transaction_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    stock_id INT NOT NULL,
    transaction_type ENUM('BUY','SELL') NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    transaction_date DATETIME DEFAULT NOW(),
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (stock_id) REFERENCES stocks(stock_id) ON DELETE CASCADE
);

-- =============================================
-- SAMPLE DATA: stocks
-- =============================================
INSERT INTO stocks (stock_name, stock_symbol, current_price, sector, day_change) VALUES
('Tata Motors',        'TATAMOTORS', 950.00,  'Automobile',   2.30),
('Infosys',            'INFY',       1540.50, 'IT',          -0.80),
('Reliance Industries','RELIANCE',   2850.75, 'Energy',       1.10),
('HDFC Bank',          'HDFCBANK',   1620.00, 'Banking',     -0.45),
('Wipro',              'WIPRO',       480.25, 'IT',           0.65),
('ICICI Bank',         'ICICIBANK',   980.00, 'Banking',      1.20),
('Bajaj Finance',      'BAJFINANCE', 7200.00, 'Finance',     -1.50),
('Asian Paints',       'ASIANPAINT', 3100.00, 'Consumer',     0.90),
('Maruti Suzuki',      'MARUTI',    10800.00, 'Automobile',   0.30),
('Sun Pharma',         'SUNPHARMA',  1100.00, 'Pharma',       2.10);

-- =============================================
-- SAMPLE DATA: users (password = "password123" hashed)
-- =============================================
INSERT INTO users (name, email, password, wallet_balance) VALUES
('Demo User', 'demo@example.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 150000.00);
-- Default login: demo@example.com / password
