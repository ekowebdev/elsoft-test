# Elsoft

A production-ready Multi-Tenant Inventory Management System built with **Laravel** and **React (Vite)**.

## Key Features
- **Multi-Tenancy**: Data isolation for multiple companies using global scopes.
- **Stock Management**: Atomic stock transactions with pessimistic locking to prevent race conditions.
- **Modern UI**: Responsive dashboard with premium aesthetics using Shadcn/UI and Lucide icons.
- **Robust Security**: OAuth2 authentication via Laravel Passport and UUIDs for all public identifiers.
- **Clean Architecture**: Layered design (Controllers -> Services -> Repositories).

---

## Prerequisites
- **PHP** >= 8.2
- **Composer**
- **Node.js** >= 18.x & **npm**
- **MySQL** or **MariaDB**

---

## Getting Started

### 1. Backend Setup (Laravel)

Navigate to the backend directory:
```bash
cd backend
```

Install PHP dependencies:
```bash
composer install
```

Set up your environment:
```bash
cp .env.example .env
```
*Configure your database credentials in the `.env` file.*

Generate application key:
```bash
php artisan key:generate
```

Run database migrations:
```bash
php artisan migrate
```

Set up Passport for authentication:
```bash
php artisan passport:install
```
*IMPORTANT: After running this command, copy the **Password grant client** ID and Secret from the terminal output and paste them into your `.env` file as:*
- `PASSPORT_PASSWORD_CLIENT_ID`
- `PASSPORT_PASSWORD_CLIENT_SECRET`

Start the backend server:
```bash
php artisan serve
```
The API will be available at `http://localhost:8000`.

---

### 2. Frontend Setup (React + Vite)

Navigate to the frontend directory:
```bash
cd ../frontend
```

Install Node dependencies:
```bash
npm install
```

Set up your environment:
```bash
cp .env.example .env
```
*Ensure `VITE_API_URL` in `.env` matches your backend URL (default: `http://localhost:8000/api/v1`).*

Start the development server:
```bash
npm run dev
```
The application will be available at `http://localhost:5173`.

---

## Deployment Notes
- For production, ensure `APP_DEBUG=false` in your backend `.env`.
- Run `npm run build` in the frontend and serve the `dist` folder.
- Ensure your web server (Nginx/Apache) is configured to handle the SPA routing.
- Set up a production-grade Passport client using `php artisan passport:client --password`.
