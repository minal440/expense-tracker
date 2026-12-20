export default function Filters({ categories, filters, onChange }) {
  return (
    <div className="filters">
      <label>
        Search
        <input type="search" value={filters.search} onChange={(e) => onChange({ ...filters, search: e.target.value })} />
      </label>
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
      {(filters.category || filters.month || filters.search) && (
        <button className="link" onClick={() => onChange({ category: "", month: "", search: "" })}>Clear filters</button>
      )}
    </div>
  );
}
