/**
 * FinPulse — The Digital Architect Dashboard
 * ============================================
 * Vanilla JavaScript (ES6+) — Single Store State Management
 * RBAC (Admin / Viewer) • Data Persistence (localStorage)
 * Chart.js for Visualizations • Pub/Sub UI Updates
 */

// ─────────────────────────────────────────────────────────────
// 1. STORE — Single Source of Truth
// ─────────────────────────────────────────────────────────────

const STORAGE_KEY = 'finpulse_store_v2';

const DEFAULT_TRANSACTIONS = [
  { id: '1', description: 'Apple Store Soho',          amount: 1299.00,  type: 'expense', category: 'Technology',     date: '2023-10-24', icon: 'shopping_bag'  },
  { id: '2', description: 'Blue Hill Farm',             amount: 240.50,   type: 'expense', category: 'Food & Dining',  date: '2023-10-22', icon: 'restaurant'    },
  { id: '3', description: 'Modernist Studio Lease',     amount: 12450.00, type: 'expense', category: 'Housing & Rent', date: '2023-10-24', icon: 'architecture'  },
  { id: '4', description: 'Retainer Payment - Sky Tower',amount: 45000.00, type: 'income',  category: 'Revenue',       date: '2023-10-22', icon: 'payments'      },
  { id: '5', description: 'High-End Render Server',     amount: 8200.00,  type: 'expense', category: 'Technology',     date: '2023-10-21', icon: 'developer_board'},
  { id: '6', description: 'Capital Wharf Construction',  amount: 12450.00, type: 'expense', category: 'Housing & Rent', date: '2023-10-20', icon: 'apartment'     },
  { id: '7', description: 'Monthly Subway Pass',        amount: 127.00,   type: 'expense', category: 'Transport',      date: '2023-10-19', icon: 'commute'       },
  { id: '8', description: 'Freelance Design Project',   amount: 8500.00,  type: 'income',  category: 'Consulting',     date: '2023-10-18', icon: 'design_services'},
  { id: '9', description: 'Grocery - Whole Foods',      amount: 342.80,   type: 'expense', category: 'Food & Dining',  date: '2023-10-17', icon: 'local_grocery_store' },
  { id: '10', description: 'Netflix Annual Plan',       amount: 199.99,   type: 'expense', category: 'Entertainment',  date: '2023-10-16', icon: 'live_tv'       },
  { id: '11', description: 'Electric Bill - October',   amount: 145.60,   type: 'expense', category: 'Utilities',      date: '2023-10-15', icon: 'bolt'          },
  { id: '12', description: 'Dental Checkup',            amount: 320.00,   type: 'expense', category: 'Healthcare',     date: '2023-10-14', icon: 'health_and_safety' },
  { id: '13', description: 'Project Milestone Payment', amount: 25000.00, type: 'income',  category: 'Revenue',       date: '2023-10-13', icon: 'payments'      },
  { id: '14', description: 'Uber Rides This Week',      amount: 87.50,    type: 'expense', category: 'Transport',      date: '2023-10-12', icon: 'local_taxi'    },
  { id: '15', description: 'Spotify Premium',           amount: 14.99,    type: 'expense', category: 'Entertainment',  date: '2023-10-11', icon: 'music_note'    },
  { id: '16', description: 'Water Bill',                amount: 58.30,    type: 'expense', category: 'Utilities',      date: '2023-10-10', icon: 'water_drop'    },
  { id: '17', description: 'Client Dinner - Ritz',      amount: 485.00,   type: 'expense', category: 'Food & Dining',  date: '2023-10-09', icon: 'restaurant'    },
  { id: '18', description: 'AWS Hosting (Monthly)',      amount: 420.00,   type: 'expense', category: 'Technology',     date: '2023-10-08', icon: 'cloud'         },
  { id: '19', description: 'Gym Membership',            amount: 89.99,    type: 'expense', category: 'Healthcare',     date: '2023-10-07', icon: 'fitness_center' },
  { id: '20', description: 'Parking - Office Complex',  amount: 200.00,   type: 'expense', category: 'Transport',      date: '2023-10-06', icon: 'local_parking'  },
];

// Monthly historical balance data for charts
const BALANCE_HISTORY = {
  '6m': {
    labels: ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
    data:   [98000, 105000, 112000, 118000, 130000, 142580],
  },
  '1y': {
    labels: ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
    data:   [72000, 78000, 85000, 88000, 92000, 95000, 98000, 105000, 112000, 118000, 130000, 142580],
  },
};

function createDefaultStore() {
  return {
    userRole: 'Admin',        // 'Admin' | 'Viewer'
    currentView: 'dashboard', // 'dashboard' | 'transactions' | 'insights'
    transactions: [...DEFAULT_TRANSACTIONS],
    ui: {
      searchQuery: '',
      categoryFilter: 'all',
      sortBy: 'date-desc',
      currentPage: 1,
      pageSize: 8,
      chartRange: '6m',
    },
    nextId: 21,
  };
}

