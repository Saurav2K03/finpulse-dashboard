# FinPulse — The Digital Architect Dashboard

> A high-performance financial dashboard built with vanilla HTML5, CSS3, and modern JavaScript (ES6+).  
> Design system powered by **Google Stitch MCP** ("Evergreen Ledger" — The Digital Architect theme).

### 🔗 **[Live Demo →](https://finpulse-dashboard.netlify.app)** &nbsp;&nbsp;|&nbsp;&nbsp; **[GitHub Repo →](https://github.com/Saurav2K03/finpulse-dashboard)**

[![Netlify Status](https://api.netlify.com/api/v1/badges/a808185a-0f08-4f5f-8ad1-f19808c8966b/deploy-status)](https://app.netlify.com/sites/finpulse-dashboard/deploys)

![Dashboard Preview](stitch-assets/screenshots/dashboard_overview.png)

**Key Features:** Dark/Light theme toggle · WCAG AA contrast compliance (≥ 4.5:1) · RBAC (Admin/Viewer) · Chart.js visualizations · localStorage persistence · Responsive design

---

## 🚀 Project Initialization

### Quick Start

1. **Clone or download** the project.
2. **Open `index.html`** in any modern browser — no build step required.
3. Alternatively, serve via any local server:

```bash
# Python
python3 -m http.server 8080

# Node.js (npx)
npx serve .

# VS Code Live Server extension
# Right-click index.html → "Open with Live Server"
```

### File Structure

```
.
├── index.html              # Single-page application entry
├── style.css               # Design system & layout (Stitch tokens)
├── app.js                  # Application logic & state management
├── README.md               # This file
└── stitch-assets/          # Downloaded Stitch MCP assets
    ├── screenshots/        # Screen design references
    │   ├── dashboard_overview.png
    │   ├── transactions_management.png
    │   ├── insights_engine.png
    │   └── new_transaction_form.png
    └── html/               # Original Stitch-generated HTML
        ├── dashboard_overview.html
        ├── transactions_management.html
        ├── insights_engine.html
        └── new_transaction_form.html
```

### External Dependencies (CDN)

| Library | Version | Purpose |
|---------|---------|---------|
| [Chart.js](https://www.chartjs.org/) | 4.4.7 | Balance trend & spending donut charts |
| [Google Fonts](https://fonts.google.com/) | — | Manrope (headlines) + Inter (body/labels) |
| [Material Symbols](https://fonts.google.com/icons) | — | Icon system (Outlined, variable weight) |

---

## 🏗️ Architecture

### Vanilla State Management (Store Pattern)

The application uses a **single Store object** as the single source of truth:

```javascript
const store = {
  userRole: 'Admin',          // RBAC: 'Admin' | 'Viewer'
  currentView: 'dashboard',   // Active view
  transactions: [...],        // All transaction data
  ui: {
    searchQuery: '',           // Live search filter
    categoryFilter: 'all',     // Category dropdown
    sortBy: 'date-desc',       // Sort strategy
    currentPage: 1,            // Pagination
    pageSize: 8,
    chartRange: '6m',          // Chart time range
  },
  nextId: 21,                  // Auto-increment ID
};
```

### Pub/Sub Reactivity

```
dispatch(action, payload) → mutate store → saveStore() → updateUI()
                                                            │
                                                            ▼
                                              All subscribed render
                                              functions execute:
                                              • renderNavigation()
                                              • renderRole()
                                              • renderDashboardSummary()
                                              • renderDashboardTable()
                                              • renderCharts()
                                              • renderTransactions()
                                              • renderInsights()
```

**Key actions:**
- `SET_VIEW` — Switch between Dashboard / Transactions / Insights
- `SET_ROLE` — Toggle between Admin and Viewer
- `ADD_TRANSACTION` — Create new transaction
- `UPDATE_TRANSACTION` — Edit existing transaction
- `DELETE_TRANSACTION` — Remove transaction
- `SET_SEARCH` / `SET_CATEGORY_FILTER` / `SET_SORT` — Filter/sort
- `SET_PAGE` — Pagination
- `SET_CHART_RANGE` — Toggle chart time range (6M / 1Y)

### Data Persistence

All state is persisted to `localStorage` under the key `finpulse_store_v2`. On page load, the store is hydrated from localStorage; if no data exists, sensible defaults with 20 sample transactions are loaded.

```javascript
// Saving
localStorage.setItem(STORAGE_KEY, JSON.stringify(store));

// Loading
const raw = localStorage.getItem(STORAGE_KEY);
const store = raw ? JSON.parse(raw) : createDefaultStore();
```

---

## 🔐 RBAC (Role-Based Access Control)

The system implements two roles via `state.userRole`:

### Admin Role
- ✅ Full CRUD access to transactions
- ✅ "New Transaction" button visible and enabled
- ✅ Edit/Delete actions visible in transaction table rows
- ✅ FAB (Floating Action Button) active
- ✅ "Apply Recommendation" in Insights is clickable
- ✅ Filters and search are fully interactive

### Viewer Role
- 🔒 All primary action buttons are **disabled** (50% opacity, pointer-events: none)
- 🔒 Admin-only elements are **hidden** (`.admin-only` class → `display: none`)
- 🔒 FAB is hidden
- 🔒 Form inputs in filter bar are disabled
- ✅ Can still navigate between views
- ✅ Can view all data read-only

### Implementation

```javascript
// Role toggle
function handleRoleChange(role) {
  dispatch('SET_ROLE', role);
}

// CSS-driven enforcement  
.viewer-mode .btn-primary:not(.btn-role) { opacity: 0.45; pointer-events: none; }
.viewer-mode .admin-only { display: none !important; }
```

---

## 🔍 Data Filtering & Search

### Live Search
- Implements real-time filtering as the user types
- Searches across `description` and `category` fields
- Uses `String.prototype.includes()` for substring matching

### Category Filter
- Dynamically populated `<select>` from unique transaction categories
- Uses `Array.prototype.filter()` for category matching

### Sorting
- **Newest First** — `Date` descending (default)
- **Oldest First** — `Date` ascending
- **Highest Amount** — `Amount` descending
- **Lowest Amount** — `Amount` ascending
- Uses `Array.prototype.sort()` with comparator functions

### Pagination
- Page size: 8 transactions per page
- Client-side pagination using `Array.prototype.slice()`
- Dynamic page button rendering

---

## 📊 Visualizations (Chart.js)

### Balance Trend (Area Chart)
- 6-month and 1-year views with time-pill toggles
- Gradient fill from `--primary` to transparent
- Custom tooltip with currency formatting

### Spending Breakdown (Donut Chart)
- Top 3 categories + "Others" aggregate
- Center label showing total expenses
- Custom legend with percentage breakdown

### Capital Allocation (Line Chart — Insights)
- Actual vs. Projected spending by week
- Dashed line for projected, solid for actual
- Gradient fill on actual data

---

## 🎨 Google Stitch MCP — Design System Integration

### Design System: "Evergreen Ledger"

The visual layer is defined by the Stitch "Evergreen Ledger" design system with the following principles:

1. **"No-Line" Rule** — No `1px solid` borders. Boundaries are defined through background color shifts between surface tokens
2. **Tonal Layering** — `surface-container-lowest` cards sit on `surface-container-low` sections for natural depth
3. **Glassmorphism** — Floating elements use `background: rgba(248, 249, 250, 0.8)` with `backdrop-filter: blur(20px)`
4. **Typography** — Manrope for headlines (editorial weight), Inter for body/data (technical precision)
5. **Ambient Shadows** — `box-shadow: 0 12px 40px 0 rgba(25, 28, 29, 0.06)` instead of drop shadows

### Applying the Design System

The CSS file (`style.css`) is structured with CSS Custom Properties that directly map to the Stitch design tokens:

```css
:root {
  --primary:                 #00352e;
  --primary-container:       #0d4d44;
  --surface:                 #f8f9fa;
  --surface-container-lowest:#ffffff;
  --surface-container-low:   #f3f4f5;
  /* ... 40+ tokens ... */
}
```

To re-apply or update the Stitch design:
1. Update the Stitch project via `mcp_StitchMCP_update_design_system`
2. Apply to screens via `mcp_StitchMCP_apply_design_system`
3. Map updated token values to CSS custom properties in `style.css`

### Stitch Project Reference

- **Project ID:** `990184925346736802`
- **Design System Asset:** `assets/0386d9a1cef744be90f517f9461d6332`
- **Screen IDs:**
  - Dashboard: `0db37b085f8e4ee69815514054a68e32`
  - Transactions: `fd6fe6105dc540f2a6407b3f364631ec`
  - Insights: `9fb07caa7fde4596acc86781e17c1f1c`
  - New Transaction Form: `67d96e5b5ca04c6d8f93f1795eba6197`

---

## 📱 Responsive Design

- **Desktop:** Full sidebar + main content layout
- **Tablet:** Collapsible sidebar, adjusted grid columns
- **Mobile:** Bottom navigation bar, hamburger menu for sidebar, stacked layouts

---

## ✅ Evaluation Checklist

| Requirement | Status |
|------------|--------|
| Single-page application | ✅ `index.html` + `style.css` + `app.js` |
| Vanilla HTML5/CSS3/JS (ES6+) | ✅ No frameworks |
| Dashboard Summary (Balance, Income, Expenses) | ✅ Aggregated from data |
| Dynamic Transaction Table | ✅ Generated from store |
| Live Search Filtering | ✅ JS array methods |
| Amount/Date Sorting | ✅ Configurable sort |
| Category Filtering | ✅ Dynamic dropdown |
| RBAC (Admin/Viewer) | ✅ Attribute toggling |
| Insights Panel | ✅ Highest category, MoM trends |
| Chart.js Visualizations | ✅ Area + Donut + Line |
| Single Store Pattern | ✅ Pub/sub with `dispatch()` |
| localStorage Persistence | ✅ `setItem`/`getItem` |
| Semantic HTML | ✅ `<main>`, `<section>`, `<nav>`, `<table>` |
| Design System (Stitch MCP) | ✅ CSS Custom Properties |
| Responsive | ✅ Mobile, tablet, desktop |

---

*Built by FinPulse × Google Stitch MCP — "The Digital Architect"*
