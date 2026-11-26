# Lead Management System (LMS) — WordPress Plugin

A headless WordPress plugin designed to turn WordPress into an enterprise-grade Lead Management backend API.

## Features
- **Custom Post Types**:
  - `lms_lead`: Contact details, status lifecycle, service association, deal value, activity notes history.
  - `lms_service`: Offerings, pricing model, active/inactive state, feature list.
- **Custom Taxonomies**:
  - `lms_service_cat`: Service categories.
  - `lms_lead_source`: Acquisition channels (Website Form, Referral, LinkedIn, etc.).
- **WP-Admin Integration**:
  - Admin Menu with Overview Dashboard, Leads, Services, and API Settings.
  - Rich custom columns on post list tables with status badges and deal values.
  - Status and service dropdown filters.
  - Custom Meta Boxes for full editing in WordPress Admin.
  - One-click Sample Data Seeder.
- **REST API Endpoints (`/wp-json/lead-management/v1`)**:
  - `GET /analytics`: Pipeline KPIs, conversion rates, 30-day trends, service distribution.
  - `GET /leads`: Paginated, searchable, multi-criteria filterable leads list.
  - `POST /leads`: Public lead submission with validation, sanitization & honeypot anti-spam.
  - `GET /leads/{id}`: Single lead with full audit trail and notes.
  - `PUT/PATCH /leads/{id}`: Live status update, note appending, value editing.
  - `DELETE /leads/{id}`: Delete lead.
  - `GET /services`: Catalog of all services.
  - `POST /services`: Admin create service.
  - `PUT /services/{id}`: Admin update service.
  - `DELETE /services/{id}`: Admin delete service.
  - `POST /auth/login`: Admin authentication.
  - `POST /seed`: Test data seeder.
- **Security & Performance**:
  - Input validation and strict sanitization on all fields.
  - CORS headers support for headless frontend origins (`localhost:5173`, `localhost:3000`).
  - Permission callbacks and capability checks.

## Installation in WordPress
1. Copy or symlink the folder `lead-management-system` into your WordPress `wp-content/plugins/` directory.
2. In WordPress Admin, go to **Plugins > Installed Plugins** and click **Activate** under "Lead Management System (LMS)".
3. The plugin will automatically register the Custom Post Types, flush rewrite rules, and seed initial test data.
4. Navigate to **Lead Management > Overview** in the WordPress sidebar to view stats and API information.
