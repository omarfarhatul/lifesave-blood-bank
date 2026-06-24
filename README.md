# LifeSave Blood Bank Management System

LifeSave is a secure, high-craft, full-stack **Blood Donor Management System** built with **React, Node.js, Express, and MySQL**. It provides robust, role-based workflows for site members and administrators to track blood request lifecycles, coordinate donor registries, log successful saves, and search for active donors during emergencies.

---

## 🚀 Key Features

*   **🔒 Secure Authentication**: Protected corridors managed via stateful JWT tokens with safe browser local persistence and HTTP-only standards.
*   **🩺 Member Dashboard**: Quick metrics overview mapping active donor profiles, pending patient requests, and successful donations.
*   **🩸 Urgent Blood Request Dispatch**: Log, dispatch, and track active critical blood requests with status transitions (`pending`, `fulfilled`, `cancelled`).
*   **📋 Donors Directory**: Responsive tabular index of active available donors with search filters (by blood group or free text searches) and quick contact lines.
*   **📊 Administration Hub**: Interactive data visualizations (Recharts) mapping inventory distribution of blood groups, total active member list controls, and role promotion workflows.
*   **🔍 Public Donor Search**: A safe, public-facing portal allowing unauthenticated guest visitors to instantly lookup local active donors during emergency situations.

---

## 🛠️ Technology Stack

*   **Frontend**: React (with React Router DOM, Tailwind CSS for fluid responsive screens, Recharts for analytics, and Lucide icons).
*   **Backend**: Node.js, Express.js (REST API architecture with validation constraints, JWT token validation).
*   **Authentication**: JSON Web Tokens (JWT), client-side Axios Interceptors.
*   **Password Security**: Hashing via `bcryptjs` algorithms.
*   **Database**: MySQL pooling (and intelligent fallback simulation for offline/sandboxed test configurations).

---

## 🔐 Default Login Credentials

*   **Administrator**:
    *   **Email**: `admin@bloodbank.com`
    *   **Password**: `Admin@123`

---

## 🚀 Step-by-Step Installation

### 1. Clone & Setup Workspace
Unzip or check out the project code, and navigate to the directory:
```bash
cd blood-donor-system
```

### 2. Configure Environment Secrets
Create a `.env` file in the project root containing your secret tokens and database connection vectors:
```env
# Server Ingress Port
PORT=3000

# JSON Web Token Secret Key
JWT_SECRET="YourSecretJWTKeyPhraseHere"

# MySQL Database Configurations
DB_HOST="localhost"
DB_USER="root"
DB_PASSWORD="YourMySQLPassword"
DB_DATABASE="blood_donor_db"
```

### 3. Database Initialisation
Connect to your local MySQL instance and run the queries defined in `/server/database.sql`:
```bash
mysql -u root -p < server/database.sql
```
This script creates the `blood_donor_db` database and its foundational tables (`users`, `donors`, `blood_requests`, `donations`), and registers the initial default administrator.

### 4. Install Dependencies
```bash
npm install
```

### 5. Running in Development Mode
To boot up both the Express API routes and Vite frontend assets server:
```bash
npm run dev
```
The server binds to port `3000` on host `0.0.0.0` to be fully accessible. Open your browser to `http://localhost:3000`.

### 6. Production Compilations
To compile a minimized bundled static asset pack alongside bundling the Node backend:
```bash
npm run build
npm start
```
This produces a fully self-contained CommonJS server bundle at `dist/server.cjs` via `esbuild`.

---

## 🧠 Database Architecture Failover Mode
The database client configuration in `server/config/db.js` is built with resilience. If no active MySQL instance is detected at boot, the adapter **automatically falls back to a secure file-based JSON simulator (`server/simulated_db.json`)**. This guarantees complete application functionality and persistence across sandbox, testing, and cloud workspace runtimes!
