import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function Admin() {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [newPlan, setNewPlan] = useState({ name: '', description: '', price_cents: '', interval: 'month', features: '' });
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
      return;
    }
    const u = JSON.parse(stored);
    if (u.role !== 'admin') {
      router.push('/dashboard');
      return;
    }
    setUser(u);

    fetch('/api/admin/stats').then((r) => r.json()).then(setStats);
    fetch('/api/users').then((r) => r.json()).then(setUsers);
    fetch('/api/plans').then((r) => r.json()).then(setPlans);
  }, []);

  async function handleCreatePlan(e) {
    e.preventDefault();
    const res = await fetch('/api/plans', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...newPlan,
        price_cents: parseInt(newPlan.price_cents, 10) || 0,
      }),
    });

    if (res.ok) {
      const plan = await res.json();
      setPlans((p) => [...p, plan]);
      setNewPlan({ name: '', description: '', price_cents: '', interval: 'month', features: '' });
      setMessage('Plan created.');
    } else {
      setMessage('Failed to create plan.');
    }
  }

  if (!user) return <p>Loading...</p>;

  return (
    <div>
      <h1>Admin Panel</h1>
      <p>Welcome, {user.email} (admin)</p>

      <h2>Overview</h2>
      {stats && (
        <ul>
          <li>Total Users: {stats.total_users}</li>
          <li>Active Subscriptions: {stats.active_subscriptions}</li>
          <li>Total Revenue: ${(stats.total_revenue_cents / 100).toFixed(2)}</li>
        </ul>
      )}

      {stats && (
        <>
          <h3>Plan Breakdown</h3>
          <table border="1" cellPadding="5">
            <thead>
              <tr><th>Plan</th><th>Subscribers</th></tr>
            </thead>
            <tbody>
              {stats.plan_breakdown.map((p) => (
                <tr key={p.name}>
                  <td>{p.name}</td>
                  <td>{p.subscriber_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <h2>All Users</h2>
      <table border="1" cellPadding="5">
        <thead>
          <tr><th>ID</th><th>Email</th><th>Name</th><th>Role</th><th>Created</th></tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.email}</td>
              <td>{u.name || '-'}</td>
              <td>{u.role}</td>
              <td>{new Date(u.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>All Plans</h2>
      <table border="1" cellPadding="5">
        <thead>
          <tr><th>ID</th><th>Name</th><th>Price</th><th>Interval</th></tr>
        </thead>
        <tbody>
          {plans.map((p) => (
            <tr key={p.id}>
              <td>{p.id}</td>
              <td>{p.name}</td>
              <td>${(p.price_cents / 100).toFixed(2)}</td>
              <td>{p.interval}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Create New Plan</h2>
      <form onSubmit={handleCreatePlan}>
        <div>
          <label>Name: </label>
          <input value={newPlan.name} onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })} required />
        </div>
        <div>
          <label>Description: </label>
          <input value={newPlan.description} onChange={(e) => setNewPlan({ ...newPlan, description: e.target.value })} />
        </div>
        <div>
          <label>Price (cents): </label>
          <input type="number" value={newPlan.price_cents} onChange={(e) => setNewPlan({ ...newPlan, price_cents: e.target.value })} required />
        </div>
        <div>
          <label>Interval: </label>
          <select value={newPlan.interval} onChange={(e) => setNewPlan({ ...newPlan, interval: e.target.value })}>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
        </div>
        <div>
          <label>Features: </label>
          <input value={newPlan.features} onChange={(e) => setNewPlan({ ...newPlan, features: e.target.value })} />
        </div>
        <button type="submit">Create Plan</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}
