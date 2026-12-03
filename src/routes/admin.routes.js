const express = require("express");
const authenticate = require("../middleware/auth");
const authorize = require("../middleware/authorize");
const { getDB } = require("../config/db");

const router = express.Router();

router.get("/users", authenticate, authorize("admin"), async (req, res, next) => {
  try {
    const users = await getDB().collection("users")
      .find({}, { projection: { password: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
    res.json({ users });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
