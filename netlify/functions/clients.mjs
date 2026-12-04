import { neon } from '@neondatabase/serverless';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

export default async (req) => {
  try {
    const sql = neon(process.env.DATABASE_URL);

    if (req.method === 'POST') {
      const b = await req.json();
      const [row] = await sql`
        INSERT INTO clients (name, phone, address)
        VALUES (${b.name}, ${b.phone || null}, ${b.address || null})
        RETURNING *`;
      return json(row, 201);
    }

    const clients = await sql`
      SELECT c.*, (SELECT COUNT(*) FROM cases k WHERE k.client_id = c.id) AS case_count
      FROM clients c ORDER BY c.id`;
    return json(clients);
  } catch (e) {
    return json({ error: e.message }, 500);
  }
};

export const config = { path: '/api/clients' };
