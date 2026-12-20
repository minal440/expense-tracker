import { useEffect, useState } from "react";
import { today } from "../format.js";

const EMPTY = { title: "", amount: "", category: "", date: today(), note: "" };

// Checks the form in the browser before sending it, so the user gets instant feedback.
// The backend checks the same rules again, because browser checks can be skipped.
function validate(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = "Please enter a title";
  else if (values.title.trim().length > 80) errors.title = "Keep the title under 80 characters";

  const amount = Number(values.amount);
  if (values.amount === "") errors.amount = "Please enter an amount";
  else if (Number.isNaN(amount) || amount <= 0) errors.amount = "Amount must be more than 0";
  else if (Math.round(amount * 100) / 100 !== amount) errors.amount = "Amount can have at most 2 decimal places";

  if (!values.category) errors.category = "Please choose a category";
  if (!values.date) errors.date = "Please choose a date";
  if (values.note.length > 200) errors.note = "Keep the note under 200 characters";
  return errors;
}

export default function ExpenseForm({ categories, editing, onSave, onCancel }) {
  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  // When the user clicks "Edit" on a row, fill the form with that expense.
  useEffect(() => {
    if (editing) {
      setValues({
        title: editing.title,
        amount: String(editing.amount),
        category: editing.category,
        date: editing.date.slice(0, 10),
        note: editing.note || "",
      });
    } else {
      setValues(EMPTY);
    }
    setErrors({});
  }, [editing]);

  function handleChange(e) {
    setValues({ ...values, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setSaving(true);
    const ok = await onSave({ ...values, title: values.title.trim(), amount: Number(values.amount) });
    setSaving(false);
    if (ok && !editing) setValues(EMPTY);
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? "Edit expense" : "Add an expense"}</h2>

      <label>
        Title
        <input name="title" value={values.title} onChange={handleChange} placeholder="e.g. Lunch with friends" />
        {errors.title && <span className="error">{errors.title}</span>}
      </label>

      <div className="row">
        <label>
          Amount (₹)
          <input name="amount" type="number" step="0.01" min="0" value={values.amount} onChange={handleChange} />
          {errors.amount && <span className="error">{errors.amount}</span>}
        </label>
        <label>
          Date
          <input name="date" type="date" value={values.date} onChange={handleChange} />
          {errors.date && <span className="error">{errors.date}</span>}
        </label>
      </div>

      <label>
        Category
        <select name="category" value={values.category} onChange={handleChange}>
          <option value="">Choose…</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        {errors.category && <span className="error">{errors.category}</span>}
      </label>

      <label>
        Note (optional)
        <textarea name="note" rows="2" value={values.note} onChange={handleChange} />
        {errors.note && <span className="error">{errors.note}</span>}
      </label>

      <div className="actions">
        <button type="submit" className="primary" disabled={saving}>
          {saving ? "Saving…" : editing ? "Save changes" : "Add expense"}
        </button>
        {editing && (
          <button type="button" onClick={onCancel}>Cancel</button>
        )}
      </div>
    </form>
  );
}
