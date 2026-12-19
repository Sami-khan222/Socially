export default function PostSkeleton() {
  return (
    <div className="card post" aria-hidden>
      <div className="post-head">
        <div className="skeleton" style={{ width: 40, height: 40, borderRadius: '50%' }} />
        <div style={{ flex: 1 }}><div className="skeleton" style={{ height: 12, width: '35%', marginBottom: 8 }} /><div className="skeleton" style={{ height: 10, width: '22%' }} /></div>
      </div>
      <div className="skeleton" style={{ height: 12, margin: '16px 0 8px' }} />
      <div className="skeleton" style={{ height: 12, width: '70%' }} />
      <div className="skeleton" style={{ height: 180, margin: '14px 0' }} />
    </div>
  );
}
