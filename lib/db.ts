import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';

let connection: mysql.Pool | null = null;

export function getConnection() {
  if (!connection) {
    connection = mysql.createPool({
      host: process.env.DATABASE_HOST,
      port: parseInt(process.env.DATABASE_PORT || '3306'),
      user: process.env.DATABASE_USER,
      password: process.env.DATABASE_PASSWORD,
      database: process.env.DATABASE_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      // SSL required for Digital Ocean Managed Database
      ssl: {
        rejectUnauthorized: false // For Digital Ocean managed databases
      }
    });
  }
  return connection;
}

export async function initDatabase() {
  const db = getConnection();
  
  // Create users table
  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) UNIQUE,
      email VARCHAR(255) UNIQUE,
      password VARCHAR(255),
      name VARCHAR(255),
      role ENUM('admin', 'user') DEFAULT 'user',
      google_id VARCHAR(255) UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Create vehicles table
  await db.query(`
    CREATE TABLE IF NOT EXISTS vehicles (
      id INT AUTO_INCREMENT PRIMARY KEY,
      make VARCHAR(255) NOT NULL,
      model VARCHAR(255) NOT NULL,
      year INT NOT NULL,
      color VARCHAR(255),
      license_plate VARCHAR(255) UNIQUE,
      mileage INT,
      notes TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Create or update default admin user with proper password hash
  try {
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', ['admin']) as any[];
    const users = Array.isArray(rows) ? rows : (rows ? [rows] : []);
    
    // Always update admin password to ensure it has a proper hash
    const hashedPassword = await bcrypt.hash('admin', 10);
    
    if (users.length === 0) {
      // Create admin user if it doesn't exist
      await db.query(
        'INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)',
        ['admin', hashedPassword, 'Administrator', 'admin']
      );
      console.log('Admin user created successfully with username: admin, password: admin');
    } else {
      // Update existing admin user's password to ensure it's properly hashed
      await db.query(
        'UPDATE users SET password = ?, name = ?, role = ? WHERE username = ?',
        [hashedPassword, 'Administrator', 'admin', 'admin']
      );
      console.log('Admin user password updated successfully with username: admin, password: admin');
    }
  } catch (error) {
    console.error('Error creating/updating admin user:', error);
    throw error;
  }
}

