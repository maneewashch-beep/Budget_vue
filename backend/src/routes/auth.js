const express = require("express");
const bcrypt = require("bcrypt");
const db = require("../config/db");
const JWT = require("jsonwebtoken");

const router = express.Router();

router.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "ข้อมูลไม่ครบ" });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users (username, password, role)
      VALUES (?, ?, ?)
    `;

    const [result] = await db.query(sql, [
      username,
      hashedPassword,
      role || "user",
    ]);

    res.status(201).json({
      message: "สมัครสำเร็จ",
      userId: result.insertId,
    });

  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Username ซ้ำ!" });
    }

    res.status(500).json({ message: "Server error!" });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "ข้อมูลไม่ครบ !" });
  }

  try {
    const sql = `SELECT * FROM users WHERE username = ?`;
    const [rows] = await db.query(sql, [username]);

    if (rows.length === 0) {
      return res.status(401).json({ message: "ไม่พบข้อมูลผู้ใช้ !" });
    }

    const user = rows[0];

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "รหัสผ่านไม่ถูกต้อง :<" });
    }

    const token = JWT.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
    );

    res.json({
      message: "เข้าสู่ระบบสำเร็จ :>",
      token,
      role: user.role,
    });

  } catch (err) {
    res.status(500).json({ message: "Server error !" });
  }
});

module.exports = router;
