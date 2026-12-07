# FoodBridge 🍲🌱

> **Good Food. Shared Hope. Less Waste.**  
> *A First-Year Computer Science Engineering Innovation and Design Thinking (IDT) Project.*

FoodBridge is a full-stack, production-quality surplus food donation and redistribution platform engineered to bridge the critical gap between commercial food waste and urban food insecurity. It directly connects commercial food donors (restaurants, banquets, hotel kitchens, university hostels, and catering services) with verified humanitarian NGOs, community kitchens, and emergency shelters.

---

## 🌟 Key Engineering & Design Highlights

1. **Closed-Loop Coordination Lifecycle**:
   - `Donation Listed` ➔ `NGO Discovery` ➔ `Formal Request` ➔ `Donor Review & Acceptance` ➔ `Scheduled Pickup` ➔ `Handover Inspection` ➔ `Lifecycle Completed`.
2. **Strict Food Safety & Accountability**:
   - Mandatory donor hygiene & temperature control certification checklist.
   - Enforced upcoming collection deadlines with automated countdown alerts.
   - Community safety & hygiene reporting system with immediate administrative audit tools.
3. **Privacy-by-Design Architecture**:
   - Exact kitchen loading dock addresses, phone numbers, and direct contacts are masked from public search.
   - Private addresses and gate instructions are cryptographically and authoritatively unlocked **only** when a donor accepts an authorized NGO's request.
4. **NGO Verification Governance**:
   - NGOs register with government/charity credential numbers (e.g., 501(c)(3) / Charity Trust IDs) and start in `pending_verification` status.
   - Only verified NGOs can request surplus food; unverified accounts can browse listings until administratively approved.
5. **Zero-Mock, Real Relational Database Layer**:
   - Production MySQL schema (`database/database.sql`) with foreign keys, indexes, transactions, and row-level locking.
   - Automatic, self-healing persistent relational store fallback (`database/foodbridge.json`) ensuring 100% out-of-the-box evaluation without requiring a local MySQL daemon.
6. **Editorial Food-Tech Branding**:
   - Custom Tailwind CSS design system with palette: Forest Green (`#183D32`), Sage (`#36765B`), Warm Cream (`#F8F7F2`), Accent Orange (`#E99A55`), and Dark Slate (`#202A25`).
   - Strong typography with **Manrope** headings and **Inter** body text.
   - Mobile-first, fully responsive layouts across mobile, tablet, and desktop viewports.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router DOM v6, Lucide React, Axios, Recharts, Leaflet / OpenStreetMap |
| **Backend** | Node.js (ES Modules), Express.js, REST API, JSON Web Tokens (JWT), bcryptjs, Multer, Helmet, express-rate-limit |
| **Database** | MySQL (with `mysql2` connection pooling & transactions) + Relational persistent fallback engine |
| **Design System** | Tailored Sustainability & Editorial Food-Tech branding with custom CSS tokens |

---

## 📁 Project Folder Structure

```text
saleem/ (FoodBridge Root)
|
|-- client/                          # React + Vite Frontend
|   |-- src/
|   |   |-- assets/                  # Branding assets & images
|   |   |-- components/              # FoodCard, PickupMap, NotificationDropdown, ProtectedRoute
|   |   |-- context/                 # AuthContext (JWT, session persistence, role states)
|   |   |-- layouts/                 # Navbar, Footer, DashboardLayout (Donor/NGO/Admin)
|   |   |-- pages/                   # Public, Donor, NGO, Admin, Profile, Notifications
|   |   |   |-- donor/               # DonorDashboard, AddDonation, MyDonations, IncomingRequests, Completed
|   |   |   |-- ngo/                 # NGODashboard, MyRequests, ApprovedPickups
|   |   |   |-- admin/               # AdminDashboard, NGOVerification, UserManagement, Audit, Reports
|   |   |-- services/                # Axios API client modules
|   |   |-- App.jsx                  # Route definitions and role access control
|   |   |-- main.jsx                 # React root bootstrap
|   |   |-- index.css                # Tailwind directives & typography styling
|   |-- index.html                   # HTML template with Google Fonts (Manrope, Inter)
|   |-- tailwind.config.js           # Reusable FoodBridge color tokens & font configurations
|   |-- vite.config.js               # Dev server with reverse proxy for /api & /uploads
|   |-- package.json
|
|-- server/                          # Express.js REST API Backend
|   |-- config/                      # db.js (MySQL pool + persistent relational store engine)
|   |-- controllers/                 # auth, donation, request, pickup, notification, admin, report
|   |-- middleware/                  # authMiddleware, roleMiddleware, uploadMiddleware, errorMiddleware
|   |-- routes/                      # auth, donation, request, pickup, notification, admin, report routes
|   |-- uploads/                     # Secure image upload directory (Multer verified)
|   |-- utils/                       # testWorkflow.js (Automated 24/24 end-to-end QA test suite)
|   |-- app.js                       # Express app configuration, security, rate limiting, and CORS
|   |-- server.js                    # Server startup bootstrap
|   |-- package.json
|   |-- .env.example
|
|-- database/
|   |-- database.sql                 # Complete MySQL schema, indexes, foreign keys & seed data
|
|-- .gitignore                       # Git exclusion rules
|-- .env.example                     # Environment template
|-- package.json                     # Root orchestrator scripts
|-- README.md                        # Documentation
```

