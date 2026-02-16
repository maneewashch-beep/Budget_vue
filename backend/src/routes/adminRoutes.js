const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { authAdmin } = require("../middleware/auth");

// ================= SUMMARY =================
router.get("/summary", authAdmin, async (req, res) => {
  try {
    const [income] = await db.query(
      "SELECT SUM(amount) as total FROM transactions WHERE type='income'"
    );

    const [expense] = await db.query(
      "SELECT SUM(amount) as total FROM transactions WHERE type='expense'"
    );

    const totalIncome = income[0].total || 0;
    const totalExpense = expense[0].total || 0;

    res.json({
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ================= USERS =================

router.get("/users", authAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, username, role FROM users"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/users/:id", authAdmin, async (req, res) => {
  try {
    await db.query("DELETE FROM users WHERE id=?", [req.params.id]);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

// ================= TRANSACTIONS =================
router.get("/transactions", authAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT transactions.*, users.username
      FROM transactions
      JOIN users ON transactions.user_id = users.id
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/transactions/:id", authAdmin, async (req, res) => {
  try {
    const { title, amount, type } = req.body;

    await db.query(
      "UPDATE transactions SET title=?, amount=?, type=? WHERE id=?",
      [title, amount, type, req.params.id]
    );

    res.json({ message: "Transaction updated" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/transactions/:id", authAdmin, async (req, res) => {
  try {
    await db.query(
      "DELETE FROM transactions WHERE id=?",
      [req.params.id]
    );

    res.json({ message: "Transaction deleted" });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
