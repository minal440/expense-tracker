const mongoose = require("mongoose");

// The categories a user can choose from. The frontend uses the same list.
const CATEGORIES = ["Food", "Transport", "Shopping", "Bills", "Health", "Entertainment", "Education", "Other"];

// A schema describes what one expense looks like and which rules it must follow.
const expenseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxlength: [80, "Title must be 80 characters or fewer"],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
      max: [10000000, "Amount is too large"],
      validate: {
        validator: (amount) => Math.round(amount * 100) / 100 === amount,
        message: "Amount can have at most 2 decimal places",
      },
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: { values: CATEGORIES, message: "Category must be one of: " + CATEGORIES.join(", ") },
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    note: {
      type: String,
      trim: true,
      maxlength: [200, "Note must be 200 characters or fewer"],
      default: "",
    },
  },
  { timestamps: true, bufferCommands: false } // adds timestamps and fails fast when disconnected
);

const Expense = mongoose.model("Expense", expenseSchema);

module.exports = { Expense, CATEGORIES };