// Load from localStorage or create default
function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Ensure defaults for any missing keys
      return { ...createDefaultStore(), ...parsed };
    }
  } catch (e) {
    console.warn('Failed to load store from localStorage:', e);
  }
  return createDefaultStore();
}

function saveStore() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch (e) {
    console.warn('Failed to save store:', e);
  }
}

let store = loadStore();


// ─────────────────────────────────────────────────────────────
// 2. PUB/SUB — Simple Event System
// ─────────────────────────────────────────────────────────────

const listeners = new Set();

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function dispatch(action, payload) {
  // Apply mutation
  switch (action) {
    case 'SET_VIEW':
      store.currentView = payload;
      break;
    case 'SET_ROLE':
      store.userRole = payload;
      break;
    case 'ADD_TRANSACTION':
      store.transactions.unshift({ ...payload, id: String(store.nextId++) });
      break;
    case 'UPDATE_TRANSACTION': {
      const idx = store.transactions.findIndex(t => t.id === payload.id);
      if (idx !== -1) store.transactions[idx] = { ...store.transactions[idx], ...payload };
      break;
    }
    case 'DELETE_TRANSACTION':
      store.transactions = store.transactions.filter(t => t.id !== payload);
      break;
    case 'SET_SEARCH':
      store.ui.searchQuery = payload;
      store.ui.currentPage = 1;
      break;
    case 'SET_CATEGORY_FILTER':
      store.ui.categoryFilter = payload;
      store.ui.currentPage = 1;
      break;
    case 'SET_SORT':
      store.ui.sortBy = payload;
      store.ui.currentPage = 1;
      break;
    case 'SET_PAGE':
      store.ui.currentPage = payload;
      break;
    case 'SET_CHART_RANGE':
      store.ui.chartRange = payload;
      break;
  }
  saveStore();
  updateUI();
}

function updateUI() {
  listeners.forEach(fn => fn(store));
}


// ─────────────────────────────────────────────────────────────
// 2b. THEME MANAGEMENT
// ─────────────────────────────────────────────────────────────

function getPreferredTheme() {
  const saved = localStorage.getItem('finpulse_theme');
  if (saved) return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('finpulse_theme', theme);

  // Update toggle icon
  const icon = document.querySelector('#btnThemeToggle .material-symbols-outlined');
  if (icon) {
    icon.textContent = theme === 'dark' ? 'light_mode' : 'dark_mode';
    icon.style.transform = 'rotate(360deg)';
    setTimeout(() => { icon.style.transform = ''; }, 350);
  }

  // Recreate charts with correct colors
  recreateChartsForTheme();
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  setTheme(current === 'dark' ? 'light' : 'dark');
}

function isDark() {
  return document.documentElement.getAttribute('data-theme') === 'dark';
}

function getChartColors() {
  const dark = isDark();
  return {
    primaryLine: dark ? '#83d4c5' : '#00352e',
    gradientTop: dark ? 'rgba(131, 212, 197, 0.25)' : 'rgba(0, 53, 46, 0.25)',
    gradientBottom: dark ? 'rgba(131, 212, 197, 0.0)' : 'rgba(0, 53, 46, 0.0)',
    pointHoverBg: dark ? '#83d4c5' : '#00352e',
    pointHoverBorder: dark ? '#191d21' : '#fff',
    tooltipBg: dark ? '#2c3038' : '#2e3132',
    tooltipColor: dark ? '#e3e4e5' : '#f0f1f2',
    gridColor: dark ? 'rgba(58, 64, 72, 0.3)' : 'rgba(191, 201, 197, 0.2)',
    tickColor: dark ? '#9a9fa8' : '#404946',
    tickColorSecondary: dark ? '#8e939b' : '#707976',
    donutColors: dark
      ? ['#83d4c5', '#e8a994', '#2a3d47', '#3a4048']
      : ['#00352e', '#673727', '#cfe6f2', '#e1e3e4'],
    projectedLine: dark ? '#3a4048' : '#bfc9c5',
    allocationGradientTop: dark ? 'rgba(131, 212, 197, 0.15)' : 'rgba(0, 53, 46, 0.15)',
    allocationGradientBottom: dark ? 'rgba(131, 212, 197, 0.0)' : 'rgba(0, 53, 46, 0.0)',
  };
}

function recreateChartsForTheme() {
  // Destroy all chart instances and recreate them
  if (balanceChartInstance) {
    balanceChartInstance.destroy();
    balanceChartInstance = null;
  }
  if (spendingChartInstance) {
    spendingChartInstance.destroy();
    spendingChartInstance = null;
  }
  if (allocationChartInstance) {
    allocationChartInstance.destroy();
    allocationChartInstance = null;
  }
  renderBalanceChart();
  renderSpendingDonut();
  if (store.currentView === 'insights') {
    renderAllocationChart();
  }
}


// ─────────────────────────────────────────────────────────────
// 3. UTILITY FUNCTIONS
// ─────────────────────────────────────────────────────────────

