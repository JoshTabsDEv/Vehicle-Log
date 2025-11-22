# Digital Ocean MySQL Setup Guide

This guide will help you set up your MySQL database on Digital Ocean for the Vehicle Log application.

## Option 1: Managed Database (Recommended)

1. **Create a Managed Database**
   - Go to Digital Ocean Dashboard
   - Navigate to "Databases" → "Create Database Cluster"
   - Choose MySQL
   - Select your region and plan
   - Create the database

2. **Get Connection Details**
   - In your database dashboard, go to "Connection Details"
   - You'll see:
     - **Host**: `your-db-xxxxx.db.ondigitalocean.com`
     - **Port**: `25060` (SSL) or `25061` (SSL with certificate)
     - **Database**: `defaultdb` (or your chosen name)
     - **Username**: `doadmin`
     - **Password**: (shown once, save it!)

3. **Update Environment Variables**
   ```
   DATABASE_HOST=your-db-xxxxx.db.ondigitalocean.com
   DATABASE_PORT=25060
   DATABASE_USER=doadmin
   DATABASE_PASSWORD=your_password_here
   DATABASE_NAME=vehicle_log
   ```

4. **Create Database Schema**
   - Connect using MySQL client or phpMyAdmin
   - Run the `schema.sql` file OR
   - Visit `/api/init` endpoint after deployment to auto-create tables

## Option 2: MySQL on Droplet

1. **Create a Droplet**
   - Choose Ubuntu or Debian
   - At least 1GB RAM recommended

2. **Install MySQL**
   ```bash
   sudo apt update
   sudo apt install mysql-server
   sudo mysql_secure_installation
   ```

3. **Create Database and User**
   ```sql
   sudo mysql
   
   CREATE DATABASE vehicle_log;
   CREATE USER 'vehicle_user'@'%' IDENTIFIED BY 'strong_password_here';
   GRANT ALL PRIVILEGES ON vehicle_log.* TO 'vehicle_user'@'%';
   FLUSH PRIVILEGES;
   EXIT;
   ```

4. **Configure MySQL for Remote Access**
   ```bash
   sudo nano /etc/mysql/mysql.conf.d/mysqld.cnf
   ```
   - Change `bind-address = 127.0.0.1` to `bind-address = 0.0.0.0`
   - Restart MySQL: `sudo systemctl restart mysql`

5. **Configure Firewall**
   ```bash
   sudo ufw allow 3306/tcp
   sudo ufw reload
   ```

6. **Update Environment Variables**
   ```
   DATABASE_HOST=your_droplet_ip_address
   DATABASE_PORT=3306
   DATABASE_USER=vehicle_user
   DATABASE_PASSWORD=strong_password_here
   DATABASE_NAME=vehicle_log
   ```

## SSL Configuration

If using Digital Ocean Managed Database with SSL:

The `mysql2` package automatically handles SSL connections. No additional configuration needed!

For custom SSL certificates:
```javascript
// In lib/db.ts, you can add SSL config if needed:
connection = mysql.createPool({
  // ... other config
  ssl: {
    rejectUnauthorized: false // For self-signed certs
    // Or provide CA cert path
  }
});
```

## Testing Connection

1. **Local Testing**
   - Update `.env.local` with your Digital Ocean credentials
   - Run `npm run dev`
   - Visit `http://localhost:3000/api/init`

2. **Vercel Deployment**
   - Add environment variables in Vercel project settings
   - Deploy
   - Visit `https://your-app.vercel.app/api/init`

## Security Tips

- **Never commit** `.env.local` or `.env` files
- Use strong passwords for database users
- For production, use Digital Ocean Firewall to restrict access
- Consider using private networking if both app and DB are on Digital Ocean
- Regularly update MySQL and apply security patches

## Troubleshooting

### Connection Refused
- Check firewall rules
- Verify host and port are correct
- Ensure MySQL is running: `sudo systemctl status mysql`

### Access Denied
- Verify username and password
- Check user privileges: `SHOW GRANTS FOR 'username'@'host';`
- Ensure user has access from your IP/network

### SSL Errors
- For managed DB, ensure you're using port 25060
- Check SSL certificate if using custom setup
- Try `rejectUnauthorized: false` for testing (not recommended for production)

## Next Steps

After setting up your database:
1. Run `schema.sql` or visit `/api/init`
2. Test login with admin/admin
3. Start adding vehicles!

