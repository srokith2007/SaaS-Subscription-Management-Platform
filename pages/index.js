import { useState } from 'react';
import { useRouter } from 'next/router';

export default function Home() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  async function handleLogin(e) {
    e.preventDefault();
    setError('');

    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, name }),
    });

    if (!res.ok) {
      setError('Failed to login/register');
      return;
    }

    const user = await res.json();
    localStorage.setItem('user', JSON.stringify(user));
    router.push('/dashboard');
  }

  return (
    <div>
      <h1>SaaS Subscription Platform</h1>
      <p>Enter your email to login or create an account.</p>

      <form onSubmit={handleLogin}>
        <div style={{ marginBottom: '10px' }}>
          <label>Email: </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div style={{ marginBottom: '10px' }}>
          <label>Name (optional): </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <button type="submit">Login / Register</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <hr />
      <p>
        Admin login? Use email: <code>admin@example.com</code>
      </p>
    </div>
  );
}
