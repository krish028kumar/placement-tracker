const ORDER = ['Total', 'Applied', 'OA', 'Interview', 'Offer', 'Rejected'];

export default function StatCards({ stats }) {
  return (
    <div className="stats">
      {ORDER.map((k) => (
        <div key={k} className={`stat s-${k.toLowerCase()}`}>
          <span className="stat-num">{stats?.[k] ?? 0}</span>
          <span className="stat-label">{k}</span>
        </div>
      ))}
    </div>
  );
}
