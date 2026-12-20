# Expense Tracker (MERN)

A small full-stack web app to record daily expenses and see where your money goes. Built with MongoDB, Express.js, React and Node.js.

**The problem it solves:** small everyday spends (food, travel, bills) are easy to forget, so at the end of the month it is hard to know where the money went. This app lets you log each expense in a few seconds and shows totals per category and per month.

## Features

- Add, edit and delete expenses (title, amount, category, date, optional note)
- Filter the list by category and by month
- Summary panel: total spent, number of expenses and a bar for each category
- Validation in two places: instant messages in the form, and the same rules enforced by the API
- Clear error messages, for example when the server is not running or a value is invalid

## Technologies

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose |
| Testing | Jest, Supertest |
| AI tool | Code0 (CodeZero AI IDE) VS Code extension |

## Architecture

```
Browser (React, port 5173)
   │  fetch("/api/...")   ← Vite forwards /api to the backend in development
   ▼
Express API (Node.js, port 5000)
   routes → controllers → Mongoose model
   ▼
MongoDB (database: expense_tracker, collection: expenses)
```

```
expense-tracker/
├── server/
│   ├── src/
│   │   ├── server.js              starts the app and retries MongoDB connections
│   │   ├── app.js                 Express app, routes and error handling
│   │   ├── config/db.js           MongoDB connection
│   │   ├── models/Expense.js      schema and validation rules
│   │   ├── controllers/           logic for each API endpoint
│   │   ├── routes/                URL → controller mapping
│   │   └── middleware/            id check, 404 and error handler
│   └── tests/                     Jest + Supertest tests
└── client/
    └── src/
        ├── App.jsx                page layout and state
        ├── api.js                 all calls to the backend
        └── components/            ExpenseForm, ExpenseList, Filters, Summary
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Check the server and MongoDB connection (`database.connected`) |
| GET | `/api/categories` | List of allowed categories |
| GET | `/api/expenses?category=Food&month=2026-12` | List expenses (filters optional) |
| GET | `/api/expenses/summary` | Total and total per category (same filters) |
| GET | `/api/expenses/:id` | One expense |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

Example request body:

```json
{ "title": "Lunch", "amount": 150, "category": "Food", "date": "2026-12-20", "note": "with team" }
```

Errors come back as JSON, for example `400 { "message": "Validation failed", "errors": ["Amount must be greater than 0"] }`. Database-dependent requests return `503 { "message": "Database is not available, please try again later" }` when MongoDB cannot be reached.

## Setup and installation

**You need:** Node.js 18 or newer, and MongoDB running locally (MongoDB Community Server) or a MongoDB Atlas connection string.

```bash
git clone https://github.com/<your-username>/expense-tracker.git
cd expense-tracker

# Backend
cd server
npm install
copy .env.example .env      # on Mac/Linux: cp .env.example .env

# Frontend
cd ../client
npm install
```

The `.env` file in `server/` holds:

```
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/expense_tracker
```

## Running the application

Open two terminals.

```bash
# Terminal 1 – backend
cd server
npm run dev        # API on http://localhost:5000

# Terminal 2 – frontend
cd client
npm run dev        # app on http://localhost:5173
```

Open http://localhost:5173 in your browser.

The API starts even if MongoDB is unavailable. It retries the connection in the background every five seconds; `/api/health` remains reachable and reports `database.connected: false` until MongoDB reconnects.

## Testing

```bash
cd server
npm test
```

The tests check the model's validation rules (required fields, amount above 0, allowed categories, length limits) and API behaviour that does not need a database: health check, categories, unknown routes (404), invalid ids, broken JSON and wrong filter formats (400).

I also tested the main workflows by hand against a real MongoDB database: adding, editing, deleting, filtering and the summary totals. *(Add what you found and fixed here.)*

## Screenshots

*(Add your screenshots here, for example:)*

![Main screen](screenshots/main.png)

## AI development experience: using Code0

*(Write this section yourself, from what you actually did. For each task: what you asked Code0, how it helped, what you checked yourself, and the result.)*

1. **Task:** …
   **How Code0 helped:** …
   **What I verified myself:** …
   **Outcome:** …

## Known limitations

- No user accounts: everyone using the same database sees the same expenses.
- Amounts are shown in Indian rupees only.
- The automated tests do not yet run against a real database; database workflows were tested by hand.
