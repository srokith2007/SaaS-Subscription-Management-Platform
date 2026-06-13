const pool = require('../../lib/db');
const stripe = require('../../lib/stripe');

export const config = {
  api: {
    bodyParser: false,
  },
};

function buffer(readable) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    readable.on('data', (chunk) => chunks.push(chunk));
    readable.on('end', () => resolve(Buffer.concat(chunks)));
    readable.on('error', reject);
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const buf = await buffer(req);
  const sig = req.headers['stripe-signature'];

  let event;
  try {
    event = stripe.webhooks.constructEvent(buf, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    return res.status(400).json({ error: `Webhook signature verification failed: ${err.message}` });
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const { user_id, plan_id } = session.metadata || {};
      if (user_id && plan_id) {
        await pool.query(
          `INSERT INTO subscriptions (user_id, plan_id, stripe_subscription_id, status, current_period_end)
           VALUES ($1,$2,$3,'active', NOW() + INTERVAL '1 month')`,
          [user_id, plan_id, session.subscription]
        );
      }
      break;
    }

    case 'invoice.paid': {
      const invoice = event.data.object;
      const customerId = invoice.customer;
      const userResult = await pool.query('SELECT id FROM users WHERE stripe_customer_id=$1', [customerId]);
      if (userResult.rows.length > 0) {
        await pool.query(
          `INSERT INTO invoices (user_id, stripe_invoice_id, amount_cents, status)
           VALUES ($1,$2,$3,'paid')`,
          [userResult.rows[0].id, invoice.id, invoice.amount_paid]
        );
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object;
      const customerId = invoice.customer;
      const userResult = await pool.query('SELECT id FROM users WHERE stripe_customer_id=$1', [customerId]);
      if (userResult.rows.length > 0) {
        await pool.query(
          `INSERT INTO invoices (user_id, stripe_invoice_id, amount_cents, status)
           VALUES ($1,$2,$3,'failed')`,
          [userResult.rows[0].id, invoice.id, invoice.amount_due]
        );
      }
      break;
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object;
      await pool.query(
        `UPDATE subscriptions SET status='canceled' WHERE stripe_subscription_id=$1`,
        [sub.id]
      );
      break;
    }

    default:
      // Unhandled event types are ignored
      break;
  }

  res.status(200).json({ received: true });
}
