// Shown instantly while a product page that was not prefetched yet loads.
export default function Loading() {
  const block = (h: string, w = '100%') => (
    <div style={{ height: h, width: w, borderRadius: '12px', background: 'rgba(255,255,255,0.05)' }} />
  );
  return (
    <div style={{ padding: '30px 5vw 100px' }}>
      <div
        className="container"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '48px' }}
      >
        <div style={{ aspectRatio: '1', borderRadius: '24px', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', paddingTop: '20px' }}>
          {block('18px', '30%')}
          {block('48px', '80%')}
          {block('16px', '60%')}
          {block('90px')}
          {block('56px')}
          {block('52px', '70%')}
        </div>
      </div>
    </div>
  );
}
