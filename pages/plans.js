import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function Plans() {
  const [plans, setPlans] = useState([]);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const router = useRouter();

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));

    fetch('/api/plans')
      .then((res) => res.json())
      .then(setPlans);
  }, []);

  async function handleSubscribe(planId) {
    if (!user) {
      router.push('/');
      return;
    }

    setMessage('Processing...');

    const res = await fetch('/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: user.id, plan_id: planId }),
    });

    const data = await res.json();

    if (data.checkout_url) {
      window.location.href = data.checkout_url;
    } else if (data.id) {
      setMessage('Subscribed successfully!');
      setTimeout(() => router.push('/dashboard'), 1000);
    } else {
      setMessage(data.error || 'Something went wrong');
    }
  }

  return (
    <div>
      <h1>Subscription Plans</h1>

      {!user && <p style={{ color: 'orange' }}>Please login first to subscribe.</p>}

      {plans.map((plan) => (
        <div key={plan.id} style={{ border: '1px solid #ccc', padding: '10px', marginBottom: '10px' }}>
          <h3>{plan.name}</h3>
          <p>{plan.description}</p>
          <p>
            <strong>${(plan.price_cents / 100).toFixed(2)} / {plan.interval}</strong>
          </p>
          <p>{plan.features}</p>
          <button onClick={() => handleSubscribe(plan.id)}>Subscribe</button>
        </div>
      ))}

      {message && <p>{message}</p>}
    </div>
  );
}
