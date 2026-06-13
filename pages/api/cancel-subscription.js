const pool = require('../../lib/db');
const stripe = require('../../lib/stripe');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { subscription_id } = req.body;
  if (!subscription_id) return res.status(400).json({ error: 'subscription_id is required' });

  const result = await pool.query('SELECT * FROM subscriptions WHERE id=$1', [subscription_id]);
  if (result.rows.length === 0) return res.status(404).json({ error: 'Subscription not found' });

  const sub = result.rows[0];

  if (sub.stripe_subscription_id) {
    try {
      await stripe.subscriptions.cancel(sub.stripe_subscription_id);
    } catch (err) {
      // continue even if Stripe cancellation fails (e.g. already canceled)
    }
  }

  await pool.query("UPDATE subscriptions SET status='canceled' WHERE id=$1", [subscription_id]);

  res.status(200).json({ success: true });
}
