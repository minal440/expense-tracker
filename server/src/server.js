require("dotenv").config();
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;
const RETRY_DELAY_MS = 5000;

function start({
  appInstance = app,
  connect = connectDB,
  uri = process.env.MONGODB_URI,
  port = PORT,
  retryDelayMs = RETRY_DELAY_MS,
} = {}) {
  const server = appInstance.listen(port, () => console.log(`API running on http://localhost:${port}`));

  async function connectWithRetry() {
    try {
      await connect(uri);
    } catch (err) {
      console.error("Could not connect to MongoDB:", err.message);
      const retryTimer = setTimeout(connectWithRetry, retryDelayMs);
      if (typeof retryTimer.unref === "function") retryTimer.unref();
    }
  }

  connectWithRetry();
  return server;
}

if (require.main === module) start();

module.exports = start;
