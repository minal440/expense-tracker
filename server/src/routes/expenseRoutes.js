const express = require("express");
const validateObjectId = require("../middleware/validateObjectId");
const {
  listExpenses,
  getSummary,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
} = require("../controllers/expenseController");

const router = express.Router();

router.get("/", listExpenses);
router.get("/summary", getSummary); // must come before "/:id"
router.post("/", createExpense);
router.get("/:id", validateObjectId, getExpense);
router.put("/:id", validateObjectId, updateExpense);
router.delete("/:id", validateObjectId, deleteExpense);

module.exports = router;
