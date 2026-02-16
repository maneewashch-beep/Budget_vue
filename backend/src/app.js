require("dotenv").config();
const express = require('express');
const cors = require('cors');
const { auth } = require('./middleware/auth');
const incomeRoutes = require('./routes/income');
const expenseRoutes = require('./routes/expense');
const dashboardRoutes = require('./routes/dashboard');
const db = require('./config/db');
const transactionRoute = require("./routes/transaction");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

// middleware Basic
app.use(cors());
app.use(express.json());

// middleware BigInt
app.use((req, res, next) => {
  const _json = res.json.bind(res);
  res.json = (data) => {
    const fixed = JSON.parse(JSON.stringify(data, (_k, v) =>
      typeof v === 'bigint' ? Number(v) : v
    ));
    return _json(fixed);
  };
  next();
});

const authRoutes = require('./routes/auth');
app.use("/api/auth", authRoutes);

// Routes
app.get("/", (req, res) => {
  res.send("API Budget System is running");
});

app.get("/api/profile", auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT id, username, role FROM users WHERE id = ?",
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      message: "Profile data",
      user: rows[0]
    });

  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});

app.use("/api/incomes", incomeRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/transactions", transactionRoute);

// ✅ เพิ่มตรงนี้
app.use("/api/admin", adminRoutes);


app.listen(3000, () => {
  console.log("Backend Running on port 3000");
});
