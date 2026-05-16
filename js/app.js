// =============================================
// app.js — Smart Stock Portfolio Frontend
// =============================================

const API = 'php/';

// ── STATE ─────────────────────────────────────────────────
let currentPage = 'dashboard';
let allStocks   = [];
let dashData    = {};

// ── INIT ──────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
    loadStocksPage();
    loadTransactions();
    setupNav();
    setupSearchBar();
    setupModalClose();
});

// ── NAVIGATION ────────────────────────────────────────────
function setupNav() {
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            switchPage(page);
        });
    });
}

function switchPage(page) {
    currentPage = page;
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    document.getElementById('page-' + page)?.classList.add('active');
    document.querySelector(`[data-page="${page}"]`)?.classList.add('active');

    if (page === 'stocks')       loadStocksPage();
    if (page === 'transactions') loadTransactions();
    if (page === 'dashboard')    loadDashboard();
}

// ── DASHBOARD ─────────────────────────────────────────────
async function loadDashboard() {
    try {
        const res  = await fetch(API + 'dashboard.php?action=summary');
        if (!res.ok) throw new Error('Server error: ' + res.status);
        const data = await res.json();
        if (!data.success) return;
        dashData = data;

        // User name
        document.getElementById('user-display-name').textContent = data.user.name;

        // Summary cards
        const s = data.summary;
        document.getElementById('card-wallet').textContent  = formatRupee(s.wallet_balance);
        document.getElementById('card-invested').textContent = formatRupee(s.total_invested);
        document.getElementById('card-current').textContent  = formatRupee(s.total_current);
        document.getElementById('card-networth').textContent = formatRupee(s.net_worth);

        const pnl = s.total_pnl;
        const pnlEl = document.getElementById('card-pnl');
        pnlEl.textContent = (pnl >= 0 ? '+' : '') + formatRupee(pnl);
        pnlEl.className = 'card-value ' + (pnl >= 0 ? 'green' : 'red');

        // Portfolio table
        renderPortfolioTable(data.portfolio);

        // Recent transactions
        renderRecentTx(data.transactions);

        // Top stocks
        renderTopStocks(data.top_stocks);

    } catch (e) {
        console.error('Dashboard load error:', e);
    }
}

function renderPortfolioTable(portfolio) {
    const tbody = document.getElementById('portfolio-tbody');
    if (!portfolio.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:32px">No holdings yet. Go buy some stocks!</td></tr>';
        return;
    }
    tbody.innerHTML = portfolio.map(h => `
        <tr>
            <td>
                <strong>${h.stock_name}</strong>
                <span class="ticker-tag">${h.stock_symbol}</span>
            </td>
            <td>${h.sector}</td>
            <td>${h.quantity}</td>
            <td>₹${fmtNum(h.average_price)}</td>
            <td>₹${fmtNum(h.current_price)}</td>
            <td>₹${fmtNum(h.current_value)}</td>
            <td class="${parseFloat(h.profit_loss) >= 0 ? 'pos' : 'neg'}">
                ${parseFloat(h.profit_loss) >= 0 ? '+' : ''}₹${fmtNum(Math.abs(h.profit_loss))}
                (${h.pnl_pct}%)
            </td>
        </tr>
    `).join('');
}

function renderRecentTx(txs) {
    const tbody = document.getElementById('recent-tx-tbody');
    if (!txs.length) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:24px">No transactions yet.</td></tr>';
        return;
    }
    tbody.innerHTML = txs.map(t => `
        <tr>
            <td>${formatDate(t.transaction_date)}</td>
            <td><strong>${t.stock_symbol}</strong></td>
            <td><span class="badge badge-${t.transaction_type.toLowerCase()}">${t.transaction_type}</span></td>
            <td>${t.quantity} @ ₹${fmtNum(t.price)}</td>
            <td>₹${fmtNum(t.total_amount)}</td>
        </tr>
    `).join('');
}

function renderTopStocks(stocks) {
    const tbody = document.getElementById('top-stocks-tbody');
    if (!stocks || !stocks.length) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:24px">No stock data available.</td></tr>';
        return;
    }
    tbody.innerHTML = stocks.map(s => `
        <tr>
            <td><strong>${s.stock_symbol}</strong></td>
            <td>${s.stock_name}</td>
            <td>${s.sector}</td>
            <td>₹${fmtNum(s.current_price)}</td>
            <td class="${parseFloat(s.day_change) >= 0 ? 'pos' : 'neg'}">
                ${parseFloat(s.day_change) >= 0 ? '+' : ''}${s.day_change}%
            </td>
        </tr>
    `).join('');
}

