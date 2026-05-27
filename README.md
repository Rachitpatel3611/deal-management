# Deal Management Application

A full-stack Deal Management Application with Kanban-style board built with Next.js, Express.js, and PostgreSQL.

---

## Project Structure
deal-management/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── deals.js
│   ├── .env
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── dashboard/
│   │   │   └── page.tsx
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── DealCard.tsx
│   │   ├── DealForm.tsx
│   │   └── KanbanBoard.tsx
│   ├── lib/
│   │   └── api.ts
│   └── package.json
└── README.md

---

## Tech Stack

- **Frontend:** Next.js 15, React.js, Tailwind CSS
- **Backend:** Express.js (Node.js)
- **Database:** PostgreSQL 18
- **Authentication:** JWT + bcryptjs
- **Drag & Drop:** @hello-pangea/dnd

---

## Features

### Core Features
- User Registration and Login with JWT Authentication
- Password Hashing with bcryptjs
- Protected API Routes (JWT middleware)
- Only authenticated users can access deals
- Create, Read, Update, Delete Deals
- Kanban Board with Pending, Progress, Complete columns
- Move deals between status columns

### Bonus Features
- Drag and drop between kanban columns
- Search deals by title or client name
- Pipeline statistics dashboard
- Average deal size calculation
- Win rate tracking with progress bar
- Responsive UI with Tailwind CSS

---

## Setup Instructions

### Prerequisites
- Node.js v18+
- PostgreSQL
- npm

### 1. Clone the Repository
```bash
git clone https://github.com/YOUR_USERNAME/deal-management.git
cd deal-management
```

### 2. Database Setup
Open CMD and connect to PostgreSQL:
```bash
psql -U postgres -h 127.0.0.1
```

Run these commands:
```sql
CREATE USER dealuser WITH PASSWORD 'dealpass123';
CREATE DATABASE dealdb OWNER dealuser;
GRANT ALL PRIVILEGES ON DATABASE dealdb TO dealuser;

\c dealdb

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TYPE deal_status AS ENUM ('Pending', 'Progress', 'Complete');

CREATE TABLE IF NOT EXISTS deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  amount NUMERIC,
  client_name VARCHAR(255) NOT NULL,
  status deal_status DEFAULT 'Pending',
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO dealuser;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO dealuser;
GRANT USAGE ON SCHEMA public TO dealuser;
```

### 3. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in backend folder:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=dealdb
DB_USER=dealuser
DB_PASSWORD=dealpass123
JWT_SECRET=myjwtsecretkey123
```

Start backend:
```bash
npm run dev
```

You should see:
Server running on port 5000
Database connected successfully!

### 4. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 5. Open the App

---

## Environment Variables

| Variable | Description | Value |
|----------|-------------|-------|
| PORT | Backend server port | 5000 |
| DB_HOST | Database host | localhost |
| DB_PORT | Database port | 5432 |
| DB_NAME | Database name | dealdb |
| DB_USER | Database user | dealuser |
| DB_PASSWORD | Database password | dealpass123 |
| JWT_SECRET | JWT secret key | myjwtsecretkey123 |

---

## API Documentation

### Base URL
http://localhost:5000

### Authentication APIs

#### Register User
POST /auth/register
Content-Type: application/json
Body:
{
"name": "John Doe",
"email": "john@example.com",
"password": "password123"
}
Response 201:
{
"message": "User registered successfully"
}

#### Login User
POST /auth/login
Content-Type: application/json
Body:
{
"email": "john@example.com",
"password": "password123"
}
Response 200:
{
"message": "Login successful",
"token": "eyJhbGc...",
"user": {
"id": "uuid",
"name": "John Doe",
"email": "john@example.com"
}
}

#### Logout User
POST /auth/logout
Authorization: Bearer <token>
Response 200:
{
"message": "Logged out successfully"
}

---

### Deal APIs

> All deal APIs require Authorization header:
> `Authorization: Bearer <token>`

#### Create Deal
POST /deals
Content-Type: application/json
Body:
{
"title": "New Deal",
"description": "Deal description",
"amount": 5000,
"client_name": "Client Name",
"status": "Pending"
}
Response 201: Created deal object


#### Get All Deals
GET /deals
Response 200: Array of deal objects


#### Get Single Deal
GET /deals/:id
Response 200: Deal object


#### Update Deal
PUT /deals/:id
Content-Type: application/json
Body:
{
"title": "Updated Deal",
"description": "Updated description",
"amount": 6000,
"client_name": "Client Name",
"status": "Progress"
}
Response 200: Updated deal object


#### Delete Deal
DELETE /deals/:id
Response 200:
{
"message": "Deal deleted successfully"
}


---

## Database Schema

### Users Table
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| name | VARCHAR(255) | User full name |
| email | VARCHAR(255) | Unique email |
| password | VARCHAR(255) | Hashed password |
| created_at | TIMESTAMP | Creation date |

### Deals Table
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| title | VARCHAR(255) | Deal title |
| description | TEXT | Deal description |
| amount | NUMERIC | Deal value |
| client_name | VARCHAR(255) | Client name |
| status | ENUM | Pending/Progress/Complete |
| user_id | UUID | Foreign key to users |
| created_at | TIMESTAMP | Creation date |
| updated_at | TIMESTAMP | Last update date |

---



