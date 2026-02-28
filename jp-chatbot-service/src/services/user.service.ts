import pool from '../config/database';

export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  createdAt: Date;
  updatedAt: Date;
}

export class UserService {
  /**
   * Get user by ID
   */
  async getUserById(userId: number): Promise<User | null> {
    try {
      const result = await pool.query(
        'SELECT id, email, "firstName", "lastName", role, "createdAt", "updatedAt" FROM "User" WHERE id = $1',
        [userId]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error fetching user by ID:', error);
      throw error;
    }
  }

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const result = await pool.query(
        'SELECT id, email, "firstName", "lastName", role, "createdAt", "updatedAt" FROM "User" WHERE email = $1',
        [email]
      );

      if (result.rows.length === 0) {
        return null;
      }

      return result.rows[0];
    } catch (error) {
      console.error('Error fetching user by email:', error);
      throw error;
    }
  }
}