function formatCurrency(n) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(n);
}

function formatCurrencyShort(n) {
  if (n >= 1000) return '$' + (n / 1000).toFixed(1) + 'k';
  return formatCurrency(n);
}

function formatDate(dateStr) {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).toUpperCase();
}

function generateId() {
  return Math.random().toString(36).substring(2, 15);
}

// Aggregate calculations
function calcTotals(transactions) {
  let income = 0;
  let expenses = 0;
  transactions.forEach(t => {
    if (t.type === 'income') income += t.amount;
    else expenses += t.amount;
  });
  return { income, expenses, balance: income - expenses };
}

function calcCategoryBreakdown(transactions) {
  const map = {};
  transactions.filter(t => t.type === 'expense').forEach(t => {
    map[t.category] = (map[t.category] || 0) + t.amount;
  });
  // Sort by amount descending
  return Object.entries(map)
    .sort(([, a], [, b]) => b - a)
    .map(([category, amount]) => ({ category, amount }));
}

function getHighestSpendingCategory(transactions) {
  const breakdown = calcCategoryBreakdown(transactions);
  return breakdown.length > 0 ? breakdown[0] : { category: '—', amount: 0 };
}

function calcMonthOverMonthTrend(transactions) {
  // Simplified: compare first half vs second half of data
  const sorted = [...transactions].sort((a, b) => new Date(a.date) - new Date(b.date));
  const mid = Math.floor(sorted.length / 2);
  const firstHalf = sorted.slice(0, mid).reduce((s, t) => s + (t.type === 'expense' ? t.amount : 0), 0);
  const secondHalf = sorted.slice(mid).reduce((s, t) => s + (t.type === 'expense' ? t.amount : 0), 0);
  if (firstHalf === 0) return 0;
  return ((secondHalf - firstHalf) / firstHalf * 100).toFixed(1);
}

// Filter & Sort transactions
function getFilteredTransactions() {
  let data = [...store.transactions];

  // Search filter
  if (store.ui.searchQuery) {
    const q = store.ui.searchQuery.toLowerCase();
    data = data.filter(t =>
      t.description.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q)
    );
  }

  // Category filter
  if (store.ui.categoryFilter !== 'all') {
    data = data.filter(t => t.category === store.ui.categoryFilter);
  }

  // Sort
  switch (store.ui.sortBy) {
    case 'date-desc':
      data.sort((a, b) => new Date(b.date) - new Date(a.date));
      break;
    case 'date-asc':
      data.sort((a, b) => new Date(a.date) - new Date(b.date));
      break;
    case 'amount-desc':
      data.sort((a, b) => b.amount - a.amount);
      break;
    case 'amount-asc':
      data.sort((a, b) => a.amount - b.amount);
      break;
  }

  return data;
}

function getPaginatedTransactions() {
  const filtered = getFilteredTransactions();
  const { currentPage, pageSize } = store.ui;
  const start = (currentPage - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total: filtered.length,
    start: start + 1,
    end: Math.min(start + pageSize, filtered.length),
    totalPages: Math.ceil(filtered.length / pageSize),
  };
}

function getUniqueCategories() {
  const cats = new Set(store.transactions.map(t => t.category));
  return [...cats].sort();
}

// Category to icon mapping
const CATEGORY_ICONS = {
  'Housing & Rent': 'home',
  'Food & Dining':  'restaurant',
  'Technology':     'developer_board',
  'Transport':      'commute',
  'Entertainment':  'live_tv',
  'Utilities':      'bolt',
  'Healthcare':     'health_and_safety',
  'Revenue':        'payments',
  'Consulting':     'design_services',
  'Other':          'category',
};

const CATEGORY_BG = {
  'Housing & Rent': 'var(--primary-fixed)',
  'Food & Dining':  'var(--secondary-container)',
  'Technology':     'var(--tertiary-fixed)',
  'Transport':      'var(--secondary-container)',
  'Entertainment':  'var(--tertiary-fixed)',
  'Utilities':      'var(--surface-container-highest)',
  'Healthcare':     'var(--primary-fixed)',
  'Revenue':        'var(--primary-fixed)',
  'Consulting':     'var(--secondary-container)',
  'Other':          'var(--surface-container-highest)',
};

const CATEGORY_COLOR = {
  'Housing & Rent': 'var(--primary)',
  'Food & Dining':  'var(--on-secondary-container)',
  'Technology':     'var(--on-tertiary-fixed)',
  'Transport':      'var(--on-secondary-container)',
  'Entertainment':  'var(--on-tertiary-fixed)',
  'Utilities':      'var(--on-surface)',
  'Healthcare':     'var(--primary)',
  'Revenue':        'var(--primary)',
  'Consulting':     'var(--on-secondary-container)',
  'Other':          'var(--on-surface)',
};


// ─────────────────────────────────────────────────────────────
// 4. RENDER FUNCTIONS
// ─────────────────────────────────────────────────────────────

// References
const $ = id => document.getElementById(id);

