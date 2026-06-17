# LoomTrack — Inventory Management System

**Obeetee Pvt. Ltd. | Front-End Web Development Internship 2026**
**Mahesh Kumar Joshi · 22BCON259 · B.Tech CSE, JECRC University, Jaipur**

A full-stack inventory management dashboard built for tracking carpet
SKUs, raw material stock (Wool, Silk, Jute, Nylon, Cotton), warehouse
zones, and shipment movement.

---

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Frontend | HTML5, CSS3, Bootstrap 5, Vanilla JavaScript (ES6), Chart.js |
| Backend  | Node.js, Express |
| Database | SQLite (via Node's built-in `node:sqlite` module — zero native dependencies) |
| Hosting  | Render.com (free tier) |

---

## Project Structure

```
loomtrack/
├── backend/
│   ├── server.js              → Express app entry point
│   └── routes/
│       ├── inventory.js       → CRUD API for inventory
│       └── shipments.js       → Shipment logging API
│
├── database/
│   ├── init.js                → Creates tables + seeds data
│   ├── database.js            → Shared DB connection
│   └── loomtrack.db            → SQLite database file (generated)
│
├── frontend/
│   ├── index.html             → Dashboard page
│   ├── pages/
│   │   ├── inventory.html     → Full inventory with filters
│   │   └── shipments.html     → Shipments + activity log
│   ├── css/
│   │   ├── style.css          → Design tokens, dark theme
│   │   ├── navbar.css          → Sidebar navigation
│   │   ├── cards.css           → Stat cards, modals
│   │   └── table.css           → Data table, search, filters
│   ├── js/
│   │   ├── api.js             → All fetch() calls to backend
│   │   ├── utils.js           → Shared helper functions
│   │   ├── render.js          → DOM rendering
│   │   ├── inventory.js       → Search, sort, filter logic
│   │   ├── chart.js           → Chart.js integration
│   │   ├── form.js            → Add/Edit/Delete handlers
│   │   └── app.js             → Entry point
│   └── vendor/                → Local copies of Bootstrap & Chart.js
│
├── package.json
├── .env.example
└── README.md
```

---

## Running Locally

### Prerequisites
- **Node.js v22.5.0 or higher** (required for the built-in `node:sqlite` module)
- Check your version: `node -v`

### Setup Steps

```bash
# 1. Install dependencies (only express, cors, dotenv — lightweight!)
npm install

# 2. Create and seed the database
npm run init-db

# 3. Start the server
npm start
```

Then open **http://localhost:3000** in your browser.

### Development mode (auto-restart on file changes)
```bash
npm run dev
```

---

## API Reference

### Inventory

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/inventory` | List all items. Supports `?search=`, `?material=`, `?zone=`, `?status=` |
| GET    | `/api/inventory/stats` | Dashboard statistics |
| GET    | `/api/inventory/:id` | Get single item |
| POST   | `/api/inventory` | Create new item |
| PUT    | `/api/inventory/:id` | Update item |
| DELETE | `/api/inventory/:id` | Delete item |

### Shipments

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/shipments?limit=20` | Recent shipments |
| POST   | `/api/shipments` | Log inbound/outbound shipment (auto-updates inventory qty) |

### Activity Log

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/activity?limit=20` | Recent system activity (add/edit/delete) |

---

## Deploying to Render (Free Hosting)

1. Push this project to a GitHub repository.
2. Go to [render.com](https://render.com) and sign up (free, no credit card).
3. Click **New → Web Service** and connect your GitHub repo.
4. Configure:
   - **Build Command:** `npm install && npm run init-db`
   - **Start Command:** `npm start`
   - **Environment:** Node
5. Add environment variable: `NODE_ENV=production`
6. Click **Deploy**.

Render will give you a live URL like `https://loomtrack.onrender.com`
— this is your deployed project link for the presentation.

> **Note:** Render's free tier spins down after inactivity and the
> SQLite file resets on redeploy. For a persistent demo database,
> consider Render's free PostgreSQL add-on in a future iteration —
> documented as a "Phase 2" improvement in the project report.

---

## Database Schema

**inventory**
| Column | Type | Description |
|--------|------|-------------|
| id | TEXT (PK) | e.g. `PRD-901` |
| material | TEXT | e.g. `Persian Wool` |
| dimensions | TEXT | e.g. `8' x 10'` |
| qty | INTEGER | Current stock (rolls) |
| min_qty | INTEGER | Low-stock threshold |
| zone | TEXT | Warehouse zone code |
| supplier | TEXT | Supplier name |
| created_at / updated_at | TEXT | Timestamps |

**shipments**
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Auto-increment |
| product_id | TEXT (FK) | References inventory.id |
| type | TEXT | `inbound` or `outbound` |
| qty | INTEGER | Shipment quantity |
| note | TEXT | Optional note |
| created_at | TEXT | Timestamp |

**activity_log**
| Column | Type | Description |
|--------|------|-------------|
| id | INTEGER (PK) | Auto-increment |
| action | TEXT | `ADD`, `EDIT`, `DELETE` |
| product_id | TEXT | Related SKU |
| detail | TEXT | Description |
| created_at | TEXT | Timestamp |

---

## Features

- Real-time dashboard with live stats (total SKUs, total rolls, low stock, out of stock)
- Interactive Chart.js bar chart — inventory by material, updates live
- Full inventory page with search, status filter pills, material/zone dropdowns, column sorting
- Add / Edit / Delete stock with full client-side and server-side validation
- Shipment logging (inbound/outbound) that automatically adjusts inventory quantities
- Activity log tracking all add/edit/delete operations
- Dark industrial UI theme designed for warehouse tablet use
- Toast notifications for all user actions