// ── STOCKS PAGE ───────────────────────────────────────────
async function loadStocksPage(search = '', sector = '') {
    const tbody = document.getElementById('stocks-tbody');
    tbody.innerHTML = '<tr><td colspan="6" class="loading">Loading...</td></tr>';

    try {
        const params = new URLSearchParams({ action: 'list', search, sector });
        const res    = await fetch(API + 'stocks.php?' + params);
        if (!res.ok) throw new Error('Server error: ' + res.status);
        const data   = await res.json();
        allStocks    = data.data || [];

        if (!allStocks.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="loading">No stocks found.</td></tr>';
            return;
        }

        tbody.innerHTML = allStocks.map(s => `
            <tr>
                <td><strong>${s.stock_symbol}</strong></td>
                <td>${s.stock_name}</td>
                <td>${s.sector}</td>
                <td>₹${fmtNum(s.current_price)}</td>
                <td class="${parseFloat(s.day_change) >= 0 ? 'pos' : 'neg'}">
                    ${parseFloat(s.day_change) >= 0 ? '+' : ''}${s.day_change}%
                </td>
                <td>
                    <button class="btn btn-sm btn-buy" onclick="openTradeModal(${s.stock_id},'BUY')">BUY</button>
                    &nbsp;
                    <button class="btn btn-sm btn-sell" onclick="openTradeModal(${s.stock_id},'SELL')">SELL</button>
                </td>
            </tr>
        `).join('');

        // Load sectors dropdown
        loadSectors();
    } catch (e) {
        console.error('Stocks page load error:', e);
        tbody.innerHTML = '<tr><td colspan="6" class="loading" style="color:var(--red)">Failed to load stocks. Please try again.</td></tr>';
    }
}

async function loadSectors() {
    const sel = document.getElementById('sector-filter');
    if (sel.options.length > 1) return; // already loaded
    try {
        const res  = await fetch(API + 'stocks.php?action=sectors');
        if (!res.ok) throw new Error('Server error');
        const data = await res.json();
        (data.data || []).forEach(sec => {
            const opt = document.createElement('option');
            opt.value = sec; opt.textContent = sec;
            sel.appendChild(opt);
        });
    } catch (e) {
        console.error('Sectors load error:', e);
    }
}

function setupSearchBar() {
    const searchInput = document.getElementById('stock-search');
    const sectorSel   = document.getElementById('sector-filter');
    if (!searchInput) return;

    let debounce;
    searchInput.addEventListener('input', () => {
        clearTimeout(debounce);
        debounce = setTimeout(() => {
            loadStocksPage(searchInput.value, sectorSel.value);
        }, 300);
    });

    sectorSel.addEventListener('change', () => {
        loadStocksPage(searchInput.value, sectorSel.value);
    });
}

// ── TRADE MODAL ───────────────────────────────────────────
function openTradeModal(stockId, type) {
    const stock = allStocks.find(s => parseInt(s.stock_id) === stockId);
    if (!stock) return;

    document.getElementById('modal-title').textContent  = type === 'BUY' ? '📈 Buy Stock' : '📉 Sell Stock';
    document.getElementById('modal-stock-name').textContent = `${stock.stock_name} (${stock.stock_symbol})`;
    document.getElementById('modal-price').textContent   = `₹${fmtNum(stock.current_price)}`;
    document.getElementById('modal-stock-id').value      = stockId;
    document.getElementById('modal-type').value          = type;
    document.getElementById('modal-qty').value           = '';
    document.getElementById('modal-total').textContent   = '₹0.00';
    document.getElementById('modal-msg').style.display   = 'none';

    const confirmBtn = document.getElementById('modal-confirm');
    confirmBtn.className = 'btn ' + (type === 'BUY' ? 'btn-buy' : 'btn-sell');
    confirmBtn.textContent = type === 'BUY' ? 'Confirm Buy' : 'Confirm Sell';

    document.getElementById('trade-modal').classList.add('show');
    document.getElementById('modal-qty').focus();
}

