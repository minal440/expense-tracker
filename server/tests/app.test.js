const request = require("supertest");
const app = require("../src/app");
const { buildFilter } = require("../src/controllers/expenseController");
const mongoose = require("mongoose");

// These tests cover routes and checks that answer before touching the database.
describe("API basics", () => {
  test("GET /api/health reports database connectivity", async () => {
    const initialReadyState = mongoose.connection.readyState;
    mongoose.connection.readyState = 1;
    let res;
    try {
      res = await request(app).get("/api/health");
    } finally {
      mongoose.connection.readyState = initialReadyState;
    }
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", database: { connected: true } });
  });

  test("GET /api/health reports when the database is disconnected", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok", database: { connected: false } });
  });

  test("database-dependent requests return 503 when MongoDB is unavailable", async () => {
    const res = await request(app).get("/api/expenses");
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ message: "Database is not available, please try again later" });
  });

  test("GET /api/categories returns the category list", async () => {
    const res = await request(app).get("/api/categories");
    expect(res.status).toBe(200);
    expect(res.body).toContain("Food");
  });

  test("unknown route returns 404 JSON", async () => {
    const res = await request(app).get("/api/nothing-here");
    expect(res.status).toBe(404);
    expect(res.body.message).toMatch(/Route not found/);
  });

  test("invalid id returns 400", async () => {
    const res = await request(app).get("/api/expenses/abc");
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Invalid expense id");
  });

  test("broken JSON body returns 400", async () => {
    const res = await request(app)
      .post("/api/expenses")
      .set("Content-Type", "application/json")
      .send("{ not json");
    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Request body must be valid JSON");
  });

  test("wrong month format returns 400", async () => {
    const res = await request(app).get("/api/expenses?month=12-2026");
    expect(res.status).toBe(400);
  });
});

describe("buildFilter", () => {
  test("builds a date range for a month", () => {
    const f = buildFilter({ month: "2026-12" });
    expect(f.date.$gte.toISOString()).toBe("2026-12-01T00:00:00.000Z");
    expect(f.date.$lt.toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });

  test("rejects an unknown category", () => {
    expect(() => buildFilter({ category: "Pets" })).toThrow("Unknown category");
  });

  test("matches title search case-insensitively and escapes regex characters", () => {
    expect(buildFilter({ search: "(Lunch)*" }).title).toEqual({
      $regex: "\\(Lunch\\)\\*",
      $options: "i",
    });
  });
});
