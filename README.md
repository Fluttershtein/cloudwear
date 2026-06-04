# Cloud-Based Enterprise Network Management System

A full-stack, production-level Enterprise Resource Planning (ERP), Customer Relationship Management (CRM), Warehouse Management System (WMS), and Cloud Network monitoring system designed for wholesale garment suppliers.

## Technology Stack

- **Frontend**: React 19, Vite, Material-UI (MUI v6), Recharts, React Router DOM, Axios, TanStack React Query, Formik, Yup
- **Backend**: Node.js, Express.js, PostgreSQL Driver (`pg`), JSON Web Tokens (JWT), Bcrypt.js, Express-Validator, Helmet, CORS, Morgan, Express-Rate-Limit
- **Database**: Supabase PostgreSQL

---

## Directory Structure

```
omborxona/
├── database/
│   └── schema.sql            # DB Tables schema definitions and seed data
├── server/                   # Node.js / Express backend application
│   ├── src/
│   │   ├── config/           # Database connections pool (db.js)
│   │   ├── controllers/      # Core API controllers (auth, users, erp, crm, wms, cloud, etc.)
│   │   ├── middleware/       # JWT auth, RBAC guards, central error handler
│   │   ├── routes/           # Express routes mapping
│   │   ├── utils/            # Audit logging system helper
│   │   ├── validators/       # Input sanitization and format validators (rules.js)
│   │   └── app.js            # Express server entry point
│   ├── .env                  # Backend environment secrets
│   └── package.json          # Backend npm package file
└── frontend/                 # React / Vite frontend client
    ├── src/
    │   ├── context/          # Auth context and Light/Dark Theme providers
    │   ├── layouts/          # Responsive Dashboard drawer shell layout
    │   ├── pages/            # View pages (Login, Register, Dashboard, ERP, CRM, etc.)
    │   ├── routes/           # Protected routes and Role checking guards
    │   ├── App.jsx           # Main router config
    │   ├── main.jsx          # React bootstrap element
    │   └── index.css         # Reset styles & scrollbars
    ├── index.html            # SPA index shell with fonts and SEO tags
    ├── package.json          # Frontend npm package file
    └── vite.config.js        # Vite configurations and API proxy
```

---

## Database Seeding (Supabase)

The system connects to Supabase PostgreSQL:
`postgresql://postgres.pxyunqdqeeqlqtijbrjs:Anasbek0128@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres`

