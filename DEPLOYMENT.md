# Deployment Guide for Vercel

## Quick Setup Steps

### 1. Prepare Database

Set up a MySQL database (recommended options for Vercel):
- **PlanetScale**: Best for serverless (recommended)
- **AWS RDS**: Fully managed MySQL
- **Google Cloud SQL**: Managed MySQL service
- **Any MySQL hosting service**

### 2. Set Up Google OAuth

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Google+ API** (or Google Identity API)
4. Go to **Credentials** → **Create Credentials** → **OAuth 2.0 Client ID**
5. Set application type to **Web application**
6. Add authorized redirect URIs:
   - Development: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://your-app.vercel.app/api/auth/callback/google`
7. Copy **Client ID** and **Client Secret**

### 3. Generate NextAuth Secret

```bash
openssl rand -base64 32
```

Save this for the environment variable.

### 4. Deploy to Vercel

#### Option A: Using Vercel CLI

```bash
npm i -g vercel
vercel login
vercel
```

#### Option B: Using GitHub

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click **New Project**
4. Import your repository
5. Configure environment variables (see below)
6. Deploy

### 5. Environment Variables in Vercel

Add these in **Project Settings → Environment Variables**:

```
DATABASE_HOST=your_database_host
DATABASE_PORT=3306
DATABASE_USER=your_database_user
DATABASE_PASSWORD=your_database_password
DATABASE_NAME=vehicle_log

NEXTAUTH_URL=https://your-app.vercel.app
NEXTAUTH_SECRET=your-generated-secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
```

### 6. Initialize Database

After deployment, visit:
```
https://your-app.vercel.app/api/init
```

This will:
- Create the `users` table
- Create the `vehicles` table
- Create the default admin user (email: `admin`, password: `admin`)

### 7. Test the Application

1. Visit your deployed URL
2. You'll be redirected to `/login`
3. Test admin login: `admin` / `admin`
4. Test Google OAuth (should create a user with "user" role)

## Important Notes for Serverless

- **Connection Pooling**: The MySQL connection pool is configured to work with Vercel's serverless functions
- **Cold Starts**: First request may be slower due to database connection
- **Database Hosting**: Ensure your database allows connections from Vercel's IP ranges (most managed services handle this automatically)

## Troubleshooting

### Database Connection Errors

- Verify environment variables are set correctly
- Check database allows external connections
- Verify database host is accessible from the internet
- For PlanetScale: Use the proxy connection details

### Google OAuth Not Working

- Verify redirect URIs match exactly (including protocol)
- Check Client ID and Secret are correct
- Ensure Google+ API is enabled

### Admin Login Not Working

- Make sure you've initialized the database (`/api/init`)
- Check database has the admin user
- Verify password is hashed correctly

### Build Errors

- Ensure all environment variables are set in Vercel
- Check Node.js version (should be 18+)
- Review build logs for specific errors

## Post-Deployment Checklist

- [ ] Database initialized via `/api/init`
- [ ] Admin login works (`admin`/`admin`)
- [ ] Google OAuth works
- [ ] Admin can create/edit/delete vehicles
- [ ] Users can view vehicles (read-only)
- [ ] Routes are properly protected

