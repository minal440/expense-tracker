const { Expense } = require("../src/models/Expense");

// validateSync() checks the schema rules without needing a database.
function errorsFor(data) {
  const err = new Expense(data).validateSync();
  return err ? Object.keys(err.errors) : [];
}

const valid = { title: "Lunch", amount: 150, category: "Food", date: "2026-12-20" };

describe("Expense model validation", () => {
  test("accepts a valid expense", () => {
    expect(errorsFor(valid)).toEqual([]);
  });

  test("requires title, amount, category and date", () => {
    expect(errorsFor({}).sort()).toEqual(["amount", "category", "date", "title"]);
  });

  test("rejects zero and negative amounts", () => {
    expect(errorsFor({ ...valid, amount: 0 })).toContain("amount");
    expect(errorsFor({ ...valid, amount: -20 })).toContain("amount");
  });

  test("rejects amounts with more than 2 decimal places", () => {
    const err = new Expense({ ...valid, amount: 10.555 }).validateSync();

    expect(err.errors.amount.message).toBe("Amount can have at most 2 decimal places");
    expect(errorsFor({ ...valid, amount: 10.55 })).toEqual([]);
  });

  test("rejects a category that is not in the list", () => {
    expect(errorsFor({ ...valid, category: "Pets" })).toContain("category");
  });

  test("rejects a title longer than 80 characters", () => {
    expect(errorsFor({ ...valid, title: "x".repeat(81) })).toContain("title");
  });

  test("trims spaces around the title", () => {
    expect(new Expense({ ...valid, title: "  Lunch  " }).title).toBe("Lunch");
  });
});