If you need to re-create the tables or seed the initial datasets, execute the SQL commands found in [database/schema.sql](file:///c:/Users/user/Desktop/omborxona/database/schema.sql) in your Supabase SQL Editor.

---

## Installation & Setup

Ensure that **Node.js (v18 or higher)** and **npm** are installed on your machine.

### 1. Run the Backend Server
1. Navigate to the `server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify the `.env` parameters (already pre-configured inside `server/.env`):
   ```env
   PORT=5000
   DATABASE_URL=postgresql://postgres.pxyunqdqeeqlqtijbrjs:Anasbek0128@aws-1-ap-northeast-1.pooler.supabase.com:6543/postgres
   JWT_SECRET=supersecretkeyforcloudwearmanagement12839
   JWT_EXPIRE=24h
   NODE_ENV=development
   ```
4. Launch the backend server in development mode (using nodemon):
   ```bash
   npm run dev
   ```
   The API will listen at `http://localhost:5000`. You can perform a health check by opening `http://localhost:5000/health` in your browser.

### 2. Run the Frontend Client
1. Navigate to the `frontend` directory:
   ```bash
   cd ../frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the Vite development server:
   ```bash
   npm run dev
   ```
4. Access the web console by opening `http://localhost:3000` in your web browser.

---

## Authentication & RBAC User Roles

To test the role-based navigation and security features, use the quick-login buttons on the Login page or authenticate manually with the following seeded credentials:

| Account Role | Email Address | Password | Clearances |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@cloudwear.uz` | `password123` | Full system access (User accounts, audit logs, and resources) |
| **Network Engineer** | `network@cloudwear.uz` | `password123` | Network monitoring, cloud resources, and migration projects |
| **Warehouse Manager** | `warehouse@cloudwear.uz` | `password123` | Warehouse locations and garment inventory items |
| **Sales Manager** | `sales@cloudwear.uz` | `password123` | CRM customer relationships directory and sales reports |
| **Finance Manager** | `finance@cloudwear.uz` | `password123` | ERP department budget registers and accounting reports |

---

## API Endpoints Documentation

All requests except public auth routes require a `Bearer <JWT_Token>` in the `Authorization` header.

### 1. Authentication
- `POST /api/auth/register`: Create user account.
- `POST /api/auth/login`: Verify credentials and return user JWT.
- `POST /api/auth/logout`: Log out current user (logs audit activity).

### 2. Users (Admin Only)
- `GET /api/users`: Retrieve all user accounts.
- `POST /api/users`: Create a new user.
- `GET /api/users/:id`: Get user details (Admin or self).
- `PUT /api/users/:id`: Edit user details/password (Admin or self).
- `DELETE /api/users/:id`: Remove user (cannot delete self).

### 3. ERP Management (Finance Managers & Admins)
- `GET /api/erp`: Retrieve budget records.
- `GET /api/erp/departments`: Retrieve departments dropdown list.
- `POST /api/erp`: Create a budget record.
- `PUT /api/erp/:id`: Update budget figures.
- `DELETE /api/erp/:id`: Remove department budget record.

### 4. CRM Customer Directory (Sales Managers & Admins)
- `GET /api/crm`: Retrieve customer list.
- `POST /api/crm`: Create customer profile.
- `PUT /api/crm/:id`: Edit customer profile.
- `DELETE /api/crm/:id`: Remove customer profile.

### 5. WMS Inventory (Warehouse Managers & Admins)
- `GET /api/wms/warehouses`: List warehouse facilities.
- `POST /api/wms/warehouses`: Register new warehouse location.
- `PUT /api/wms/warehouses/:id`: Modify warehouse capacity or location.
- `DELETE /api/wms/warehouses/:id`: Delete warehouse and cascade delete inventory items.
- `GET /api/wms/inventory`: List all stored inventory garments.
- `POST /api/wms/inventory`: Register new stock item.
- `PUT /api/wms/inventory/:id`: Modify stock quantities/status.
- `DELETE /api/wms/inventory/:id`: Delete stock item.

### 6. Cloud Resources (Network Engineers & Admins)
- `GET /api/cloud`: List virtual nodes, databases, or container clusters.
- `POST /api/cloud`: Add cloud resource to tracking registry.
- `PUT /api/cloud/:id`: Modify cloud resource status or parameters.
- `DELETE /api/cloud/:id`: Remove cloud resource.

### 7. Migration Projects (Network Engineers & Admins)
- `GET /api/migration`: List migration modules.
- `POST /api/migration`: Create migration tracking project.
- `PUT /api/migration/:id`: Modify migration completion percentages.
- `DELETE /api/migration/:id`: Remove migration tracker.

### 8. Network Monitoring (Network Engineers & Admins)
- `GET /api/network`: List switches, routers, and firewalls.
- `POST /api/network`: Register network hardware parameters.
- `PUT /api/network/:id`: Toggle port state or IP configuration.
- `DELETE /api/network/:id`: Remove device.

### 9. Security Audit Logs (Admin Only)
- `GET /api/audit`: Retrieve full chronological transaction history logs.

---

## Security Configurations

1. **Helmet HTTP Headers**: Enforces clickjacking protection, XSS filtering, content security policy, and sniffing prevention.
2. **CORS Policy**: Configured to process request payloads from Vite dev hosts securely.
3. **JWT Expiry**: Set to 24 hours. Signatures verified on every request.
4. **Bcrypt Password Hashes**: Hashed with a salt factor of 10 for storage in database logs.
5. **Express Validator**: Sanitizes HTML tags and enforces correct IP formats and lengths.
6. **Express Rate Limit**: Restricts client interfaces to 200 requests per 15 minutes to defend against basic denial-of-service attempts.
