const pool = require('../../lib/db');

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const result = await pool.query('SELECT id, email, name, role, created_at FROM users ORDER BY id ASC');
    return res.status(200).json(result.rows);
  }

  if (req.method === 'POST') {
    const { email, name } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    const result = await pool.query(
      'INSERT INTO users (email, name) VALUES ($1,$2) ON CONFLICT (email) DO NOTHING RETURNING *',
      [email, name || null]
    );

    if (result.rows.length === 0) {
      const existing = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
      return res.status(200).json(existing.rows[0]);
    }

    return res.status(201).json(result.rows[0]);
  }

  res.status(405).json({ error: 'Method not allowed' });
}
