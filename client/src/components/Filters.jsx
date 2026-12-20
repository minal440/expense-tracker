export default function Filters({ categories, filters, onChange }) {
  return (
    <div className="filters">
      <label>
        Category
        <select value={filters.category} onChange={(e) => onChange({ ...filters, category: e.target.value })}>
          <option value="">All</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        Month
        <input type="month" value={filters.month} onChange={(e) => onChange({ ...filters, month: e.target.value })} />
      </label>
      {(filters.category || filters.month) && (
        <button className="link" onClick={() => onChange({ category: "", month: "" })}>Clear filters</button>
      )}
    </div>
  );
}
