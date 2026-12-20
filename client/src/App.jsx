import { useCallback, useEffect, useState } from "react";
import { api } from "./api.js";
import ExpenseForm from "./components/ExpenseForm.jsx";
import ExpenseList from "./components/ExpenseList.jsx";
import Summary from "./components/Summary.jsx";
import Filters from "./components/Filters.jsx";

export default function App() {
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filters, setFilters] = useState({ category: "", month: "", search: "" });
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState(null); // { type: "error" | "success", text }

  // Loads the list and the totals for the current filters.
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [list, totals] = await Promise.all([api.getExpenses(filters), api.getSummary(filters)]);
      setExpenses(list);
      setSummary(totals);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    api.getCategories().then(setCategories).catch((err) => setMessage({ type: "error", text: err.message }));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Returns true when saving worked, so the form knows to clear itself.
  async function handleSave(values) {
    try {
      if (editing) {
        await api.updateExpense(editing._id, values);
        setMessage({ type: "success", text: "Expense updated" });
        setEditing(null);
      } else {
        await api.createExpense(values);
        setMessage({ type: "success", text: "Expense added" });
      }
      await loadData();
      return true;
    } catch (err) {
      setMessage({ type: "error", text: err.message });
      return false;
    }
  }

  async function handleDelete(expense) {
    if (!window.confirm(`Delete "${expense.title}"?`)) return;
    try {
      await api.deleteExpense(expense._id);
      if (editing && editing._id === expense._id) setEditing(null);
      setMessage({ type: "success", text: "Expense deleted" });
      await loadData();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    }
  }

  return (
    <div className="page">
      <header>
        <h1>Expense Tracker</h1>
        <p className="muted">Record what you spend and see where your money goes.</p>
      </header>

      {message && (
        <div className={`alert ${message.type}`}>
          {message.text}
          <button className="link" onClick={() => setMessage(null)}>Dismiss</button>
        </div>
      )}

      <div className="layout">
        <aside>
          <ExpenseForm
            categories={categories}
            editing={editing}
            onSave={handleSave}
            onCancel={() => setEditing(null)}
          />
          <Summary summary={summary} />
        </aside>

        <main className="card">
          <div className="list-header">
            <h2>Expenses</h2>
            <Filters categories={categories} filters={filters} onChange={setFilters} />
          </div>
          <ExpenseList expenses={expenses} loading={loading} onEdit={setEditing} onDelete={handleDelete} />
        </main>
      </div>
    </div>
  );
}
