// Runs when no route matched the request.
function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

const DATABASE_UNAVAILABLE_MESSAGE = "Database is not available, please try again later";
const DATABASE_ERROR_NAMES = new Set(["MongoNetworkError", "MongoNotConnectedError", "MongoServerSelectionError"]);

// Turns any error into a clear JSON response instead of crashing the server.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (
    DATABASE_ERROR_NAMES.has(err.name) ||
    (err.name === "MongooseError" && /bufferCommands = false/.test(err.message))
  ) {
    return res.status(503).json({ message: DATABASE_UNAVAILABLE_MESSAGE });
  }

  // Mongoose validation error: collect every field message
  if (err.name === "ValidationError") {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: "Validation failed", errors });
  }

  // A value of the wrong type, e.g. amount: "abc"
  if (err.name === "CastError") {
    return res.status(400).json({ message: `Invalid value for ${err.path}` });
  }

  // Body that is not valid JSON
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Request body must be valid JSON" });
  }

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? "Something went wrong on the server" : err.message });
}

module.exports = { notFound, errorHandler };
