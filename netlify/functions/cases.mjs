import { neon } from '@neondatabase/serverless';

export default async () => {
  try {
    const sql = neon(process.env.DATABASE_URL);
    const cases = await sql`SELECT * FROM cases ORDER BY next_hearing_date`;
    return new Response(JSON.stringify(cases, null, 2), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

export const config = {
  path: "/api/cases"
};
-- FRESH START (purana demo data replace hoga)
DROP TABLE IF EXISTS fees;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS cases;
DROP TABLE IF EXISTS clients;

CREATE TABLE clients (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE cases (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  cnr TEXT,
  client_id INT REFERENCES clients(id),
  client_name TEXT,
  court_name TEXT DEFAULT 'Karkardooma Court',
  court_hall TEXT,
  stage TEXT,
  next_hearing_date DATE,
  item_number INT,
  vc_link TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE tasks (
  id SERIAL PRIMARY KEY,
  case_id INT REFERENCES cases(id),
  title TEXT NOT NULL,
  assigned_to TEXT,
  due_date DATE,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE fees (
  id SERIAL PRIMARY KEY,
  client_name TEXT,
  amount NUMERIC(10,2),
  due_date DATE,
  status TEXT DEFAULT 'due',
  created_at TIMESTAMP DEFAULT NOW()
);

-- DEMO DATA
INSERT INTO clients (name, phone, address) VALUES
('Sunita Devi', '+919022222222', 'Dilshad Garden, Delhi'),
('Ramesh Kumar', '+919811111111', 'Seelampur, Delhi'),
('Verma Traders', '+919833333333', 'Laxmi Nagar, Delhi'),
('Amit Singh', '+919844444444', 'Preet Vihar, Delhi');

INSERT INTO cases (title, cnr, client_id, client_name, court_hall, stage, next_hearing_date, item_number) VALUES
('Sunita Devi vs. Municipal Corporation', 'DLCT01-000898-2025', 1, 'Sunita Devi', 'Court 04', 'Interim injunction', CURRENT_DATE, 12),
('State vs. Ramesh Kumar', 'CRL(DLSB)-001234-2025', 2, 'Ramesh Kumar', 'Court 12', 'Bail arguments', CURRENT_DATE, 7),
('Verma Traders vs. Om Textiles', 'DLCT01-000912-2025', 3, 'Verma Traders', 'Court 21', 'Plaintiff evidence', CURRENT_DATE + 3, 21),
('Amit Singh vs. Delhi Administration', 'DCHCI-004321-2025', 4, 'Amit Singh', 'Court 08', 'Counter affidavit due', CURRENT_DATE + 5, 3),
('State vs. Mohan Lal', 'CRL(DLSB)-002210-2025', 2, 'Ramesh Kumar', 'Court 12', 'Charge framing', CURRENT_DATE + 1, 18),
('Sharma & Associates vs. RWA Dwarka', 'DLCT01-000920-2025', 1, 'Sunita Devi', 'Court 04', 'Final arguments', CURRENT_DATE + 10, 5);

INSERT INTO tasks (case_id, title, assigned_to, due_date, status) VALUES
(1, 'Reply affidavit draft karo', 'Rohit (Junior)', CURRENT_DATE, 'pending'),
(3, 'Witness list court mein file karo', 'Priya (Junior)', CURRENT_DATE + 2, 'pending'),
(2, 'Bail papers ki xerox nikalo', 'Mohan (Clerk)', CURRENT_DATE - 1, 'done'),
(4, 'Counter affidavit collect karo', 'Rohit (Junior)', CURRENT_DATE + 3, 'pending');

INSERT INTO fees (client_name, amount, due_date, status) VALUES
('Sunita Devi', 25000, CURRENT_DATE + 5, 'due'),
('Verma Traders', 45000, CURRENT_DATE - 3, 'due'),
('Amit Singh', 15000, CURRENT_DATE + 15, 'due'),
('Ramesh Kumar', 30000, CURRENT_DATE - 10, 'paid');
