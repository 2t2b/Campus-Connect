# CampusConnect – Lost and Found System

## Project Description

CampusConnect is a web-based Lost and Found Management System designed to help students report, search for, and recover lost belongings within the campus.

The system allows users to report lost and found items, browse available reports, submit claims for found belongings, and receive notifications about claim updates. Administrators can manage reports and review submitted claims through the Admin Dashboard.

## Features

### User Features
- User registration and login
- Browse lost and found items
- Search and filter item reports
- Report lost and found belongings
- Upload item images
- View item details
- Submit claims for found items
- Track personal reports and claims through My Activity
- Receive notifications
- Update account name and password

### Administrator Features
- Admin account login
- Access to the Admin Dashboard
- View and manage item reports
- Review submitted claims
- Approve or reject claims
- Manage item categories and locations

## Technologies Used

### Frontend
- React
- Vite
- JavaScript
- CSS / Tailwind CSS
- React Router

### Backend
- Node.js
- Express.js
- MySQL
- Express Session
- Bcrypt
- Multer

### Deployment
- Railway

## Database

CampusConnect uses MySQL to store application data.

Main database tables:
- `users` – Stores user and administrator accounts.
- `items` – Stores lost and found item reports.
- `claims` – Stores claims submitted by users.
- `categories` – Stores item categories.
- `locations` – Stores campus locations.
- `notifications` – Stores user notifications.

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/2t2b/Campus-Connect.git
cd CampusConnect
```

### 2. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

```bash
cd backend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend folder.

Add the required configuration:

```env
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=CampusConnect

SESSION_SECRET=your_secret_key
```

### 5. Set Up the Database

1. Open phpMyAdmin.
2. Create a database named `CampusConnect`.
3. Import the provided SQL database file.
4. Make sure your MySQL server is running.

### 6. Run the Backend

Inside the backend folder:

```bash
npm start
```

The backend runs at:

`http://localhost:5000`

### 7. Run the Frontend

Inside the frontend folder:

```bash
npm run dev
```

Open the local development URL provided by Vite, usually:

`http://localhost:5173`

## User Roles

### Regular User
Regular users can report lost and found items, browse reports, submit claims, and manage their account.

### Administrator
Administrators can access the Admin Dashboard to manage reports and review submitted claims.

## Deployment

CampusConnect is deployed using Railway.

The deployed application connects the React frontend, Express backend, and MySQL database.

## Project Purpose

CampusConnect aims to provide students with a convenient and organized platform for reporting lost belongings and helping return found items to their rightful owners.