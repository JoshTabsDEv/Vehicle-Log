# Google OAuth Setup Guide

This guide will help you set up Google OAuth for the Vehicle Log application.

## Step 1: Google Cloud Console Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable **Google+ API** (or **Google Identity API**)
   - Go to **APIs & Services** → **Library**
   - Search for "Google+ API" or "Google Identity"
   - Click **Enable**

## Step 2: Create OAuth 2.0 Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client ID**
3. Configure the OAuth consent screen if prompted
   - Choose **External** (for testing)
   - Fill in required fields (App name, User support email, etc.)

## Step 3: Configure OAuth Client

### Application Type
- Select **Web application**

### Authorized JavaScript origins
Add these URLs (one per line):

**For Local Development:**
```
http://localhost:3000
```

**For Production (Vercel):**
```
https://your-app-name.vercel.app
```

**If you have a custom domain:**
```
https://yourdomain.com
```

### Authorized redirect URIs
Add these URLs (one per line):

**For Local Development:**
```
http://localhost:3000/api/auth/callback/google
```

**For Production (Vercel):**
```
https://your-app-name.vercel.app/api/auth/callback/google
```

**If you have a custom domain:**
```
https://yourdomain.com/api/auth/callback/google
```

## Step 4: Save Credentials

1. Click **Create**
2. Copy the **Client ID** and **Client Secret**
3. Update your `.env.local` file:

```env
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
```

## Step 5: Update Environment Variables in Vercel

When deploying to Vercel:
1. Go to your Vercel project settings
2. Navigate to **Environment Variables**
3. Add:
   - `GOOGLE_CLIENT_ID` = your client ID
   - `GOOGLE_CLIENT_SECRET` = your client secret

## Important Notes

- **Never commit** your `.env.local` file (it's in `.gitignore`)
- The redirect URI must **exactly match** the callback URL format
- For production, replace `your-app-name.vercel.app` with your actual Vercel URL
- Make sure to add both localhost (for development) and production URLs
- OAuth users will automatically get the "user" role (not admin)

## Testing

1. Start your dev server: `npm run dev`
2. Go to `http://localhost:3000/login`
3. Click **Sign in with Google**
4. Complete the OAuth flow
5. You should be redirected to the dashboard

## Troubleshooting

### Error: "redirect_uri_mismatch"
- Check that the redirect URI in Google Console matches exactly: `/api/auth/callback/google`
- Make sure you've added both `http://localhost:3000` and `https://your-app.vercel.app`

### Error: "invalid_client"
- Verify your Client ID and Client Secret are correct in `.env.local`
- Make sure there are no extra spaces or quotes

### OAuth not working in production
- Ensure production URLs are added in Google Console
- Check that environment variables are set in Vercel
- Verify `NEXTAUTH_URL` is set to your production URL

