# Docker Setup for Lead Management System (WordPress Backend)

This setup provides a fully containerized WordPress instance with MariaDB and phpMyAdmin, mounting the `lead-management-system` plugin automatically.

## Quick Start
1. Navigate to this directory:
   ```bash
   cd wordpress/docker
   ```
2. Start the containers:
   ```bash
   docker compose up -d
   ```
3. Open your browser:
   - **WordPress**: `http://localhost:8080`
   - **phpMyAdmin**: `http://localhost:8081`
4. Complete the 2-minute WordPress initial install screen.
5. In WP Admin, go to **Plugins** and activate **Lead Management System (LMS)**.
6. The REST API is immediately available at `http://localhost:8080/wp-json/lead-management/v1/`.
