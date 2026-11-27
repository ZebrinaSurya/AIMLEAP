# LeadFlow — WordPress + React Lead Management System

An enterprise-grade, production-minded headless Lead Management Dashboard utilizing **WordPress** as the backend CMS & REST API engine and **React** (with TypeScript and Tailwind CSS) as the frontend single-page application.

---

## Project Overview & Objective

The objective of this assignment is to build a scalable, decoupled web application where:
- **WordPress (Backend)** provides Custom Post Types (`lms_lead`, `lms_service`), custom REST API routes under `/wp-json/lead-management/v1/`, form sanitization/validation, capability-based access control, and full WordPress Admin management tools (custom columns, filters, and meta boxes).
- **React (Frontend)** provides an executive analytics dashboard, interactive lead filtering/search/sorting/pagination, lead lifecycle status updates with an activity log, service catalog management, and a public client-facing inquiry form.

---

## Architecture & Technology Stack

```
wp-react-lead-management/
├── wordpress/
│   ├── plugins/
│   │   └── lead-management-system/    # Production-ready WordPress Plugin
│   │       ├── lead-management-system.php
│   │       ├── includes/
│   │       │   ├── class-lms-cpt.php          # CPTs & Taxonomies
│   │       │   ├── class-lms-meta-boxes.php   # WP-Admin Custom Meta Boxes
│   │       │   ├── class-lms-admin.php        # Admin Columns, Filters, Menu
│   │       │   ├── class-lms-rest-api.php     # Custom REST API Controller
│   │       │   ├── class-lms-security.php     # Sanitization, Validation, CORS, Auth
│   │       │   └── class-lms-sample-data.php  # Realistic Test Data Seeder
│   │       └── README.md
│   ├── standalone-server/             # Zero-dependency PHP 8 Test Server
│   │   ├── server.php                 # Direct router implementing WP REST API spec
│   │   └── storage/database.json      # Auto-seeded persisted JSON database
│   └── docker/
│       ├── docker-compose.yml         # WordPress 6.4 + MariaDB + phpMyAdmin
│       └── README.md
├── frontend/                          # Modern React SPA Application
│   ├── src/
│   │   ├── types/index.ts             # Strict TypeScript models
│   │   ├── services/                  # API client & Mock fallback persistence
│   │   ├── context/                   # Config, Auth & Toast notification contexts
│   │   ├── components/
│   │   │   ├── layout/                # Responsive Header, Navbar & Status pills
│   │   │   ├── dashboard/             # Recharts Analytics & KPI Cards
│   │   │   ├── leads/                 # Data Table, Filters, Details & Create Modals
│   │   │   ├── services/              # Service Cards & Management Form
│   │   │   ├── public/                # Public Lead Capture Quote Form
│   │   │   ├── admin/                 # Integrated WordPress Admin Simulation
│   │   │   └── settings/              # REST API Diagnostic drawer
│   │   ├── utils/                     # Formatters, CSV exporter & Helpers
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.ts
└── README.md
```

### Backend (WordPress)
- **Language**: PHP 8.x
- **Framework**: WordPress Plugin API (`register_post_type`, `register_rest_route`, `add_meta_box`)
- **API Standard**: WordPress REST API v2 (`/wp-json/lead-management/v1/...`)
- **Security**: Strict input sanitization (`sanitize_text_field`, `sanitize_email`, `floatval`), Honeypot spam filtering, CORS handling, capability checks (`current_user_can`).

### Frontend (React)
- **Framework**: React 18 + Vite + TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Data Visualization**: Recharts (Monthly inbound bar charts, lifecycle distribution donut charts)
- **State Management**: React Context (`ConfigContext`, `ToastContext`, `AuthContext`)

---

## How to Run the Application

You can run the application in **three different modes** depending on your local environment:

### Mode 1: Instant Quick Start (Recommended for Evaluators)
> **Requires only PHP and Node.js** (Zero MySQL or Apache configuration required).

#### Option A: 1-Click Startup (Windows)
1. Double-click **`start-backend.bat`** *(starts the PHP REST API server on `http://127.0.0.1:8000`)*.
2. Double-click **`start-frontend.bat`** *(installs dependencies and starts React on `http://127.0.0.1:5173`)*.
3. Open **`http://127.0.0.1:5173/`** in your browser.

#### Option B: From the Terminal
1. **Clone the repository**:
   ```bash
   git clone https://github.com/ZebrinaSurya/AIMLEAP.git
   cd AIMLEAP
   ```

2. **Start the PHP REST API Server (Terminal 1)**:
   ```bash
   php -S 127.0.0.1:8000 server.php
   ```
   *The REST API server will start on `http://127.0.0.1:8000/wp-json/lead-management/v1/`.*

3. **Start the React Frontend (Terminal 2)**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

4. Open your browser at **`http://127.0.0.1:5173/`**.

---

### Mode 2: Full WordPress via Docker Compose
> **For evaluators with Docker Desktop installed.**

1. **Launch the Docker stack**:
   ```bash
   cd wordpress/docker
   docker compose up -d
   ```
2. Open **`http://localhost:8080`** to complete WordPress initial setup.
3. In WordPress Admin (`http://localhost:8080/wp-admin`), navigate to **Plugins** and click **Activate** under **Lead Management System (LMS)**.
4. Start the React frontend:
   ```bash
   cd frontend
   npm run dev
   ```
5. Click **API Active** pill in the top header and set the API URL to:
   `http://localhost:8080/wp-json/lead-management/v1`

---

