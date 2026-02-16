const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { auth } = require("../middleware/auth");

// ================= CREATE =================
router.post("/", auth, async (req, res) => {
  const { type, title, amount } = req.body;
  const userId = req.user.id;

  await db.query(
    "INSERT INTO transactions (user_id, type, title, amount) VALUES (?, ?, ?, ?)",
    [userId, type, title, amount]
  );

  res.json({ message: "Created" });
});

// ================= READ =================
router.get("/", auth, async (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  if (role === "admin") {
    const [rows] = await db.query("SELECT * FROM transactions");
    return res.json(rows);
  }

  const [rows] = await db.query(
    "SELECT * FROM transactions WHERE user_id = ?",
    [userId]
  );

  res.json(rows);
});

// ================= UPDATE =================
router.put("/:id", auth, async (req, res) => {
  const { title, amount, type } = req.body;  // ⭐ เพิ่ม type
  const id = req.params.id;
  const userId = req.user.id;

  await db.query(
    "UPDATE transactions SET title=?, amount=?, type=? WHERE id=? AND user_id=?",
    [title, amount, type, id, userId]   // ⭐ เพิ่ม type
  );

  res.json({ message: "Updated" });
});

// ================= DELETE =================
router.delete("/:id", auth, async (req, res) => {
  const id = req.params.id;
  const role = req.user.role;
  const userId = req.user.id;

  if (role === "admin") {
    await db.query("DELETE FROM transactions WHERE id=?", [id]);
  } else {
    await db.query(
      "DELETE FROM transactions WHERE id=? AND user_id=?",
      [id, userId]
    );
  }

  res.json({ message: "Deleted" });
});

module.exports = router;
