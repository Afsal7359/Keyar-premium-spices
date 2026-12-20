import Link from 'next/link';

export default function NotFound() {
  return (
    <div style={{ textAlign: 'center', padding: '120px 5vw' }}>
      <h2 style={{ fontSize: '2rem', marginBottom: '16px' }}>Page Not Found</h2>
      <p style={{ color: 'var(--mute)', marginBottom: '24px' }}>
        We could not find what you were looking for in our reserve catalog.
      </p>
      <Link href="/shop" className="btn btn-primary">
        Back to Collection
      </Link>
    </div>
  );
}