### Mode 3: LocalWP / XAMPP / Existing WordPress
1. Copy or symlink the plugin folder:
   `wordpress/plugins/lead-management-system`
   into your WordPress `wp-content/plugins/` directory.
2. In WordPress Admin, activate **Lead Management System (LMS)**.
3. The plugin automatically registers the post types, custom columns, meta boxes, and REST API routes!

---

## Features & Walkthrough

### 1. Executive Analytics Dashboard
- **Real-Time KPIs**: Total Leads count, In-Negotiation pipeline, Converted Won deals, Total Pipeline Value ($), Conversion Rate (%).
- **Interactive Recharts Visuals**:
  - **Monthly Inbound & Conversion Trend**: Comparison bar chart of inbound leads vs. converted deals.
  - **Pipeline Lifecycle Distribution**: Donut chart color-coded to each lead status.
- **Service Demand Breakdown**: Progress bars showing top requested services.
- **Recent Inbound Activity**: Live ticker of recently received leads.

### 2. Leads Data Table & Lifecycle Management
- **Live Search**: Debounced search across contact names, emails, companies, and requested services.
- **Lifecycle Filters**: One-click filter tabs (`All`, `New`, `Contacted`, `In Progress`, `Qualified`, `Converted`, `Lost`) with count badges.
- **Service Dropdown Filter**: Filter leads by specific service offerings.
- **Multi-Criteria Sorting**: Sort by Inbound Date (Newest/Oldest), Deal Value (High to Low), or Client Name (A-Z).
- **Pagination**: Configurable items-per-page (10, 25, 50) with pagination controls and total counter (`Showing 1 to 10 of 25 leads`).
- **CSV Data Export**: Instant one-click export of current leads to `.csv`.
- **Lead Details Modal**:
  - Contact information (`mailto:` and `tel:` links).
  - One-click pipeline stage switcher.
  - Activity & Internal Notes log: view chronological timeline and post new notes with optimistic UI updates.
- **Add Lead Modal**: Staff modal with client-side validation for manual lead entry.

### 3. Service Catalog & Offerings
- Grid of service cards displaying:
  - Base pricing ($) and billing models (`Fixed`, `Monthly Retainer`, `Hourly`, `One-Time`).
  - Estimated delivery timeline.
  - Deliverables checklist.
  - Active/Inactive toggle.
  - Total associated leads counter.
- **Create & Edit Service Modal**: Add or update service pricing, category, and feature checklists.

### 4. Public Lead Capture Form (Inbound API Demo)
- Demonstrates how external websites submit leads to the WordPress REST API (`POST /wp-json/lead-management/v1/leads`).
- Features client-side validation, service selection cards, honeypot anti-spam protection, and submission confirmation.

### 5. Integrated WordPress Admin Console
- Click **WP Admin** in the header to view the built-in WordPress Admin console.
- Displays the WordPress sidebar (`lms_lead`, `lms_service`), custom list table columns, and custom meta boxes (`_lead_email`, `_lead_phone`, `_lead_status`, `_lead_notes`).

---

## WordPress REST API Reference

All endpoints are namespaced under `/wp-json/lead-management/v1/`:

| Method | Endpoint | Description | Access / Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/analytics` | Aggregated pipeline metrics, status breakdown, 30-day trends | Public / Bearer Token |
| `GET` | `/leads` | Paginated, searchable, filterable leads list (`X-WP-Total`, `X-WP-TotalPages`) | Authenticated / Demo Mode |
| `POST` | `/leads` | Create / submit new lead with validation & sanitization | Public (Honeypot protected) |
| `GET` | `/leads/{id}` | Retrieve single lead details and activity notes history | Authenticated / Demo Mode |
| `PUT/PATCH` | `/leads/{id}` | Update lead status, notes, or contact information | Authenticated / Demo Mode |
| `DELETE` | `/leads/{id}` | Trash or permanently delete lead | Administrator |
| `GET` | `/services` | Fetch all service offerings and pricing | Public |
| `POST` | `/services` | Create new service offering | Administrator |
| `PUT` | `/services/{id}` | Update existing service | Administrator |
| `DELETE` | `/services/{id}` | Delete service | Administrator |
| `POST` | `/auth/login` | Authenticate WordPress administrator credentials | Public |
| `POST` | `/seed` | Reset and re-seed database with realistic sample data | Administrator / Demo Mode |

---

## Security & Best Practices

1. **Strict Sanitization & Escaping**: All inputs are sanitized using `sanitize_text_field`, `sanitize_email`, `wp_kses_post`, and `floatval`.
2. **REST API Schema Validation**: Request arguments define `validate_callback` and `sanitize_callback`.
3. **CORS Headers**: Decoupled React frontend origins (`localhost:5173`, `localhost:3000`) are granted authenticated cross-origin access with exposed pagination headers (`X-WP-Total`, `X-WP-TotalPages`).
4. **Anti-Spam Honeypot**: Hidden `website_hp` field detects and rejects automated spam bots without CAPTCHA friction.
5. **Debounced Search**: Frontend queries debounce by 350ms to prevent redundant API queries.
6. **Graceful Fallbacks**: If the backend is temporarily offline, the frontend seamlessly operates with persistent local mock storage.

---

## Testing Verification

- **PHP Syntax**: All plugin and server files verified with `php -l` (0 errors).
- **TypeScript & Build**: Production build verified with `npm run build` (0 TypeScript errors).
- **End-to-End API**: Verified `GET /analytics`, `GET /leads`, `POST /leads`, `PUT /leads/9`, and `GET /services` via HTTP clients.