function setupModalClose() {
    document.getElementById('modal-close-btn').addEventListener('click', closeModal);
    document.getElementById('trade-modal').addEventListener('click', e => {
        if (e.target === document.getElementById('trade-modal')) closeModal();
    });

    document.getElementById('modal-qty').addEventListener('input', () => {
        const qty   = parseInt(document.getElementById('modal-qty').value) || 0;
        const price = parseFloat(document.getElementById('modal-price').textContent.replace('₹','').replace(/,/g,'')) || 0;
        document.getElementById('modal-total').textContent = '₹' + fmtNum(qty * price);
    });

    document.getElementById('modal-confirm').addEventListener('click', executeTrade);
}

function closeModal() {
    document.getElementById('trade-modal').classList.remove('show');
}

// Close modal on Escape key
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeModal();
});

async function executeTrade() {
    const stock_id = document.getElementById('modal-stock-id').value;
    const type     = document.getElementById('modal-type').value;
    const quantity = document.getElementById('modal-qty').value;
    const msgEl    = document.getElementById('modal-msg');
    const confirmBtn = document.getElementById('modal-confirm');

    if (!quantity || parseInt(quantity) <= 0) {
        showModalMsg('Enter a valid quantity.', 'error'); return;
    }

    confirmBtn.disabled = true;
    confirmBtn.textContent = 'Processing...';

    try {
        const formData = new FormData();
        formData.append('action', type.toLowerCase());
        formData.append('stock_id', stock_id);
        formData.append('quantity', quantity);

        const res  = await fetch(API + 'trade.php', { method: 'POST', body: formData });
        if (!res.ok) throw new Error('Server error: ' + res.status);
        const data = await res.json();

        if (data.success) {
            showModalMsg(data.message, 'success');
            setTimeout(() => {
                closeModal();
                loadDashboard();
                if (currentPage === 'stocks') loadStocksPage();
                if (currentPage === 'transactions') loadTransactions();
            }, 1500);
        } else {
            showModalMsg(data.message || 'Trade failed.', 'error');
        }
    } catch (err) {
        showModalMsg('Network error. Please try again.', 'error');
        console.error('Trade error:', err);
    } finally {
        confirmBtn.disabled = false;
        confirmBtn.textContent = type === 'BUY' ? 'Confirm Buy' : 'Confirm Sell';
    }
}

function showModalMsg(msg, type) {
    const el = document.getElementById('modal-msg');
    el.textContent = msg;
    el.className = 'alert alert-' + (type === 'success' ? 'success' : 'error');
    el.style.display = 'block';
}

// ── TRANSACTIONS PAGE ─────────────────────────────────────
async function loadTransactions(type = '') {
    const tbody = document.getElementById('tx-tbody');
    tbody.innerHTML = '<tr><td colspan="6" class="loading">Loading...</td></tr>';

    try {
        const params = new URLSearchParams({ action: 'transactions', type });
        const res    = await fetch(API + 'dashboard.php?' + params);
        if (!res.ok) throw new Error('Server error: ' + res.status);
        const data   = await res.json();
        const txs    = data.data || [];

        if (!txs.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="loading">No transactions found.</td></tr>';
            return;
        }

        tbody.innerHTML = txs.map(t => `
            <tr>
                <td>${t.transaction_id}</td>
                <td>${formatDate(t.transaction_date)}</td>
                <td><strong>${t.stock_symbol}</strong> — ${t.stock_name}</td>
                <td><span class="badge badge-${t.transaction_type.toLowerCase()}">${t.transaction_type}</span></td>
                <td>${t.quantity} @ ₹${fmtNum(t.price)}</td>
                <td><strong>₹${fmtNum(t.total_amount)}</strong></td>
            </tr>
        `).join('');
    } catch (e) {
        console.error('Transactions load error:', e);
        tbody.innerHTML = '<tr><td colspan="6" class="loading" style="color:var(--red)">Failed to load transactions.</td></tr>';
    }
}

// ── LOGOUT ────────────────────────────────────────────────
async function logout() {
    try {
        const fd = new FormData();
        fd.append('action', 'logout');
        await fetch(API + 'auth.php', { method: 'POST', body: fd });
    } catch (e) {
        console.error('Logout error:', e);
    } finally {
        window.location.href = 'index.html';
    }
}

// ── UTILS ─────────────────────────────────────────────────
function fmtNum(n) {
    return parseFloat(n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatRupee(n) {
    return '₹' + fmtNum(n);
}

function formatDate(dt) {
    const d = new Date(dt);
    return d.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' })
         + ' ' + d.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
}
