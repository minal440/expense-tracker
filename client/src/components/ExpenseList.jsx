import { formatDate, formatMoney } from "../format.js";

export default function ExpenseList({ expenses, loading, onEdit, onDelete }) {
  if (loading) return <p className="muted">Loading expenses…</p>;
  if (expenses.length === 0) return <p className="muted">No expenses yet. Add your first one on the left.</p>;

  return (
    <table className="list">
      <thead>
        <tr>
          <th>Date</th>
          <th>Title</th>
          <th>Category</th>
          <th className="right">Amount</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {expenses.map((e) => (
          <tr key={e._id}>
            <td>{formatDate(e.date)}</td>
            <td>
              {e.title}
              {e.note && <div className="note">{e.note}</div>}
            </td>
            <td><span className="tag">{e.category}</span></td>
            <td className="right">{formatMoney(e.amount)}</td>
            <td className="right nowrap">
              <button className="link" onClick={() => onEdit(e)}>Edit</button>
              <button className="link danger" onClick={() => onDelete(e)}>Delete</button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