// --- 4a. Navigation ---
function renderNavigation() {
  const view = store.currentView;

  // Sidebar nav
  document.querySelectorAll('.sidebar .nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });

  // Mobile nav
  document.querySelectorAll('.mobile-nav .mobile-nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });

  // Views
  ['dashboard', 'transactions', 'insights'].forEach(v => {
    const section = $(`view-${v}`);
    if (section) section.classList.toggle('hidden', v !== view);
  });

  // Page title
  const titles = { dashboard: 'Dashboard', transactions: 'Transactions', insights: 'Insights Engine' };
  $('pageTitle').textContent = titles[view] || 'Dashboard';

  // Show "New Transaction" button in transactions/dashboard view
  const btnNew = $('btnNewTransaction');
  if (btnNew) {
    btnNew.style.display = (view === 'transactions' || view === 'dashboard') ? 'inline-flex' : 'none';
  }
}

// --- 4b. Role Management ---
function handleRoleChange(role) {
  dispatch('SET_ROLE', role);
}

function renderRole() {
  const isAdmin = store.userRole === 'Admin';
  const mainContent = $('mainContent');

  // Toggle viewer mode class
  document.body.classList.toggle('viewer-mode', !isAdmin);

  // Update indicators
  $('roleLabel').textContent = isAdmin ? 'Admin Mode' : 'Viewer Mode';
  $('sidebarRoleBadge').textContent = isAdmin ? 'Admin' : 'Viewer';

  // Role indicator icon
  $('roleIndicator').querySelector('.material-symbols-outlined').textContent =
    isAdmin ? 'admin_panel_settings' : 'visibility';

  // Show/hide admin-only elements
  document.querySelectorAll('.admin-only').forEach(el => {
    el.style.display = isAdmin ? '' : 'none';
  });

  // Disable inputs in viewer mode
  document.querySelectorAll('.filter-select, .filter-bar input').forEach(el => {
    el.disabled = !isAdmin;
    el.style.opacity = isAdmin ? '1' : '0.6';
  });
}

// --- 4c. Dashboard Summary ---
function renderDashboardSummary() {
  const totals = calcTotals(store.transactions);

  // Using a working capital starting point for display
  const baseBalance = 142580;
  const displayBalance = baseBalance + totals.income - totals.expenses;

  $('totalBalance').textContent = formatCurrency(baseBalance);
  $('totalIncome').textContent = formatCurrency(totals.income);
  $('totalExpenses').textContent = formatCurrency(totals.expenses);

  // Trends (simulated)
  $('balanceTrend').textContent = '+2.4%';
  $('incomeTrend').textContent = '+8.1%';
  const mTrend = calcMonthOverMonthTrend(store.transactions);
  const trendEl = $('expenseTrend');
  trendEl.textContent = `${parseFloat(mTrend) > 0 ? '+' : ''}${mTrend}%`;
  trendEl.className = parseFloat(mTrend) > 0 ? 'trend-down' : 'trend-up';
}

// --- 4d. Dashboard Recent Table ---
function renderDashboardTable() {
  const recent = [...store.transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const tbody = $('dashboardTableBody');
  tbody.innerHTML = recent.map(t => `
    <tr>
      <td class="td-date">${formatDate(t.date)}</td>
      <td>
        <div class="td-entity">
          <div class="td-entity-icon" style="background:${CATEGORY_BG[t.category] || 'var(--surface-container)'};color:${CATEGORY_COLOR[t.category] || 'var(--on-surface)'}">
            <span class="material-symbols-outlined">${t.icon || CATEGORY_ICONS[t.category] || 'receipt'}</span>
          </div>
          <span class="td-entity-name">${t.description}</span>
        </div>
      </td>
      <td><span class="td-category">${t.category}</span></td>
      <td class="td-amount ${t.type === 'income' ? 'income' : 'expense'}">
        ${t.type === 'income' ? '+' : ''}${formatCurrency(t.amount)}
      </td>
    </tr>
  `).join('');
}

// --- 4e. Charts ---
let balanceChartInstance = null;
let spendingChartInstance = null;
let allocationChartInstance = null;

function renderCharts() {
  renderBalanceChart();
  renderSpendingDonut();
}

function renderBalanceChart() {
  const ctx = $('balanceChart');
  if (!ctx) return;

  const range = store.ui.chartRange;
  const historyData = BALANCE_HISTORY[range];

  if (balanceChartInstance) {
    balanceChartInstance.data.labels = historyData.labels;
    balanceChartInstance.data.datasets[0].data = historyData.data;
    balanceChartInstance.update('none');
    return;
  }

  const cc = getChartColors();

  balanceChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels: historyData.labels,
      datasets: [{
        data: historyData.data,
        borderColor: cc.primaryLine,
        borderWidth: 3,
        backgroundColor: (context) => {
          const chart = context.chart;
          const { ctx: c, chartArea } = chart;
          if (!chartArea) return 'transparent';
          const gradient = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          gradient.addColorStop(0, cc.gradientTop);
          gradient.addColorStop(1, cc.gradientBottom);
          return gradient;
        },
        fill: true,
        tension: 0.4,
        pointRadius: 0,
        pointHoverRadius: 6,
        pointHoverBackgroundColor: cc.pointHoverBg,
        pointHoverBorderColor: cc.pointHoverBorder,
        pointHoverBorderWidth: 3,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        intersect: false,
        mode: 'index',
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: cc.tooltipBg,
          titleColor: cc.tooltipColor,
          bodyColor: cc.tooltipColor,
          cornerRadius: 8,
          padding: 12,
          titleFont: { family: 'Manrope', size: 12, weight: '700' },
          bodyFont: { family: 'Inter', size: 13 },
          callbacks: {
            label: ctx => formatCurrency(ctx.raw),
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: {
            font: { family: 'Inter', size: 10, weight: '700' },
            color: cc.tickColor,
            textTransform: 'uppercase',
          },
          border: { display: false },
        },
        y: {
          grid: {
            color: cc.gridColor,
            drawBorder: false,
          },
          ticks: {
            font: { family: 'Inter', size: 10 },
            color: cc.tickColorSecondary,
            callback: v => '$' + (v / 1000).toFixed(0) + 'k',
            maxTicksLimit: 5,
          },
          border: { display: false },
        },
      },
    },
  });
}

function renderSpendingDonut() {
  const ctx = $('spendingChart');
  if (!ctx) return;

  const breakdown = calcCategoryBreakdown(store.transactions);
  const top3 = breakdown.slice(0, 3);
  const othersAmount = breakdown.slice(3).reduce((s, b) => s + b.amount, 0);
  if (othersAmount > 0) {
    top3.push({ category: 'Others', amount: othersAmount });
  }

  const totalExpenses = top3.reduce((s, b) => s + b.amount, 0);
  $('donutTotal').textContent = formatCurrencyShort(totalExpenses);

  const cc = getChartColors();
  const colors = cc.donutColors;
  const categories = top3.map(b => b.category);
  const amounts = top3.map(b => b.amount);

  // Render legend
  const legendEl = $('donutLegend');
  legendEl.innerHTML = top3.map((b, i) => `
    <div class="legend-item">
      <div class="legend-item-left">
        <div class="legend-dot" style="background:${colors[i]}"></div>
        <span>${b.category}</span>
      </div>
      <span class="legend-value">${Math.round(b.amount / totalExpenses * 100)}%</span>
    </div>
  `).join('');

  if (spendingChartInstance) {
    spendingChartInstance.data.labels = categories;
    spendingChartInstance.data.datasets[0].data = amounts;
    spendingChartInstance.update('none');
    return;
  }

  spendingChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: categories,
      datasets: [{
        data: amounts,
        backgroundColor: colors,
        borderWidth: 0,
        cutout: '70%',
        borderRadius: 4,
        spacing: 2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: cc.tooltipBg,
          titleColor: cc.tooltipColor,
          bodyColor: cc.tooltipColor,
          cornerRadius: 8,
          padding: 12,
          callbacks: {
            label: ctx => `${ctx.label}: ${formatCurrency(ctx.raw)}`,
          },
        },
      },
    },
  });
}

