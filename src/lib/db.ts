import { Pool } from 'pg';
import { Customer, Invoice } from './data';

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false, // Required for Supabase, but use with caution
    },
});

export async function setupDatabase() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    
    // Drop existing tables if they exist to ensure a clean setup
    await client.query('DROP TABLE IF EXISTS invoices, customers CASCADE;');
    
    await client.query(`
      CREATE TABLE IF NOT EXISTS customers (
        id SERIAL PRIMARY KEY,
        user_id UUID NOT NULL,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id SERIAL PRIMARY KEY,
        user_id UUID NOT NULL,
        customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
        customer_name TEXT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        status TEXT CHECK (status IN ('paid', 'pending', 'overdue')) DEFAULT 'pending',
        due_date DATE NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query('CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON invoices(user_id);');
    await client.query('CREATE INDEX IF NOT EXISTS idx_customers_user_id ON customers(user_id);');
    
    await client.query('COMMIT');
    console.log("Database setup complete. 'customers' and 'invoices' tables are ready.");
  } catch (err) {
    await client.query('ROLLBACK');
    console.error("Error during database setup:", err);
    throw err;
  } finally {
    client.release();
  }
}

export async function getInvoices(userId: string) {
    try {
        const result = await pool.query<Invoice>('SELECT * FROM invoices WHERE user_id = $1 ORDER BY due_date DESC', [userId]);
        return result.rows;
    } catch (error) {
        console.error('Failed to fetch invoices:', error);
        throw new Error('Failed to fetch invoices.');
    }
}

export async function getInvoiceById(id: number, userId: string) {
    try {
        const result = await pool.query<Invoice>('SELECT * FROM invoices WHERE id = $1 AND user_id = $2', [id, userId]);
        return result.rows[0];
    } catch (error) {
        console.error('Failed to fetch invoice:', error);
        throw new Error('Failed to fetch invoice.');
    }
}

export async function getCustomers(userId: string) {
    try {
        const result = await pool.query<Customer>('SELECT * FROM customers WHERE user_id = $1 ORDER BY name ASC', [userId]);
        return result.rows;
    } catch (error) {
        console.error('Failed to fetch customers:', error);
        throw new Error('Failed to fetch customers.');
    }
}

export async function getCustomerById(id: number, userId: string) {
    try {
        const result = await pool.query<Customer>('SELECT * FROM customers WHERE id = $1 AND user_id = $2', [id, userId]);
        return result.rows[0];
    } catch (error) {
        console.error('Failed to fetch customer:', error);
        throw new Error('Failed to fetch customer.');
    }
}


export default pool;
