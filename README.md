# Admin Dashboard - Full Stack Application

   ```bash
   node createAdmin.js
   ```
   *(Default Credentials: `admin@gmail.com` / `admin123`)*

6. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server should now be running on `http://localhost:5000`.*

### 2. Frontend Setup

1. Open a new terminal window and navigate to the `admin-dashboard` directory:
   ```bash
   cd admin-dashboard
   ```
2. Install the necessary dependencies:
   ```bash
   npm install
   ```
3. Start the Angular development server:
   ```bash
   npm start
   ```
   *(Or you can use `ng serve` if you have Angular CLI installed globally).*
4. Open your browser and navigate to `http://localhost:4200/`.

---

## Features
* **Role-Based Access Control**: Different views and permissions for Admin and Standard Users.
* **Premium Dashboard UI**: Built with a sleek, modern, glassmorphism-inspired aesthetic.
* **Real-time Analytics**: Interactive charts using Chart.js.
* **Order & Inventory Management**: Fully functional data tables, status updates, and product management.
* **Secure Authentication**: JWT-based authentication with secure password hashing.
* **Email Notifications**: Forgot password and system alerts handled via Nodemailer.
