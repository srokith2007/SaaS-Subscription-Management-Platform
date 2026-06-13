const pool = require('../../lib/db');

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const totalUsers = await pool.query('SELECT COUNT(*) FROM users');
  const activeSubs = await pool.query("SELECT COUNT(*) FROM subscriptions WHERE status='active'");
  const revenue = await pool.query("SELECT COALESCE(SUM(amount_cents),0) as total FROM invoices WHERE status='paid'");
  const planBreakdown = await pool.query(
    `SELECT p.name, COUNT(s.id) as subscriber_count
     FROM plans p LEFT JOIN subscriptions s ON s.plan_id = p.id AND s.status='active'
     GROUP BY p.name`
  );

  res.status(200).json({
    total_users: parseInt(totalUsers.rows[0].count),
    active_subscriptions: parseInt(activeSubs.rows[0].count),
    total_revenue_cents: parseInt(revenue.rows[0].total),
    plan_breakdown: planBreakdown.rows,
  });
}
