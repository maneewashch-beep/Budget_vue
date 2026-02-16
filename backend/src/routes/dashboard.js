const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { auth } = require("../middleware/auth");

router.get("/summary", auth, async (req, res) => {
  const userId = req.user.id;
  const role = req.user.role;

  let incomeQuery = "";
  let expenseQuery = "";

  if (role === "admin") {
    incomeQuery = "SELECT SUM(amount) AS total FROM transactions WHERE type='income'";
    expenseQuery = "SELECT SUM(amount) AS total FROM transactions WHERE type='expense'";
  } else {
    incomeQuery = "SELECT SUM(amount) AS total FROM transactions WHERE type='income' AND user_id=?";
    expenseQuery = "SELECT SUM(amount) AS total FROM transactions WHERE type='expense' AND user_id=?";
  }

  const [incomeResult] = role === "admin"
    ? await db.query(incomeQuery)
    : await db.query(incomeQuery, [userId]);

  const [expenseResult] = role === "admin"
    ? await db.query(expenseQuery)
    : await db.query(expenseQuery, [userId]);

  const totalIncome = incomeResult[0].total || 0;
  const totalExpense = expenseResult[0].total || 0;

  res.json({
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense
  });
});

module.exports = router;
