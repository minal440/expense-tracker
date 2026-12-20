# Expense Tracker (MERN)

A small full-stack web app to record daily expenses and see where your money goes. Built with MongoDB, Express.js, React and Node.js, using the Code0 VS Code extension as an AI development tool.

**The problem it solves:** small everyday spends (food, travel, bills, subscriptions) are easy to forget, so at the end of the month it is hard to know where the money went. This app lets you log each expense in a few seconds and shows totals per category and per month.

![Main screen](screenshots/main.png)

## Features

- Add, edit and delete expenses (title, amount, category, date, optional note)
- Search expenses by title (case-insensitive)
- Filter by category and by month
- Summary panel: total spent, number of expenses and a bar per category
- Validation in two places: instant messages in the form, and the same rules enforced by the API (required fields, amount above 0, at most 2 decimal places, allowed categories, length limits)
- Clear error messages, including when the database is down: the API keeps running, returns `503 "Database is not available, please try again later"`, and reconnects automatically when MongoDB comes back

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
│   │   ├── server.js              starts the API, then connects to MongoDB with retries
│   │   ├── app.js                 Express app, routes and error handling
│   │   ├── config/db.js           MongoDB connection
│   │   ├── models/Expense.js      schema and validation rules
│   │   ├── controllers/           logic for each endpoint (list, search, filter, summary, CRUD)
│   │   ├── routes/                URL → controller mapping
│   │   └── middleware/            id check, 404, database-unavailable and error handling
│   └── tests/                     Jest + Supertest tests (19)
└── client/
    └── src/
        ├── App.jsx                page layout and state
        ├── api.js                 all calls to the backend
        └── components/            ExpenseForm, ExpenseList, Filters, Summary
```

## API

| Method | Endpoint | Description |
| --- | --- | --- |
| GET | `/api/health` | Server status and whether the database is connected |
| GET | `/api/categories` | List of allowed categories |
| GET | `/api/expenses?search=lunch&category=Food&month=2026-12` | List expenses (all filters optional) |
| GET | `/api/expenses/summary` | Total and total per category (same filters) |
| GET | `/api/expenses/:id` | One expense |
| POST | `/api/expenses` | Create an expense |
| PUT | `/api/expenses/:id` | Update an expense |
| DELETE | `/api/expenses/:id` | Delete an expense |

Example request body:

```json
{ "title": "Lunch", "amount": 150, "category": "Food", "date": "2026-12-20", "note": "with team" }
```

Example responses:

- `400 { "message": "Validation failed", "errors": ["Amount can have at most 2 decimal places"] }`
- `503 { "message": "Database is not available, please try again later" }`
- `GET /api/health` → `{ "status": "ok", "database": { "connected": true } }`

## Setup and installation

**You need:** Node.js 18 or newer, and MongoDB running locally (MongoDB Community Server) or a MongoDB Atlas connection string.

```bash
git clone https://github.com/minal440/expense-tracker.git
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

Open http://localhost:5173 in your browser. If MongoDB is not running yet, the API still starts and keeps retrying every 5 seconds.

## Testing

```bash
cd server
npm test
```

**19 tests in 3 files, all passing:**

- `expense.model.test.js`: validation rules (required fields, amount above 0, at most 2 decimals, allowed categories, length limits)
- `app.test.js`: health check, categories, 404s, invalid ids, broken JSON, filter formats, title search escaping, 503 when the database is down
- `server.test.js`: the server starts listening without MongoDB and retries the connection in the background

**Manual testing** against a real MongoDB database (checked in the browser, MongoDB Compass and PowerShell):

| Workflow | Result |
| --- | --- |
| Add, edit, delete expenses | Works; list and totals update |
| Category + month filters | Food + December showed only Food items |
| Search `lunch`, `LUNCH`, `(` | Case-insensitive match; special characters do not cause errors |
| Amount `10.555` in the form | Error: "Amount can have at most 2 decimal places" |
| Amount `10.555` sent straight to the API | `400 Validation failed` |
| MongoDB stopped | API keeps running; app shows "Database is not available"; health shows `connected: false` |
| MongoDB started again | Reconnects automatically, no restart needed |

**Bugs found and fixed during testing:**

1. Amounts like `10.555` were saved with 3 decimals but displayed as ₹10.56. Fixed with 2-decimal validation in the model and the form.
2. With MongoDB stopped, the app hung on "Loading expenses…" and then got a vague 500 error. Fixed with a fast 503 message and a database status in `/api/health`.
3. With MongoDB stopped, restarting the server made it crash (`Could not start the server: ECONNREFUSED`). Fixed so the server starts anyway and retries the connection.

