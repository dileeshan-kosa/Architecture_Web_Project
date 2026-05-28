# KREO Atelier - Architectural Studio Catalog

An elite, full-stack architectural portfolio and client administration system designed for **KREO Atelier**. This system features a sophisticated **Slate Steel Blue** theme, a persistent left-sidebar navigation layout, and dynamic React-based forms backed by an automated, self-generating PostgreSQL database.

The project is structured as a modern **pnpm Workspace** (monorepo), allowing you to manage both the Frontend and Backend from a single root command center with maximum speed and shared cache efficiency.

---

## 🛠️ Technology Stack

### Frontend
* **Core Framework**: React 19 (TypeScript)
* **Build System & Compiler**: Vite + Tailwind CSS v4 (`@tailwindcss/vite` compiler)
* **Routing System**: TanStack React Router (Fully typed, code-based routing)
* **Visuals & Icons**: Lucide React Icons

### Backend
* **Web Server Framework**: Fastify (Fully typed with TypeScript, CORS pre-flight enabled)
* **Database Driver**: `pg` (PostgreSQL Client Connection Pooling)
* **Hot-Reload Loader**: `tsx` (TypeScript Execute watching client)

### Database & Migrations
* **Engine**: PostgreSQL local server (Auto-generated UUIDs natively)
* **Migration System**: Self-checking Startup Initializer (Automatic DB and table creation on boot)

---

## ⚙️ Prerequisites

Ensure you have the following installed on your machine:
* **Node.js** (v18.0.0 or higher)
* **pnpm** (v10.0.0 / v11.0.0 or higher)
* **PostgreSQL Engine** (v14 or higher)

---

## 🚀 Getting Started

### 1. Unified Workspace Installation
You do **not** need to navigate into sub-directories to install dependencies. Run a single command in the root folder:
```bash
pnpm install
```
pnpm will automatically resolve, download, and symlink all dependencies for both the `Frontend` and `Backend` workspaces.

### 2. Environment Variables Configuration
We split environment variables into secure ignored files and open templates:

1. Locate the [Backend](file:///e:/SLTC/intership%202/Architecture/Backend) folder.
2. You will find a template file named [.env.example](file:///e:/SLTC/intership%202/Architecture/Backend/.env.example).
3. **Duplicate** this file and rename it to **`.env.development`** (this file is securely ignored in Git):
   ```bash
   cp .env.example .env.development
   ```
4. Open `.env.development` and enter your local PostgreSQL server password:
   ```env
   PORT=3000
   DB_USER=postgres
   DB_PASSWORD=your_local_postgres_password
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=kreo_studio_2
   ```

### 3. Automated Database Bootstrapping
There is **no need to manually create any database or run SQL queries** to setup tables. 
When you start the backend server, the startup initializer will:
1. Temporarily connect to `postgres` to verify if the database **`kreo_studio_2`** exists.
2. If it is missing (e.g., when someone else runs the project anew), it **natively creates `kreo_studio_2`**.
3. It switches the active connection pool, reads the schema file, and safely generates the `clients` and `projects` tables.

To run the servers:

* **Start the Backend:**
  ```bash
  pnpm --filter backend dev
  ```
  *The Fastify API server will be active at:* `http://localhost:3000`

* **Start the Frontend:**
  ```bash
  pnpm --filter frontend dev
  ```
  *The architectural catalog frontend will be live at:* `http://localhost:5173`

---

## 📡 REST API Specifications

The Fastify server exposes the following relational CRUD endpoints:

### Clients API
| Method | Endpoint | Description | Payload Schema |
|---|---|---|---|
| `GET` | `/api/clients` | Retrieves the list of all clients, sorted by creation date. | None |
| `POST` | `/api/clients` | Creates a new client profile. | `{ name, email, primaryPhone?, secondaryPhone?, addressLine1?, addressLine2?, province?, district?, remarks? }` |
| `PUT` | `/api/clients/:id` | Updates an existing client specsheet by UUID. | `{ name, email, primaryPhone?, secondaryPhone?, addressLine1?, addressLine2?, province?, district?, remarks? }` |
| `DELETE` | `/api/clients/:id` | Deletes a client profile by UUID. | None |

### Projects API
| Method | Endpoint | Description | Payload Schema |
|---|---|---|---|
| `GET` | `/api/projects` | Retrieves all registered project blueprints. | None |
| `POST` | `/api/projects` | Registers a new project commission. | `{ name, title, status, budget, startDate, endDate, primaryPhone?, secondaryPhone?, addressLine1?, addressLine2?, province?, district?, remarks? }` |
| `PUT` | `/api/projects/:id` | Updates project parameters by UUID. | `{ name, title, status, budget, startDate, endDate, primaryPhone?, secondaryPhone?, addressLine1?, addressLine2?, province?, district?, remarks? }` |
| `DELETE` | `/api/projects/:id` | Deletes a project spec page by UUID. | None |

---

## 🎨 Immersive UI/UX Features

* **Client-bound Project Codes**: To ensure absolute database integrity, the **Project Code / Name** input in Project Studio is a dynamic select dropdown populated directly from the active Client Directory. Manual typing is disabled.
* **Sri Lankan Province & District Cascading Selectors**: Form location fields are pre-populated with Sri Lanka's 9 Provinces. Selecting a province dynamically updates the cascading district selector with only the valid associated districts.
* **Premium Expandable Inline Editing**: Clicking **Edit** expands the row directly inside the table into a gorgeous, full-featured edit panel containing all 9 inputs and cascading selectors, keeping the list layout pristine.
* **Popup Specsheet Modals**: Clicking anywhere on a table row (excluding action buttons) triggers an elegant overlay modal displaying complete spec details.