---

## ⚡ Quick Start Guide

### Prerequisites
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher)
- *(Optional)* **MySQL Server** (If running local MySQL instance; otherwise the application automatically uses the persistent relational store).

---

### Step 1: Install Dependencies
From the project root directory, run:
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
cd ..
```

---

### Step 2: Environment Configuration
Copy the sample environment variables:
```bash
# In the server directory:
cp server/.env.example server/.env
```
Default configuration values in `server/.env`:
```ini
PORT=5000
NODE_ENV=development
JWT_SECRET=super_secret_foodbridge_jwt_key_2026_innovation_and_design_thinking
JWT_EXPIRES_IN=7d
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=foodbridge
CLIENT_URL=http://localhost:5173
```

---

### Step 3: Database Setup (Optional for MySQL)
If you have MySQL running locally:
1. Open MySQL Workbench, phpMyAdmin, or your terminal:
   ```bash
   mysql -u root -p < database/database.sql
   ```
2. The database `foodbridge` will be created with normalized tables and sample seed records.
3. *Note:* If MySQL is not running on port 3306, FoodBridge automatically detects this and uses the persistent relational JSON engine (`database/foodbridge.json`) with zero manual setup!

---

### Step 4: Running the Application

You can run both backend and frontend concurrently or in separate terminals:

#### Terminal 1 (Backend API):
```bash
cd server
npm start
```
*Server starts on `http://localhost:5000`.*

#### Terminal 2 (Frontend Client):
```bash
cd client
npm run dev
```
*Client starts on `http://localhost:5173`.*

Open your browser and navigate to **`http://localhost:5173`**.

---

## 🧪 Comprehensive QA & Integration Test Suite

FoodBridge includes an automated end-to-end test suite (`server/utils/testWorkflow.js`) that verifies **all 24 positive and negative requirements**:
- Password length & input validation
- Duplicate account prevention
- Authentication & role permission barriers (401 & 403 checks)
- Unverified NGO request restrictions
- Food safety certification and deadline enforcement
- Complete 12-step redistribution workflow: Donor Registration ➔ NGO Registration ➔ Admin Verification ➔ Listing ➔ NGO Request ➔ Conflict Check ➔ Donor Acceptance & Address Unlock ➔ Scheduled Pickup ➔ Handover Confirmation ➔ Admin Analytics Update.

To execute the test suite:
```bash
node server/utils/testWorkflow.js
```

---

## 👥 Demo Accounts (Evaluator Quick-Login)

All seed accounts share the development password: **`Password@123`**

| Role | Email | Password | Primary Capabilities |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@foodbridge.org` | `Password@123` | Platform analytics, verify NGOs, suspend/restore users, audit donations, review safety reports |
| **Food Donor** | `chef.marcus@grandregency.com` | `Password@123` | List surplus meals, certify safety declarations, review NGO requests, accept pickups |
| **Verified NGO** | `director@hopekitchen.org` | `Password@123` | Browse surplus, request food, access unlocked pickup coordinates, confirm collection |
| **Pending NGO** | `contact@greenmeadowfarms.org` | `Password@123` | Browse food listings; requests locked pending admin document approval |

*Note: The login page includes 1-Click quick fill buttons for instant evaluator testing!*

---

## 🔒 Security & Data Protection

- **Password Hashing**: `bcryptjs` with 10 salt rounds; plain text passwords are never stored.
- **Stateless Tokens**: JWT Bearer tokens signed with HMAC-SHA256, strictly validated on protected routes.
- **SQL Injection Prevention**: All queries utilize parameterized statements (`?` binding).
- **HTTP Header Hardening**: Powered by `helmet`.
- **Brute Force Protection**: `express-rate-limit` prevents credential brute force.
- **Multer Upload Sanitization**: Strict file type filtering (JPEG, PNG, WEBP only) and 5MB payload limits.
- **Private Address Masking**: Exact street addresses and donor phone numbers remain encrypted/masked until an authorized request is approved by the donor.

---

## 📜 Academic Attribution

**Course:** First-Year Computer Science Engineering Innovation and Design Thinking (IDT)  
**Project Title:** FoodBridge — Good Food. Shared Hope. Less Waste.  
**UN SDGs Addressed:** Goal 2 (Zero Hunger) & Goal 12 (Responsible Consumption and Production)
