import { neon } from '@neondatabase/serverless';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

export default async (req) => {
  try {
    const sql = neon(process.env.DATABASE_URL);

    if (req.method === 'POST') {
      const b = await req.json();

      if (b.action === 'toggle') {
        const [row] = await sql`UPDATE tasks SET status = ${b.status} WHERE id = ${b.id} RETURNING *`;
        return json(row);
      }

      const cid = b.case_id ? Number(b.case_id) : null;
      const [row] = await sql`
        INSERT INTO tasks (title, assigned_to, due_date, case_id)
        VALUES (${b.title}, ${b.assigned_to || null}, ${b.due_date || null}, ${cid})
        RETURNING *`;
      return json(row, 201);
    }

    const tasks = await sql`
      SELECT t.*, c.title AS case_title
      FROM tasks t LEFT JOIN cases c ON c.id = t.case_id
      ORDER BY t.status, t.due_date`;
    return json(tasks);
  } catch (e) {
    return json({ error: e.message }, 500);
  }
};

export const config = { path: '/api/tasks' };