## Screenshots

| Main screen | Search |
| --- | --- |
| ![Main](screenshots/main.png) | ![Search](screenshots/search-feature.png) |

| Validation error | Database down |
| --- | --- |
| ![Validation](screenshots/validation-error.png) | ![Database down](screenshots/db-down-after.png) |

Data stored in MongoDB (Compass):

![MongoDB Compass](screenshots/mongodb.png)

## AI development experience: using Code0

I used the Code0 VS Code extension (with GitHub Copilot as the AI provider) for four development tasks. For each one I asked Code0 for a plan, reviewed and approved it, let it make the change, and then checked the result myself: reading the code, running the tests and trying it in the browser.

### 1. Understanding the code: how "Add expense" reaches MongoDB

- **What I asked:** explain step by step what happens when I click "Add expense", naming each file and function.
- **How Code0 helped:** it searched the repository and traced the path across 7 files: `ExpenseForm.handleSubmit` → `App.handleSave` → `api.createExpense` → `POST /api/expenses` → `createExpense` controller → Mongoose validation → MongoDB, including how errors come back through `errorHandler`.
- **What I verified myself:** I opened `App.jsx` and `expenseController.js` and confirmed that each step matched the code.
- **Outcome:** an accurate map of the data flow that I used for the next tasks.

![Code0 task 1](screenshots/code0-task1.png)

### 2. New feature: search by title

- **What I asked:** add a search box that filters expenses by title, case-insensitive, safely escaping special characters, and make a plan first.
- **How Code0 helped:** it wrote a plan, and after I approved it, changed 5 files: an `escapeRegex` helper and a `$regex` filter with the `i` option in `buildFilter`, a search input in `Filters.jsx`, the query parameter in `api.js`, and a new test.
- **What I verified myself:** I read the diff of `expenseController.js` and understood why escaping is needed (otherwise `(` would break the query). I ran `npm test` (15 passed) and searched `lunch`, `LUNCH` and `(` in the browser.
- **Outcome:** the feature works and is covered by a test.

![Code0 task 2](screenshots/code0-task2-plan.png)

### 3. Bug fix: amounts with more than 2 decimals

- **What I found:** entering `10.555` showed ₹10.56 in the list, but MongoDB Compass showed `10.555` stored. The app displayed one value and saved another.
- **How Code0 helped:** I described the bug and it added a 2-decimal rule to both the Mongoose model and the form validation, plus a regression test (`10.555` rejected, `10.55` accepted).
- **What I verified myself:** the form showed the new error. I also sent `10.555` directly to the API with PowerShell (`Invoke-RestMethod`) to make sure the server rejects it even without the form, and got `400 Validation failed`.
- **Outcome:** the bug is fixed on both the client and the server.

![Code0 task 3](screenshots/code0-task3.png)

### 4. Debugging: what happens when the database goes down

- **What I found:** with MongoDB stopped, the app stayed on "Loading expenses…" and then showed a vague server error.
- **How Code0 helped:** it found the cause (Mongoose buffers queries for about 10 seconds before failing) and added a fast `503 "Database is not available"` response and a `database.connected` field in `/api/health`.
- **What I verified myself, and what I caught:** when I tested it, the server crashed on restart with MongoDB stopped (`Could not start the server: ECONNREFUSED`), so the fix only covered half the problem. Code0 had not noticed because it ran its tests in the wrong folder (a different repository I had open earlier). I reported the crash back to Code0, and its second change made the server start anyway and retry every 5 seconds. I then checked all the cases by hand: health showed `connected: false`, the app showed the clear message, and after restarting MongoDB it reconnected by itself.
- **Outcome:** the app handles database outages properly, with 19 tests passing.

![Code0 task 4](screenshots/db-down-after.png)

### What I learned about working with Code0

- It is strong at tracing code across files and at producing a clear plan before changing anything.
- Its own "tests passed" message is not enough. In task 4 my own testing found a crash that Code0 had missed.
- Code0 put each plan on its own Git branch and once saved work as a "Work in progress" commit. I merged the branches into `main` myself, renamed that commit to describe the change, and stopped tracking Code0's plan files (`.code0/` in `.gitignore`).

## Known limitations

- No user accounts: everyone using the same database sees the same expenses.
- Amounts are shown in Indian rupees only.
- Automated tests do not run against a real MongoDB database. Database workflows were tested by hand.
- Dates are stored as calendar dates in UTC. Times of day are not tracked.