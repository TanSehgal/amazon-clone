# Amazon Clone

A full-stack Amazon-style e-commerce demo built with React, Express, and MySQL.

## Tech stack
- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MySQL

## Setup
### 1. Create database
```sql
CREATE DATABASE amazon_clone;
USE amazon_clone;
```

### 2. Import schema and seed data
Open `server/init.sql`, copy everything, and paste it into the MySQL command line after running `USE amazon_clone;`.

### 3. Configure environment
Rename `server/.env.example` to `server/.env` and set your MySQL password.

Example:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=amazon_clone
CLIENT_URL=http://localhost:5173
```

### 4. Run backend
```bash
cd server
npm install
npm run dev
```

### 5. Run frontend
```bash
cd client
npm install
npm run dev
```

### 6. Open app
Frontend:
```text
http://localhost:5173
```

Backend API:
```text
http://localhost:5000
```

`Cannot GET /` on port 5000 is normal because that port is only for API routes.


## Image setup note
The included `server/init.sql` already contains the final image URL mapping. Running `init.sql` on a fresh `amazon_clone` database is enough. A standalone `image_fix.sql` is also included at the project root and in `server/` if you ever need to re-apply image URLs without resetting the database.


## Deployment environment variables

### Frontend (Vercel)
Set:
```env
VITE_API_URL=https://your-render-backend.onrender.com
```

### Backend (Render)
Set:
```env
PORT=10000
DB_HOST=your-mysql-host
DB_PORT=3306
DB_USER=your-mysql-user
DB_PASSWORD=your-mysql-password
DB_NAME=amazon_clone
CLIENT_URL=https://your-vercel-frontend.vercel.app
```
