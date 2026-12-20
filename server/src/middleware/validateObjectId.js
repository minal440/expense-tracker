const mongoose = require("mongoose");

// Stops requests like /api/expenses/abc before they reach the database.
function validateObjectId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid expense id" });
  }
  next();
}

module.exports = validateObjectId;
