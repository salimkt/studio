import { Pool } from 'pg';

// psql 'postgres://avnadmin:AVNS_s3P_sUj1C8WNX9aAiP2@pg-2e9a840b-salimkt25-d146.h.aivencloud.com:10836/defaultdb?sslmode=require'

const pool = new Pool({
    user: "avnadmin",
    password: "AVNS_s3P_sUj1C8WNX9aAiP2",
    host: "pg-2e9a840b-salimkt25-d146.h.aivencloud.com",
    port: 10836,
    database: "defaultdb",
    ssl: {
        rejectUnauthorized: true,
        ca: `-----BEGIN CERTIFICATE-----
MIIEQTCCAqmgAwIBAgIUKTO5Opl/iHuZUlabaYIWYLS+pCAwDQYJKoZIhvcNAQEM
BQAwOjE4MDYGA1UEAwwvMzdiOWVkOWItZDkyNy00MmM0LWJiYWYtNmZlNGJlNzNm
YzY4IFByb2plY3QgQ0EwHhcNMjQwOTAxMDE0NjUyWhcNMzQwODMwMDE0NjUyWjA6
MTgwNgYDVQQDDC8zN2I5ZWQ5Yi1kOTI3LTQyYzQtYmJhZi02ZmU0YmU3M2ZjNjgg
UHJvamVjdCBDQTCCAaIwDQYJKoZIhvcNAQEBBQADggGPADCCAYoCggGBAK1VpeYs
Zb/mC6XpsL2jo9ezXrc7KIkUVSoGKywQdd0S2RWrx4+7MGvB1PXDIdOqYWXqJ0mz
Q9VbfRTinSR9ZNhN+sg8hGagNI2l1lzZXCoyZO/wTlkkgOiMyOpQQQbBhx6VUyr7
SQi2K7K5+5tHtSUfimdN9ldfwTJn4F4Pn9a53iI9TsUNNeBvJDwLqbizjcybNHLC
WG4ON4tvQ57STMvDaNOuY4VkgvvYRTchv2LzBsfJKeWRuzmRcVP6Sf2wE4QXqLnP
YFDk/WZKDY1n6bXClvE6mzmPTqbELI4Hz22EvEegy/hnLuMfH7HCtsEBQ97RklHX
QHVu5g65smUfMQd4a5kZ+wgBf8aIhWjRqtfNga5tUdkL822pw0v/4qhcL4NmTZuw
9vYw2gjWLJNc4lctkKFkyMOTQNoz6YYtwSak6dbMt72f007hHsW0z5s2ULyAbyv8
+LFpa0lmUMsdm/TRP48daBxfiHnowsy+n+vLMgMgiXUuCtzR4MQ778wJcQIDAQAB
oz8wPTAdBgNVHQ4EFgQU7DN7ftC2Mg79b9d1mn1ufUyTZ8kwDwYDVR0TBAgwBgEB
/wIBADALBgNVHQ8EBAMCAQYwDQYJKoZIhvcNAQEMBQADggGBAE8NxmsJop3I/zs8
AkXThBJB9e6kAs/RURFUhf/dv+4Ey6ezK7h3/kyIfq/txAgc5z1xym8s5sSpRg4o
9RQkJvLKEliQlEaeLxszQrK4WDiysx6AsiQ0d69uoIg049o+z07cvv1uekEc4alx
/rAaaY6KArIgAbvor5jx54RmxFZR6Ou2GkA2rjZ2jNNufe6BJO+TDI84MpmsoKpj
IX8ORX0/kwf0/KV2F5xY6TNN8XANiKJ8FyrIK/tbmAuha83eAAAMyo/VBYMO8Wka
4MYMX3YiIQ7NqpERvLqWN3jGFaT/QLlX1VWpXeuvA9V4t9VoL82uThJ4w7FOpQmB
IUiQRAuyFpcSUkgkAxb+AlGiX/yzGI3CTJyrhxBvBVuWnAClroCj9UJorgAdwioZ
ogPFGm1rIZtrt1oEQsrZFGolB8qXKhsB68RQXTjtQBjoXo5mTd6PPpuiwKnzjO92
MwQ2kby4Hg5JJaN7MtNJVYhCkyQq4x8yT04q0gGsDt1lInT2zA==
-----END CERTIFICATE-----`.replace(/\\n/g, '\n'),
    },
});

export async function setupDatabase() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS invoices (
        id SERIAL PRIMARY KEY,
        user_id UUID NOT NULL,
        customer_name TEXT NOT NULL,
        amount DECIMAL(10, 2) NOT NULL,
        status TEXT CHECK (status IN ('paid', 'unpaid', 'overdue')) DEFAULT 'unpaid',
        due_date DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create an index on user_id for faster lookups
    await client.query('CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON invoices(user_id);');
    
    await client.query('COMMIT');
    console.log("Database setup complete. 'invoices' table is ready.");
  } catch (err) {
    await client.query('ROLLBACK');
    console.error("Error during database setup:", err);
    throw err;
  } finally {
    client.release();
  }
}

export default pool;