function renderAllocationChart() {
  const ctx = $('allocationChart');
  if (!ctx) return;

  const labels = ['Week 01', 'Week 02', 'Week 03', 'Week 04'];
  const actual    = [4200, 3100, 5800, 4900];
  const projected = [3800, 3500, 4200, 5200];

  if (allocationChartInstance) {
    allocationChartInstance.update('none');
    return;
  }

  const cc = getChartColors();

  allocationChartInstance = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Actual',
          data: actual,
          borderColor: cc.primaryLine,
          borderWidth: 2,
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx: c, chartArea } = chart;
            if (!chartArea) return 'transparent';
            const gradient = c.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
            gradient.addColorStop(0, cc.allocationGradientTop);
            gradient.addColorStop(1, cc.allocationGradientBottom);
            return gradient;
          },
          fill: true,
          tension: 0.4,
          pointRadius: 0,
        },
        {
          label: 'Projected',
          data: projected,
          borderColor: cc.projectedLine,
          borderWidth: 1,
          borderDash: [6, 4],
          backgroundColor: 'transparent',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: cc.tooltipBg,
          titleColor: cc.tooltipColor,
          bodyColor: cc.tooltipColor,
          cornerRadius: 8,
          padding: 12,
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${formatCurrency(ctx.raw)}`,
          },
        },
      },
      scales: {
        x: {
          grid: {
            color: cc.gridColor,
            drawBorder: false,
          },
          ticks: {
            font: { family: 'Inter', size: 10, weight: '700' },
            color: cc.tickColor,
          },
          border: { display: false },
        },
        y: {
          grid: { display: false },
          ticks: {
            font: { family: 'Inter', size: 10 },
            color: cc.tickColorSecondary,
            callback: v => '$' + (v / 1000).toFixed(1) + 'k',
            maxTicksLimit: 4,
          },
          border: { display: false },
        },
      },
    },
  });
}


// --- 4f. Transactions View ---
function renderTransactions() {
  const paginated = getPaginatedTransactions();
  const isAdmin = store.userRole === 'Admin';

  // Populate category filter
  const catFilter = $('txCategoryFilter');
  const cats = getUniqueCategories();
  const currentVal = catFilter.value;
  catFilter.innerHTML = '<option value="all">All Categories</option>' +
    cats.map(c => `<option value="${c}" ${c === currentVal ? 'selected' : ''}>${c}</option>`).join('');

  // Render table rows
  const tbody = $('txTableBody');

  if (paginated.items.length === 0) {
    tbody.innerHTML = '';
    $('txEmptyState').classList.remove('hidden');
    $('txPagination').style.display = 'none';
    return;
  }

  $('txEmptyState').classList.add('hidden');
  $('txPagination').style.display = 'flex';

  tbody.innerHTML = paginated.items.map(t => `
    <tr data-id="${t.id}">
      <td>
        <div style="font-size:0.875rem;font-weight:500;color:var(--on-surface)">${formatDate(t.date)}</div>
      </td>
      <td>
        <div class="td-entity">
          <div class="td-entity-icon" style="background:rgba(152,210,197,0.15);color:var(--primary)">
            <span class="material-symbols-outlined">${t.icon || CATEGORY_ICONS[t.category] || 'receipt'}</span>
          </div>
          <span class="td-entity-name">${t.description}</span>
        </div>
      </td>
      <td><span class="td-category" style="background:${CATEGORY_BG[t.category] || 'var(--surface-container-highest)'};color:${CATEGORY_COLOR[t.category] || 'var(--on-surface)'}">${t.category}</span></td>
      <td>
        <div class="td-type ${t.type === 'income' ? 'type-income' : 'type-expense'}">
          <span class="material-symbols-outlined" ${t.type === 'income' ? 'style="transform:rotate(180deg)"' : ''}>arrow_outward</span>
          <span class="type-label">${t.type === 'income' ? 'Income' : 'Expense'}</span>
        </div>
      </td>
      <td class="td-amount ${t.type}">
        ${t.type === 'income' ? '+' : ''}${formatCurrency(t.amount)}
      </td>
      <td class="td-actions admin-only" ${!isAdmin ? 'style="display:none"' : ''}>
        <button onclick="openEditModal('${t.id}')" title="Edit">
          <span class="material-symbols-outlined" style="font-size:16px;">edit</span>
        </button>
        <button class="delete-btn" onclick="deleteTx('${t.id}')" title="Delete">
          <span class="material-symbols-outlined" style="font-size:16px;">delete</span>
        </button>
      </td>
    </tr>
  `).join('');

  // Pagination info
  $('txShowingStart').textContent = paginated.start;
  $('txShowingEnd').textContent = paginated.end;
  $('txShowingTotal').textContent = paginated.total.toLocaleString();

  // Pagination controls
  const pc = $('txPaginationControls');
  let pagesHtml = '';

  pagesHtml += `<button class="page-btn" ${paginated.items.length === 0 || store.ui.currentPage === 1 ? 'disabled' : ''} onclick="dispatch('SET_PAGE', ${store.ui.currentPage - 1})">
    <span class="material-symbols-outlined">chevron_left</span>
  </button>`;

  for (let i = 1; i <= Math.min(paginated.totalPages, 5); i++) {
    pagesHtml += `<button class="page-btn ${i === store.ui.currentPage ? 'active' : ''}" onclick="dispatch('SET_PAGE', ${i})">${i}</button>`;
  }

  pagesHtml += `<button class="page-btn" ${store.ui.currentPage >= paginated.totalPages ? 'disabled' : ''} onclick="dispatch('SET_PAGE', ${store.ui.currentPage + 1})">
    <span class="material-symbols-outlined">chevron_right</span>
  </button>`;

  pc.innerHTML = pagesHtml;
}

// --- 4g. Insights View ---
function renderInsights() {
  const breakdown = calcCategoryBreakdown(store.transactions);
  const top = getHighestSpendingCategory(store.transactions);
  const totalExpenses = breakdown.reduce((s, b) => s + b.amount, 0);
  const trend = calcMonthOverMonthTrend(store.transactions);

  // Hero
  $('topCategory').textContent = top.category;
  $('topCategoryAmount').textContent = formatCurrency(top.amount);
  const pct = totalExpenses > 0 ? Math.round(top.amount / totalExpenses * 100) : 0;
  $('topCategoryDesc').innerHTML = `Your ${top.category.toLowerCase()} expenditure accounts for <strong style="color:var(--primary)">${pct}%</strong> of your total monthly budget. This is currently your most volatile category.`;

  // Trend
  const trendDirection = parseFloat(trend) > 0 ? 'trending_up' : 'trending_down';
  $('topCategoryTrend').querySelector('.material-symbols-outlined').textContent = trendDirection;
  $('topCategoryTrendVal').textContent = `${parseFloat(trend) > 0 ? '+' : ''}${trend}% vs Prev`;
  $('topCategoryTrend').style.color = parseFloat(trend) > 0 ? 'var(--error)' : 'var(--primary)';

  // Velocity
  const trendNum = parseFloat(trend);
  $('velocityTitle').textContent = `Spent ${Math.abs(trendNum)}% ${trendNum > 0 ? 'more' : 'less'} than last month`;
  $('velocityBarFill').style.width = `${Math.min(Math.abs(trendNum) + 50, 100)}%`;
  $('velocityNote').textContent = `"Architect's note: ${trendNum > 0 ? 'High volume in Q3 is typical for your profile, but watch the discretionary tail.' : 'Excellent discipline. Maintain this trajectory for optimal capital preservation.'}"`;

  // Period label
  $('insightsPeriod').textContent = 'OCTOBER 2023';

  // Category distribution table
  const catTable = $('categoryTableBody');
  catTable.innerHTML = breakdown.slice(0, 5).map(b => {
    const pctAlloc = totalExpenses > 0 ? Math.round(b.amount / totalExpenses * 100) : 0;
    const icon = CATEGORY_ICONS[b.category] || 'category';
    const bg = CATEGORY_BG[b.category] || 'var(--surface-container)';
    const clr = CATEGORY_COLOR[b.category] || 'var(--on-surface)';

    // Simulated trend
    const trendVal = (Math.random() * 30 - 10).toFixed(0);
    const trendClass = parseInt(trendVal) > 0 ? 'up' : parseInt(trendVal) < 0 ? 'down' : 'stable';
    const trendIcon = parseInt(trendVal) > 0 ? 'north_east' : parseInt(trendVal) < 0 ? 'south_east' : '';
    const trendText = parseInt(trendVal) === 0 ? 'Stable' : `${trendVal > 0 ? '+' : ''}${trendVal}%`;

    return `
      <tr>
        <td>
          <div class="td-entity">
            <div class="td-entity-icon" style="background:${bg};color:${clr}">
              <span class="material-symbols-outlined" style="font-size:16px;">${icon}</span>
            </div>
            <span style="font-weight:600">${b.category}</span>
          </div>
        </td>
        <td>
          <div class="allocation-bar">
            <div class="allocation-bar-fill" style="width:${pctAlloc}%"></div>
          </div>
        </td>
        <td style="font-weight:500">${formatCurrency(b.amount)}</td>
        <td>
          <div class="td-trend ${trendClass}">
            ${trendIcon ? `<span class="material-symbols-outlined" style="font-size:14px;">${trendIcon}</span>` : ''}
            ${trendText}
          </div>
        </td>
      </tr>
    `;
  }).join('');

  // Render allocation chart
  renderAllocationChart();
}


// ─────────────────────────────────────────────────────────────
// 5. MODAL HANDLING (Create / Edit Transaction)
// ─────────────────────────────────────────────────────────────

function openModal(transaction = null) {
  const modal = $('transactionModal');
  const form = $('transactionForm');

  // Reset form
  form.reset();
  $('txEditId').value = '';
  $('amountError').classList.add('hidden');
  $('txAmount').classList.remove('error');

  // Set default date to today
  $('txDate').value = new Date().toISOString().split('T')[0];

  // Reset type toggle
  document.querySelectorAll('#typeToggle .type-toggle-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === 'expense');
  });

  if (transaction) {
    // Edit mode
    $('modalTitle').textContent = 'Edit Entry';
    $('modalSubtitle').textContent = 'Update Transaction';
    $('btnSubmitTx').textContent = 'Update Entry';
    $('txEditId').value = transaction.id;
    $('txDescription').value = transaction.description;
    $('txAmount').value = transaction.amount;
    $('txDate').value = transaction.date;
    $('txCategoryInput').value = transaction.category;

    document.querySelectorAll('#typeToggle .type-toggle-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.type === transaction.type);
    });
  } else {
    $('modalTitle').textContent = 'Create Entry';
    $('modalSubtitle').textContent = 'New Transaction';
    $('btnSubmitTx').textContent = 'Commit Entry';
  }

  modal.classList.add('active');
  setTimeout(() => $('txDescription').focus(), 300);
}

function closeModal() {
  $('transactionModal').classList.remove('active');
}

function openEditModal(id) {
  const tx = store.transactions.find(t => t.id === id);
  if (tx) openModal(tx);
}

function deleteTx(id) {
  if (confirm('Are you sure you want to delete this transaction?')) {
    dispatch('DELETE_TRANSACTION', id);
    showToast('Transaction deleted');
  }
}

function showToast(message) {
  const container = $('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3100);
}


// ─────────────────────────────────────────────────────────────
// 6. EVENT BINDING
// ─────────────────────────────────────────────────────────────

function bindEvents() {
  // Navigation — Sidebar
  document.querySelectorAll('.sidebar .nav-item').forEach(el => {
    el.addEventListener('click', () => {
      dispatch('SET_VIEW', el.dataset.view);
      // Close mobile sidebar
      $('sidebar').classList.remove('open');
      $('sidebarOverlay').classList.remove('active');
    });
  });

  // Navigation — Mobile
  document.querySelectorAll('.mobile-nav .mobile-nav-item').forEach(el => {
    el.addEventListener('click', () => {
      dispatch('SET_VIEW', el.dataset.view);
    });
  });

  // View All → switch to transactions
  $('btnViewAll').addEventListener('click', () => {
    dispatch('SET_VIEW', 'transactions');
  });

  // Role Switch
  $('btnSwitchRole').addEventListener('click', () => {
    const newRole = store.userRole === 'Admin' ? 'Viewer' : 'Admin';
    handleRoleChange(newRole);
    showToast(`Switched to ${newRole} mode`);
  });

  // New Transaction buttons
  $('btnNewTransaction').addEventListener('click', () => openModal());
  $('btnFab').addEventListener('click', () => openModal());

  // Modal close
  $('btnCloseModal').addEventListener('click', closeModal);
  $('btnCancelModal').addEventListener('click', closeModal);
  $('transactionModal').addEventListener('click', (e) => {
    if (e.target === $('transactionModal')) closeModal();
  });

  // Escape to close modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Type toggle in form
  document.querySelectorAll('#typeToggle .type-toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#typeToggle .type-toggle-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Transaction form submit
  $('transactionForm').addEventListener('submit', (e) => {
    e.preventDefault();

    const description = $('txDescription').value.trim();
    const amount = parseFloat($('txAmount').value);
    const date = $('txDate').value;
    const category = $('txCategoryInput').value;
    const type = document.querySelector('#typeToggle .type-toggle-btn.active').dataset.type;
    const editId = $('txEditId').value;

    // Validation
    if (!description || isNaN(amount) || amount <= 0 || !date) {
      if (isNaN(amount) || amount <= 0) {
        $('amountError').classList.remove('hidden');
        $('txAmount').classList.add('error');
      }
      return;
    }

    const icon = CATEGORY_ICONS[category] || 'receipt';

    if (editId) {
      dispatch('UPDATE_TRANSACTION', { id: editId, description, amount, date, category, type, icon });
      showToast('Transaction updated');
    } else {
      dispatch('ADD_TRANSACTION', { description, amount, date, category, type, icon });
      showToast('Transaction committed');
    }

    closeModal();
  });

  // Amount field validation clear
  $('txAmount').addEventListener('input', () => {
    $('amountError').classList.add('hidden');
    $('txAmount').classList.remove('error');
  });

  // Search
  $('txSearch').addEventListener('input', (e) => {
    dispatch('SET_SEARCH', e.target.value);
  });

  // Category filter
  $('txCategoryFilter').addEventListener('change', (e) => {
    dispatch('SET_CATEGORY_FILTER', e.target.value);
  });

  // Sort
  $('txSortBy').addEventListener('change', (e) => {
    dispatch('SET_SORT', e.target.value);
  });

  // Clear filters
  $('btnClearFilters').addEventListener('click', () => {
    $('txSearch').value = '';
    $('txCategoryFilter').value = 'all';
    $('txSortBy').value = 'date-desc';
    dispatch('SET_SEARCH', '');
    dispatch('SET_CATEGORY_FILTER', 'all');
    dispatch('SET_SORT', 'date-desc');
  });

  // Chart range toggle
  document.querySelectorAll('.time-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.time-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      dispatch('SET_CHART_RANGE', pill.dataset.range);
    });
  });

  // Mobile menu toggle
  $('menuToggle').addEventListener('click', () => {
    $('sidebar').classList.toggle('open');
    $('sidebarOverlay').classList.toggle('active');
  });

  $('sidebarOverlay').addEventListener('click', () => {
    $('sidebar').classList.remove('open');
    $('sidebarOverlay').classList.remove('active');
  });

  // Theme toggle
  $('btnThemeToggle').addEventListener('click', toggleTheme);

  // Apply recommendation button
  $('btnApplyRecommendation').addEventListener('click', () => {
    showToast('Recommendation applied — projected savings: $420/mo');
  });
}


// ─────────────────────────────────────────────────────────────
// 7. MASTER UPDATE — Re-render all components
// ─────────────────────────────────────────────────────────────

subscribe((state) => {
  renderNavigation();
  renderRole();
  renderDashboardSummary();
  renderDashboardTable();
  renderCharts();
  renderTransactions();
  renderInsights();
});


// ─────────────────────────────────────────────────────────────
// 8. INITIALIZATION
// ─────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Initialize theme before rendering
  setTheme(getPreferredTheme());
  bindEvents();
  updateUI(); // Initial render
});

// Expose for inline onclick handlers
window.dispatch = dispatch;
window.openEditModal = openEditModal;
window.deleteTx = deleteTx;
