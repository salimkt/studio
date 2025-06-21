import { Pool } from 'pg';
import { products as mockProducts, Product } from '@/lib/data';

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    ssl: {
        rejectUnauthorized: true,
        ca: process.env.DB_SSL_CA?.replace(/\\n/g, '\n'),
    },
});

export async function createAndSeedProductsTable() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(255) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        sku VARCHAR(255) UNIQUE NOT NULL,
        category VARCHAR(255),
        stock INTEGER NOT NULL,
        price NUMERIC(10, 2) NOT NULL
      );
    `);

    const { rows } = await client.query('SELECT COUNT(*) FROM products');
    if (parseInt(rows[0].count, 10) === 0 && mockProducts.length > 0) {
      const insertQuery = 'INSERT INTO products (id, name, sku, category, stock, price) VALUES ($1, $2, $3, $4, $5, $6)';
      for (const product of mockProducts) {
        await client.query(insertQuery, [product.id, product.name, product.sku, product.category, product.stock, product.price]);
      }
    }
    
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error("Error during table creation or seeding:", err);
    throw err;
  } finally {
    client.release();
  }
}

export async function getProducts(): Promise<Product[]> {
    await createAndSeedProductsTable();
    const client = await pool.connect();
    try {
        const { rows } = await client.query('SELECT * FROM products ORDER BY name ASC');
        return rows.map(dbProduct => {
            const stock = Number(dbProduct.stock);
            let status: "In Stock" | "Low Stock" | "Out of Stock";

            if (stock === 0) {
                status = "Out of Stock";
            } else if (stock < 30) {
                status = "Low Stock";
            } else {
                status = "In Stock";
            }

            return {
                ...dbProduct,
                price: parseFloat(dbProduct.price),
                stock: stock,
                status: status,
            }
        });
    } catch (err) {
        console.error("Error fetching products:", err);
        return [];
    } finally {
        client.release();
    }
}


export default pool;
