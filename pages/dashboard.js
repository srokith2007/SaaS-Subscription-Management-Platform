import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [subscriptions, setSubscriptions] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [usage, setUsage] = useState([]);
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
      return;
    }
    const u = JSON.parse(stored);
    setUser(u);

    fetch(`/api/subscriptions?user_id=${u.id}`).then((r) => r.json()).then(setSubscriptions);
    fetch(`/api/invoices?user_id=${u.id}`).then((r) => r.json()).then(setInvoices);
    fetch(`/api/usage?user_id=${u.id}`).then((r) => r.json()).then(setUsage);
  }, []);

  async function handleCancel(subId) {
    await fetch('/api/cancel-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscription_id: subId }),
    });

    setSubscriptions((subs) =>
      subs.map((s) => (s.id === subId ? { ...s, status: 'canceled' } : s))
    );
  }

  function handleLogout() {
    localStorage.removeItem('user');
    router.push('/');
  }

  if (!user) return <p>Loading...</p>;

  return (
    <div>
      <h1>Dashboard</h1>
      <p>Logged in as: {user.email}</p>
      <button onClick={handleLogout}>Logout</button>

      <h2>My Subscriptions</h2>
      {subscriptions.length === 0 && <p>No subscriptions yet. <a href="/plans">View plans</a></p>}
      {subscriptions.map((sub) => (
        <div key={sub.id} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}>
          <p><strong>{sub.plan_name}</strong> - ${(sub.price_cents / 100).toFixed(2)}/{sub.interval}</p>
          <p>Status: {sub.status}</p>
          <p>Renews: {sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString() : 'N/A'}</p>
          {sub.status === 'active' && (
            <button onClick={() => handleCancel(sub.id)}>Cancel Subscription</button>
          )}
        </div>
      ))}

      <h2>Invoices</h2>
      {invoices.length === 0 && <p>No invoices yet.</p>}
      <table border="1" cellPadding="5">
        <thead>
          <tr><th>Date</th><th>Amount</th><th>Status</th></tr>
        </thead>
        <tbody>
          {invoices.map((inv) => (
            <tr key={inv.id}>
              <td>{new Date(inv.invoice_date).toLocaleDateString()}</td>
              <td>${(inv.amount_cents / 100).toFixed(2)}</td>
              <td>{inv.status}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Usage Analytics</h2>
      {usage.length === 0 && <p>No usage data yet.</p>}
      <table border="1" cellPadding="5">
        <thead>
          <tr><th>Metric</th><th>Total</th><th>Entries</th></tr>
        </thead>
        <tbody>
          {usage.map((u) => (
            <tr key={u.metric}>
              <td>{u.metric}</td>
              <td>{u.total}</td>
              <td>{u.entries}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
