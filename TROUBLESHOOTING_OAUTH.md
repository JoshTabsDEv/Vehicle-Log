# Google OAuth Redirect Troubleshooting

If Google OAuth doesn't redirect, follow these steps:

## Step 1: Verify Configuration

Visit this URL to check your configuration:
```
http://localhost:3000/api/test-oauth
```

This will show:
- If GOOGLE_CLIENT_ID is set
- If GOOGLE_CLIENT_SECRET is set
- The callback URL that should be in Google Console

## Step 2: Check Google Console Settings

### Authorized redirect URIs
Make sure you have **exactly** this URL in Google Console:
```
http://localhost:3000/api/auth/callback/google
```

**Important:**
- Must be `http` (not `https`) for localhost
- Must end with `/api/auth/callback/google`
- No trailing slash

### Authorized JavaScript origins
Add this URL:
```
http://localhost:3000
```

## Step 3: Check Browser Console

When clicking "Sign in with Google":
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for any errors
4. Check Network tab to see if request to Google is being made

## Step 4: Check Server Logs

Check your terminal/console where `npm run dev` is running for:
- `[GOOGLE]` prefixed logs
- Any error messages
- Database connection errors

## Step 5: Restart Dev Server

After updating `.env.local`:
1. Stop the server (Ctrl+C)
2. Restart: `npm run dev`
3. Try again

## Step 6: Verify Environment Variables

Check your `.env.local` file has:
```env
GOOGLE_CLIENT_ID=your_actual_client_id
GOOGLE_CLIENT_SECRET=your_actual_client_secret
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your_secret_here
```

**Important:**
- No quotes around values
- No spaces before/after values
- Values are the actual credentials from Google Console

## Common Issues

### Issue: Button clicks but nothing happens
- **Solution:** Check browser console for JavaScript errors
- Check if `GOOGLE_CLIENT_ID` is set correctly

### Issue: Error: "redirect_uri_mismatch"
- **Solution:** 
  1. Go to Google Console
  2. Check Authorized redirect URIs
  3. Make sure `http://localhost:3000/api/auth/callback/google` is listed
  4. Save and wait 5 minutes for changes to propagate

### Issue: Redirects but shows error page
- **Solution:** Check server logs for database errors
- Verify database connection in `.env.local`

### Issue: After Google auth, redirects to error
- **Solution:** Check server logs for `[GOOGLE]` messages
- Verify database user creation is working

## Testing

1. Visit: `http://localhost:3000/login`
2. Click "Sign in with Google"
3. Should redirect to Google login page
4. After logging in, should redirect back to dashboard

If still not working, check the console/terminal logs for detailed error messages.

