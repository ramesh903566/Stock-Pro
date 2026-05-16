# 📈 StockPro — Smart Portfolio Management System

<p align="center">
  <img src="https://img.shields.io/badge/PHP-8.x-777BB4?logo=php&logoColor=white" alt="PHP">
  <img src="https://img.shields.io/badge/MySQL-MariaDB-4479A1?logo=mysql&logoColor=white" alt="MySQL">
  <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/License-MIT-green" alt="License">
</p>

A full-stack stock trading simulator with a dark terminal-inspired UI. Practice buying and selling Indian stocks with a virtual ₹1,00,000 wallet, track your portfolio performance, and learn investment fundamentals — all without risking real money.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 **Secure Auth** | Registration & login with bcrypt password hashing |
| 💰 **Virtual Wallet** | ₹1,00,000 starting balance for paper trading |
| 📊 **Live Dashboard** | Portfolio summary, P&L tracking, net worth |
| 📈 **Stock Market** | Browse 10 pre-loaded Indian stocks (NSE) |
| 🔍 **Search & Filter** | Find stocks by name, symbol, or sector |
| 🛒 **Buy & Sell** | Trade stocks via an intuitive modal interface |
| 📋 **Transaction History** | Complete trade log with BUY/SELL filters |
| 🏆 **Top Movers** | Daily gainers and losers at a glance |
| 🌙 **Dark Terminal UI** | Premium dark theme with JetBrains Mono font |
| 📱 **Responsive** | Works on desktop, tablet, and mobile |

---

## 🖥️ Screenshots

### Login Page
- Glassmorphism design with animated floating particles
- Tab-based Login/Register forms
- Password visibility toggle
- Click-to-fill demo credentials

### Dashboard
- Summary cards: Wallet, Invested, Current Value, P&L, Net Worth
- Portfolio holdings table with per-stock P&L
- Recent transactions & Top movers

---

## 🚀 Quick Start

### Prerequisites
- **PHP 8.x** (or XAMPP/MAMP which includes it)
- **MySQL / MariaDB**
- A web browser

### Option 1: Using XAMPP (Recommended for beginners)

1. **Download XAMPP** from [apachefriends.org](https://www.apachefriends.org/)
2. **Copy project** into `htdocs/`:
   ```bash
   cp -r stock_project/ /path/to/xampp/htdocs/
   ```
3. **Start XAMPP** — enable Apache & MySQL
4. **Create the database:**
   - Open `http://localhost/phpmyadmin`
   - Create database: `stock_portfolio_db`
   - Go to SQL tab → paste contents of `database/schema.sql` → click **Go**
5. **Open the app:** `http://localhost/stock_project/index.html`

### Option 2: PHP Built-in Server

```bash
# Clone the repo
git clone https://github.com/ramesh903566/Stock-Pro.git
cd Stock-Pro

# Create the database (requires MySQL running)
mysql -u root < database/schema.sql

# Start PHP dev server
php -S localhost:8000

# Open http://localhost:8000
```

### Demo Login
| Field | Value |
|-------|-------|
| Email | `demo@example.com` |
| Password | `password` |

Or click the demo credentials on the login page to auto-fill!

---

## 📂 Project Structure

```
stock_project/
├── index.html              ← Login / Register page (glassmorphism UI)
├── dashboard.html          ← Main app (Dashboard, Stocks, Transactions)
├── css/
│   └── style.css           ← Full design system (dark terminal theme)
├── js/
│   └── app.js              ← Frontend logic (navigation, trade modal, API calls)
├── php/
│   ├── config.php          ← Database connection & session setup
│   ├── auth.php            ← Login / Register / Logout endpoints
│   ├── stocks.php          ← Stock listing, search, sector filter
│   ├── trade.php           ← Buy & Sell execution logic
│   └── dashboard.php       ← Portfolio summary & transaction data
├── database/
│   └── schema.sql          ← Database schema + seed data (10 stocks + demo user)
├── testsprite_tests/       ← Automated test results
└── README.md
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | HTML5, CSS3 (custom dark theme), Vanilla JavaScript (ES6+) |
| **Backend** | PHP 8.x (procedural) |
| **Database** | MySQL / MariaDB |
| **Fonts** | JetBrains Mono (code), Syne (headings) — via Google Fonts |
| **Auth** | PHP `password_hash()` / `password_verify()` (bcrypt) |

---

## 🗃️ Database Schema

```
┌──────────┐    ┌───────────┐    ┌──────────────┐
│  users   │    │  stocks   │    │ transactions │
├──────────┤    ├───────────┤    ├──────────────┤
│ user_id  │←┐  │ stock_id  │←┐  │ trans_id     │
│ name     │ │  │ name      │ │  │ user_id  ───→│
│ email    │ │  │ symbol    │ │  │ stock_id ───→│
│ password │ │  │ price     │ │  │ type (B/S)   │
│ wallet   │ │  │ sector    │ │  │ quantity     │
│ created  │ │  │ day_chg   │ │  │ price        │
└──────────┘ │  └───────────┘ │  │ total        │
             │                │  │ date         │
             │  ┌───────────┐ │  └──────────────┘
             └──│ portfolio │─┘
                ├───────────┤
                │ port_id   │
                │ user_id   │
                │ stock_id  │
                │ quantity  │
                │ avg_price │
                └───────────┘
```

---

## 🧪 Testing

This project uses [TestSprite](https://testsprite.com/) for automated E2E testing.

```bash
# Tests are run via TestSprite MCP
# See testsprite_tests/testsprite-mcp-test-report.md for latest results
```

**Latest Test Results:** 30 test cases covering authentication, trading, navigation, and search/filter functionality.

---

## 📝 Key Concepts (For Learning)

| Concept | How It's Used |
|---------|--------------|
| **Relational Database** | Tables connected via Foreign Keys (user → portfolio → stocks) |
| **CRUD Operations** | CREATE (register), READ (dashboard), UPDATE (buy/sell), DELETE (sell all) |
| **SQL Joins** | Portfolio query joins `users`, `portfolio`, and `stocks` tables |
| **Normalization** | Data split into focused tables to avoid redundancy |
| **Transaction Management** | Buy/sell atomically updates portfolio + wallet |
| **Data Integrity** | Foreign Key constraints + UNIQUE keys prevent bad data |
| **Aggregate Functions** | SUM, COUNT, ROUND used in analytics queries |
| **Password Security** | bcrypt hashing — never stores plaintext passwords |

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| Blank page | Ensure Apache & MySQL are running |
| Database error | Run `database/schema.sql` in phpMyAdmin |
| Login fails | Re-run schema.sql to recreate the demo user |
| Permission error | Ensure project is inside `htdocs/` directory |
| "Network error" on login | Check that PHP server and MySQL are both running |

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Built with ☕ and 📊 — <strong>StockPro</strong>
</p>
