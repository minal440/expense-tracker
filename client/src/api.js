// All calls to the backend go through this one helper, so errors are handled the same way everywhere.
async function request(path, options = {}) {
  let res;
  try {
    res = await fetch("/api" + path, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    // The backend sends { message, errors? }
    const details = data.errors ? ": " + data.errors.join(", ") : "";
    throw new Error((data.message || "Request failed") + details);
  }
  return data;
}

function toQuery(filters) {
  const params = new URLSearchParams();
  if (filters.category) params.set("category", filters.category);
  if (filters.month) params.set("month", filters.month);
  if (filters.search) params.set("search", filters.search);
  const q = params.toString();
  return q ? "?" + q : "";
}

export const api = {
  getCategories: () => request("/categories"),
  getExpenses: (filters) => request("/expenses" + toQuery(filters)),
  getSummary: (filters) => request("/expenses/summary" + toQuery(filters)),
  createExpense: (expense) => request("/expenses", { method: "POST", body: JSON.stringify(expense) }),
  updateExpense: (id, expense) => request("/expenses/" + id, { method: "PUT", body: JSON.stringify(expense) }),
  deleteExpense: (id) => request("/expenses/" + id, { method: "DELETE" }),
};
