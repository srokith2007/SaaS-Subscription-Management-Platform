// Run with: node lib/initDb.js
const pool = require('./db');

const SQL = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255),
  role VARCHAR(20) DEFAULT 'user', -- 'user' or 'admin'
  stripe_customer_id VARCHAR(255),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS plans (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL,
  interval VARCHAR(20) NOT NULL DEFAULT 'month', -- month or year
  stripe_price_id VARCHAR(255),
  features TEXT
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  plan_id INTEGER REFERENCES plans(id),
  stripe_subscription_id VARCHAR(255),
  status VARCHAR(20) DEFAULT 'active', -- active, canceled, past_due
  current_period_end TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS invoices (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  subscription_id INTEGER REFERENCES subscriptions(id),
  stripe_invoice_id VARCHAR(255),
  amount_cents INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'paid', -- paid, open, failed
  invoice_date TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS usage_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  metric VARCHAR(50) NOT NULL, -- e.g. 'api_calls', 'storage_mb'
  value INTEGER NOT NULL DEFAULT 1,
  logged_at TIMESTAMP DEFAULT NOW()
);
`;

const SEED_PLANS = `
INSERT INTO plans (name, description, price_cents, interval, features)
SELECT * FROM (VALUES
  ('Free', 'Basic plan for individuals', 0, 'month', 'Up to 100 API calls/mo'),
  ('Pro', 'For growing teams', 2900, 'month', 'Up to 10,000 API calls/mo, email support'),
  ('Enterprise', 'For large organizations', 9900, 'month', 'Unlimited API calls, priority support')
) AS v
WHERE NOT EXISTS (SELECT 1 FROM plans);
`;

const SEED_ADMIN = `
INSERT INTO users (email, name, role)
SELECT 'admin@example.com', 'Admin User', 'admin'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin');
`;

async function init() {
  try {
    await pool.query(SQL);
    await pool.query(SEED_PLANS);
    await pool.query(SEED_ADMIN);
    console.log('Database initialized successfully.');
  } catch (err) {
    console.error('Error initializing database:', err);
  } finally {
    await pool.end();
  }
}

init();
