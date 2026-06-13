const pool = require('../../lib/db');

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const result = await pool.query('SELECT * FROM plans ORDER BY price_cents ASC');
    return res.status(200).json(result.rows);
  }

  if (req.method === 'POST') {
    // Admin: create a new plan
    const { name, description, price_cents, interval, features } = req.body;
    const result = await pool.query(
      'INSERT INTO plans (name, description, price_cents, interval, features) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [name, description, price_cents, interval || 'month', features]
    );
    return res.status(201).json(result.rows[0]);
  }

  res.status(405).json({ error: 'Method not allowed' });
}
