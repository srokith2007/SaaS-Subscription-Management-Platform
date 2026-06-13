const pool = require('../../lib/db');

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { user_id, metric, value } = req.body;
    if (!user_id || !metric) return res.status(400).json({ error: 'user_id and metric are required' });

    const result = await pool.query(
      'INSERT INTO usage_logs (user_id, metric, value) VALUES ($1,$2,$3) RETURNING *',
      [user_id, metric, value || 1]
    );
    return res.status(201).json(result.rows[0]);
  }

  if (req.method === 'GET') {
    const { user_id } = req.query;
    if (!user_id) return res.status(400).json({ error: 'user_id is required' });

    const result = await pool.query(
      `SELECT metric, SUM(value) as total, COUNT(*) as entries
       FROM usage_logs WHERE user_id=$1
       GROUP BY metric`,
      [user_id]
    );
    return res.status(200).json(result.rows);
  }

  res.status(405).json({ error: 'Method not allowed' });
}
