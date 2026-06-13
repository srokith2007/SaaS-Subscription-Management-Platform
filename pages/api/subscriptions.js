const pool = require('../../lib/db');

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { user_id } = req.query;
  if (!user_id) return res.status(400).json({ error: 'user_id is required' });

  const result = await pool.query(
    `SELECT s.*, p.name as plan_name, p.price_cents, p.interval
     FROM subscriptions s
     JOIN plans p ON p.id = s.plan_id
     WHERE s.user_id=$1
     ORDER BY s.created_at DESC`,
    [user_id]
  );

  res.status(200).json(result.rows);
}
