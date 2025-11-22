import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { getConnection } from './db';
import bcrypt from 'bcryptjs';

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: { label: 'Username', type: 'text' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          console.error('[AUTH] Missing credentials');
          return null;
        }

        console.log('[AUTH] Attempting login for username:', credentials.username);

        try {
          const db = getConnection();
          console.log('[AUTH] Database connection established');
          
          const [rows] = await db.query(
            'SELECT * FROM users WHERE username = ?',
            [credentials.username]
          ) as any[];

          console.log('[AUTH] Query result:', rows ? 'Found' : 'Not found');
          console.log('[AUTH] Query result type:', typeof rows, Array.isArray(rows));
          console.log('[AUTH] Query result length:', Array.isArray(rows) ? rows.length : 'N/A');

          // Handle mysql2 result format - rows is already the array
          const users = Array.isArray(rows) ? rows : (rows ? [rows] : []);
          const user = users.length > 0 ? users[0] : null;
          
          if (!user) {
            console.error('[AUTH] User not found in database:', credentials.username);
            return null;
          }

          if (!user.password) {
            console.error('[AUTH] User found but has no password:', credentials.username);
            return null;
          }

          console.log('[AUTH] Comparing password...');
          const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
          
          if (!isPasswordValid) {
            console.error('[AUTH] Password comparison failed for user:', credentials.username);
            return null;
          }

          console.log('[AUTH] Login successful for user:', credentials.username, 'Role:', user.role);

          return {
            id: user.id.toString(),
            email: user.email || user.username || '',
            name: user.name || user.username || '',
            role: user.role,
          };
        } catch (error: any) {
          console.error('[AUTH] Error during authentication:', error.message);
          console.error('[AUTH] Error stack:', error.stack);
          return null;
        }
      }
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    })
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      console.log('[GOOGLE] signIn callback triggered');
      console.log('[GOOGLE] Provider:', account?.provider);
      console.log('[GOOGLE] User email:', user?.email);
      
      if (account?.provider === 'google') {
        try {
          const db = getConnection();
          const [rows] = await db.query(
            'SELECT * FROM users WHERE email = ? OR google_id = ?',
            [user.email, account.providerAccountId]
          ) as any[];
          
          const users = Array.isArray(rows) ? rows : (rows ? [rows] : []);
          console.log('[GOOGLE] Found users:', users.length);

          if (users.length === 0) {
            // Create new user with user role (Google OAuth uses email)
            console.log('[GOOGLE] Creating new user:', user.email);
            await db.query(
              'INSERT INTO users (email, name, role, google_id) VALUES (?, ?, ?, ?)',
              [user.email, user.name, 'user', account.providerAccountId]
            );
            console.log('[GOOGLE] User created successfully');
          } else {
            // Update google_id if not set
            if (!users[0].google_id) {
              console.log('[GOOGLE] Updating google_id for existing user');
              await db.query(
                'UPDATE users SET google_id = ? WHERE email = ?',
                [account.providerAccountId, user.email]
              );
            }
          }
        } catch (error: any) {
          console.error('[GOOGLE] Error in signIn callback:', error.message);
          throw error;
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (user) {
        token.role = (user as any).role || 'user';
        token.id = (user as any).id;
      }

      // If signing in with Google, fetch user role from database
      if (account?.provider === 'google' && user?.email) {
        const db = getConnection();
        const [users] = await db.query(
          'SELECT * FROM users WHERE email = ?',
          [user.email]
        ) as any[];

        if (users.length > 0) {
          token.role = users[0].role;
          token.id = users[0].id.toString();
        } else {
          // Default to user role if not found (shouldn't happen due to signIn callback)
          token.role = 'user';
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
      }
      return session;
    }
  },
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

