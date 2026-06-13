export default function App({ Component, pageProps }) {
  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <nav style={{ marginBottom: '20px', borderBottom: '1px solid #ccc', paddingBottom: '10px' }}>
        <a href="/" style={{ marginRight: '10px' }}>Home</a>
        <a href="/plans" style={{ marginRight: '10px' }}>Plans</a>
        <a href="/dashboard" style={{ marginRight: '10px' }}>Dashboard</a>
        <a href="/admin" style={{ marginRight: '10px' }}>Admin</a>
      </nav>
      <Component {...pageProps} />
    </div>
  );
}
