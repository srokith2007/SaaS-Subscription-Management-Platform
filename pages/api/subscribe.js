const pool = require('../../lib/db');
const stripe = require('../../lib/stripe');

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { user_id, plan_id } = req.body;
  if (!user_id || !plan_id) {
    return res.status(400).json({ error: 'user_id and plan_id are required' });
  }

  const userResult = await pool.query('SELECT * FROM users WHERE id=$1', [user_id]);
  const planResult = await pool.query('SELECT * FROM plans WHERE id=$1', [plan_id]);

  if (userResult.rows.length === 0) return res.status(404).json({ error: 'User not found' });
  if (planResult.rows.length === 0) return res.status(404).json({ error: 'Plan not found' });

  const user = userResult.rows[0];
  const plan = planResult.rows[0];

  // Ensure Stripe customer exists
  let customerId = user.stripe_customer_id;
  if (!customerId) {
    const customer = await stripe.customers.create({ email: user.email, name: user.name });
    customerId = customer.id;
    await pool.query('UPDATE users SET stripe_customer_id=$1 WHERE id=$2', [customerId, user_id]);
  }

  // Free plan: no Stripe checkout needed, just record subscription
  if (plan.price_cents === 0) {
    const sub = await pool.query(
      `INSERT INTO subscriptions (user_id, plan_id, status, current_period_end)
       VALUES ($1,$2,'active', NOW() + INTERVAL '1 month') RETURNING *`,
      [user_id, plan_id]
    );
    return res.status(201).json(sub.rows[0]);
  }

  // Paid plan: create Stripe Checkout session
  if (!plan.stripe_price_id) {
    return res.status(400).json({ error: 'Plan is missing a Stripe price ID. Configure it first.' });
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    mode: 'subscription',
    line_items: [{ price: plan.stripe_price_id, quantity: 1 }],
    success_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/dashboard?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/plans?canceled=true`,
    metadata: { user_id: String(user_id), plan_id: String(plan_id) },
  });

  return res.status(200).json({ checkout_url: session.url });
}
