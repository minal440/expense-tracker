import { formatMoney } from "../format.js";

export default function Summary({ summary }) {
  if (!summary) return null;
  const max = Math.max(...summary.byCategory.map((c) => c.total), 1);

  return (
    <div className="card">
      <div className="total">
        <span className="muted">Total spent</span>
        <strong>{formatMoney(summary.total)}</strong>
        <span className="muted">{summary.count} expense{summary.count === 1 ? "" : "s"}</span>
      </div>
      {summary.byCategory.map((c) => (
        <div key={c.category} className="bar-row">
          <span className="bar-label">{c.category}</span>
          <div className="bar"><div style={{ width: `${(c.total / max) * 100}%` }} /></div>
          <span className="bar-value">{formatMoney(c.total)}</span>
        </div>
      ))}
    </div>
  );
}
