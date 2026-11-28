# campusEvents – Campus Event Management System

> **One Campus. Every Event. One Platform.**

A comprehensive, production-grade SaaS-style web platform for end-to-end college event lifecycle management developed for the **Database Management Systems (1BCS303)** course at **BMS Institute of Technology & Management (BMSIT&M)**.

---

## 🌟 Key Features

- **Multi-Role RBAC**: Admin, Club Coordinator, and Student portals.
- **Event Lifecycle**: Draft, approval workflow, capacity capping, deadline enforcement.
- **Student Registration**: Unique cryptographic registration tokens, dynamic QR pass generation, concurrency-safe seat allocation.
- **QR-Based & Manual Attendance**: Real-time scanner with anti-duplicate validation and audit trail.
- **Automated Digital Certificates**: PDFKit landscape certificate generation with unique verification hashes and public verification endpoint.
- **Real-Time Analytics**: Built-in Recharts dashboards driven by live MySQL aggregate queries.
- **Academic DBMS Rigor**: 3NF schema, ACID transactions with row-level locking, views, stored procedures, triggers, and comprehensive SQL query catalog.

---

## 🏗️ Technology Stack

- **Frontend**: React.js 18, Vite, Tailwind CSS, Lucide React, Recharts, Axios, HTML5-QRCode
- **Backend**: Node.js, Express.js, JWT, bcryptjs, PDFKit, QRCode, express-validator
- **Database**: MySQL 8.0, mysql2 driver (strict relational integrity, views, procedures, triggers)

---

## 🚀 Quick Start Guide

### 1. Database Setup
```bash
mysql -u root -p < server/database/schema.sql
mysql -u root -p < server/database/indexes.sql
mysql -u root -p < server/database/views.sql
mysql -u root -p < server/database/procedures.sql
mysql -u root -p < server/database/triggers.sql
mysql -u root -p < server/database/seed.sql
```

### 2. Backend Server
```bash
cd server
npm install
npm start
# Runs on http://localhost:5000
```

### 3. Frontend Client
```bash
cd client
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## 📜 Documentation
Complete architectural and academic documentation available in `/docs`:
- [ER Diagram & Relational Schema](docs/ER_DIAGRAM.md)
- [Normalization up to 3NF](docs/NORMALIZATION.md)
- [Data Dictionary](docs/DATA_DICTIONARY.md)
- [SQL Queries & Analytics](docs/SQL_QUERIES.md)
- [Comprehensive Project Report](docs/PROJECT_REPORT.md)
