# KREO Atelier - Architectural Studio Catalog

An elite, full-stack architectural portfolio and client administration system designed for **KREO Atelier**. This system features a light-mode gallery theme with sophisticated **Slate Steel Blue** design elements, a persistent left-sidebar navigation layout, and dynamic React-based forms backed by a high-performance database.

---

## 🛠️ Technology Stack

### Frontend
* **Core Framework**: React 19 (TypeScript)
* **Build System & Compiler**: Vite + Tailwind CSS v4 (@tailwindcss/vite compiler)
* **Routing System**: TanStack React Router (Fully typed, code-based routing)
* **Visuals & Icons**: Lucide React Icons

### Backend
* **Web Server Framework**: Fastify (Fully typed with TypeScript, CORS pre-flight enabled)
* **Database Driver**: `pg` (PostgreSQL Client Connection Pooling)
* **Hot-Reload Loader**: `tsx` (TypeScript Execute watching client)

### Database
* **Engine**: PostgreSQL local server (Supports automated UUID auto-generation)

---

## ⚙️ Prerequisites

Before launching the project, ensure you have the following installed on your machine:
* **Node.js** (v18.0.0 or higher recommended)
* **npm** (v9.0.0 or higher)
* **PostgreSQL Engine** (v14 or higher)

---

## 📋 Database Initialization

1. Connect to your local PostgreSQL server instance (e.g., using pgAdmin or the `psql` command line tool).
2. Create a database named `kreo_studio`:
   ```sql
   CREATE DATABASE kreo_studio;
   ```
3. Run the following SQL query schema script to initialize the target tables. Both tables natively support UUIDv4 generation (`gen_random_uuid()`):

   ```sql
   -- Enable pgcrypto extension for gen_random_uuid() compatibility
   CREATE EXTENSION IF NOT EXISTS "pgcrypto";

   -- Drop existing tables to ensure a clean slate if needed
   DROP TABLE IF EXISTS projects;
   DROP TABLE IF EXISTS clients;

   -- 1. Create Clients Table
   CREATE TABLE clients (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       name VARCHAR(255) NOT NULL,
       email VARCHAR(255) NOT NULL UNIQUE,
       phone VARCHAR(50),
       notes TEXT,
       created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   );

   -- 2. Create Projects Table
   CREATE TABLE projects (
       id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
       name VARCHAR(255) NOT NULL,
       title VARCHAR(255) NOT NULL,
       status VARCHAR(50) NOT NULL,
       budget VARCHAR(100) NOT NULL,
       start_date DATE NOT NULL,
       end_date DATE NOT NULL,
       created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
   );
   ```

---

## 🚀 Getting Started

### 1. Backend API Configuration & Execution

1. Navigate to the backend directory:
   ```bash
   cd Backend
   ```
2. Create or configure your `.env` environment variables file inside the `Backend` directory:
   ```env
   PORT=3000
   DB_USER=postgres
   DB_PASSWORD=YOUR_POSTGRES_PASSWORD
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=kreo_studio
   ```
3. Install the dependencies:
   ```bash
   npm install
   ```
4. Start the backend developer API server with watch mode:
   ```bash
   npm run dev
   ```
   *The Fastify API server will be active at:* `http://localhost:3000`

---

### 2. Frontend Layout Configuration & Execution

1. Navigate to the frontend directory:
   ```bash
   cd ../Frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The architectural catalog frontend will be live at:* `http://localhost:5173`

---

## 📡 REST API Specifications

The Fastify server exposes the following database action endpoints:

| Method | Endpoint | Description | Payload Schema |
|---|---|---|---|
| `GET` | `/api/clients` | Retrieves the list of all clients, sorted by creation date. | None |
| `POST` | `/api/clients` | Creates a new client profile in the directory. | `{ name, email, phone?, notes? }` |
| `GET` | `/api/projects` | Retrieves the registered studio architecture specs list. | None |
| `POST` | `/api/projects` | Registers and catalogs a new project commission. | `{ name, title, status, budget, startDate, endDate }` |

---

## 🛡️ Premium UI/UX & Fallback Guardrails
* **High Contrast Bolding**: Interactive input labels, text controls, metrics rows, button commands, and card headers use strict `font-bold` attributes for ultimate light-mode readability.
* **Offline Simulation Mode**: If the PostgreSQL instance or Fastify API server is temporarily unreachable, both frontend forms automatically activate safe offline fallbacks using mock data repositories and temporary uuid mappings, keeping the interface fully operable.
