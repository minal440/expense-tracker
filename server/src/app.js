const express = require("express");
const cors = require("cors");
const expenseRoutes = require("./routes/expenseRoutes");
const { CATEGORIES } = require("./models/Expense");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const mongoose = require("mongoose");

// The app is built here and started in server.js, so tests can use it without a real server.
const app = express();

app.use(cors());
app.use(express.json({ limit: "10kb" }));

app.get("/api/health", (req, res) =>
  res.json({ status: "ok", database: { connected: mongoose.connection.readyState === 1 } })
);
app.get("/api/categories", (req, res) => res.json(CATEGORIES));
app.use("/api/expenses", expenseRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
