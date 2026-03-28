# Admin Dashboard - Backend API

This is the Express REST API that powers the Admin Dashboard. It handles authentication, user management, products, orders, and dashboard analytics.

## Version Details
- **Node.js**: v20+ recommended (using ES Modules)
- **Express**: ^5.2.1
- **Mongoose**: ^9.3.3
- **Bcrypt.js**: ^3.0.3
- **JSON Web Token**: ^9.0.3

## Local Setup

1. Navigate to the backend directory and install dependencies:
   ```bash
   npm install
   ```
2. Create a `.env` file in the root of the backend directory (you can copy from `.env.example`).
   ```bash
   cp .env.example .env
   ```
3. Open the `.env` file and configure the following variables:
   - `PORT`: Backend server port (typically `5000`).
   - `MONGO_URI`: MongoDB connection string.
   - `JWT_SECRET`: Secret key for JWT authentication.
   - `EMAIL`: Gmail address for sending emails.
   - `EMAIL_PASS`: 16-character Google App Password for the email account.
   - `CLIENT_URL`: URL of the frontend (typically `http://localhost:4200`).
4. **(Important) Initialize Database with Default Admin**:
   Run the following script to create an initial admin user so you can log into the dashboard:
   ```bash
   node createAdmin.js
   ```
   *(Default Login — Email: `admin@gmail.com` | Password: `admin123`)*

5. Run the development server (uses nodemon):
   ```bash
   npm run dev
   ```
   The backend API will start on `http://localhost:5000` (or the port specified in your `.env`).

## Scripts
- `npm run dev` - Starts the server using nodemon for hot-reloading.
- `npm start` - Starts the server normally using node.
