const { Expense, CATEGORIES } = require("../models/Expense");

// Only these fields may be set by the user. Anything else in the request is ignored.
const ALLOWED_FIELDS = ["title", "amount", "category", "date", "note"];

function pickAllowed(body) {
  const data = {};
  for (const field of ALLOWED_FIELDS) {
    if (body[field] !== undefined) data[field] = body[field];
  }
  return data;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Builds the MongoDB filter from ?category=Food&month=2026-12
function buildFilter(query) {
  const filter = {};

  if (query.search) {
    filter.title = { $regex: escapeRegex(query.search), $options: "i" };
  }

  if (query.category) {
    if (!CATEGORIES.includes(query.category)) {
      const err = new Error("Unknown category: " + query.category);
      err.status = 400;
      throw err;
    }
    filter.category = query.category;
  }

  if (query.month) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(query.month)) {
      const err = new Error("Month must look like YYYY-MM, for example 2026-12");
      err.status = 400;
      throw err;
    }
    const [year, month] = query.month.split("-").map(Number);
    const start = new Date(Date.UTC(year, month - 1, 1));
    const end = new Date(Date.UTC(year, month, 1));
    filter.date = { $gte: start, $lt: end };
  }

  return filter;
}

// GET /api/expenses
async function listExpenses(req, res, next) {
  try {
    const filter = buildFilter(req.query);
    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    next(err);
  }
}

// GET /api/expenses/summary  -> total and total per category
async function getSummary(req, res, next) {
  try {
    const filter = buildFilter(req.query);
    const byCategory = await Expense.aggregate([
      { $match: filter },
      { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $sort: { total: -1 } },
    ]);
    const total = byCategory.reduce((sum, c) => sum + c.total, 0);
    res.json({
      total: Math.round(total * 100) / 100,
      count: byCategory.reduce((sum, c) => sum + c.count, 0),
      byCategory: byCategory.map((c) => ({ category: c._id, total: Math.round(c.total * 100) / 100, count: c.count })),
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/expenses/:id
async function getExpense(req, res, next) {
  try {
    const expense = await Expense.findById(req.params.id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json(expense);
  } catch (err) {
    next(err);
  }
}

// POST /api/expenses
async function createExpense(req, res, next) {
  try {
    const expense = await Expense.create(pickAllowed(req.body));
    res.status(201).json(expense);
  } catch (err) {
    next(err);
  }
}

// PUT /api/expenses/:id
async function updateExpense(req, res, next) {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, pickAllowed(req.body), {
      new: true, // return the updated document
      runValidators: true, // apply the same rules as when creating
    });
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json(expense);
  } catch (err) {
    next(err);
  }
}

// DELETE /api/expenses/:id
async function deleteExpense(req, res, next) {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    res.json({ message: "Expense deleted", id: expense._id });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listExpenses,
  getSummary,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
  buildFilter,
};
