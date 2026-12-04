import { neon } from '@neondatabase/serverless';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

export default async (req) => {
  try {
    const sql = neon(process.env.DATABASE_URL);

    if (req.method === 'POST') {
      const b = await req.json();

      if (b.action === 'toggle') {
        const [row] = await sql`UPDATE fees SET status = ${b.status} WHERE id = ${b.id} RETURNING *`;
        return json(row);
      }

      const [row] = await sql`
        INSERT INTO fees (client_name, amount, due_date)
        VALUES (${b.client_name}, ${Number(b.amount)}, ${b.due_date || null})
        RETURNING *`;
      return json(row, 201);
    }

    const fees = await sql`SELECT * FROM fees ORDER BY due_date`;
    return json(fees);
  } catch (e) {
    return json({ error: e.message }, 500);
  }
};

export const config = { path: '/api/fees' };
