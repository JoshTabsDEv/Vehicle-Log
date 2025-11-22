# Vehicle Log System

A simple vehicle management system built with Next.js, MySQL, and Tailwind CSS. Features role-based access control with admin and user roles, Google OAuth authentication, and CRUD operations for vehicle management.

## Features

- **Authentication**: 
  - Credentials-based login using username (admin: admin/admin)
  - Google OAuth authentication (auto-assigns user role)
- **Role-Based Access Control**:
  - **Admin**: Full CRUD operations on vehicles
  - **User**: View-only access to vehicles
- **Vehicle Management**: Create, Read, Update, and Delete vehicles with details like make, model, year, color, license plate, mileage, and notes

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- MySQL
- NextAuth.js (Authentication)
- Tailwind CSS
- bcryptjs (Password hashing)

## Prerequisites

- Node.js 18+ installed
- MySQL database (local or remote)
- Google OAuth credentials (for Google login)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Database Configuration
DATABASE_HOST=your_mysql_host
DATABASE_PORT=3306
DATABASE_USER=your_mysql_user
DATABASE_PASSWORD=your_mysql_password
DATABASE_NAME=vehicle_log

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-generate-with-openssl-rand-base64-32

# Google OAuth
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

**To generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

### 3. Initialize Database

Visit `http://localhost:3000/api/init` in your browser or run:
```bash
curl http://localhost:3000/api/init
```

This will create the necessary tables and the default admin user.

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## Default Credentials

- **Admin**: 
  - Username: `admin`
  - Password: `admin`

## Deployment to Vercel

### 1. Prepare for Vercel

The application is already configured for Vercel deployment. Make sure your environment variables are set in Vercel.

### 2. Database Setup

For Vercel deployment, you'll need a cloud MySQL database. Options include:
- **Digital Ocean** (MySQL Managed Database or Droplet) - Recommended
- PlanetScale
- AWS RDS
- Google Cloud SQL
- Other managed MySQL services

**Digital Ocean Setup:**
- Create a MySQL Managed Database or Droplet with MySQL
- Note your host, port (usually 25060 for managed DB with SSL, or 3306), username, and password
- For SSL connections, mysql2 handles SSL automatically

### 3. Vercel Environment Variables

Add the following environment variables in your Vercel project settings:

- `DATABASE_HOST`
- `DATABASE_PORT`
- `DATABASE_USER`
- `DATABASE_PASSWORD`
- `DATABASE_NAME`
- `NEXTAUTH_URL` (your Vercel deployment URL)
- `NEXTAUTH_SECRET`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

### 4. Deploy

1. Push your code to GitHub
2. Import the project in Vercel
3. Add environment variables
4. Deploy

### 5. Initialize Database on Vercel

After deployment, visit `https://your-app.vercel.app/api/init` to initialize the database.

### 6. Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google` (for development)
   - `https://your-app.vercel.app/api/auth/callback/google` (for production)
6. Copy Client ID and Client Secret to environment variables

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/  # NextAuth routes
│   │   ├── vehicles/             # Vehicle CRUD APIs
│   │   └── init/                 # Database initialization
│   ├── admin/                    # Admin dashboard
│   ├── dashboard/                # User dashboard
│   ├── login/                    # Login page
│   └── layout.tsx                # Root layout
├── components/                   # React components
├── lib/                          # Utility functions
│   ├── db.ts                     # Database connection
│   └── auth.ts                   # NextAuth configuration
├── types/                        # TypeScript type definitions
└── middleware.ts                 # Route protection middleware
```

## Notes

- The admin user is automatically created on database initialization
- Google OAuth users are automatically assigned the "user" role
- Only admins can perform CRUD operations on vehicles
- Users can only view vehicles in their dashboard

