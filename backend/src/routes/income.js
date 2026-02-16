const express = require('express');
const router = express.Router();
const { auth } = require("../middleware/auth");
const db = require('../config/db');

router.post("/", auth, async (req, res) => {
    const { title, amount } = req.body;
    const userId = req.user.id;

    try {
        await db.query(
            "INSERT INTO incomes (user_id, title, amount) VALUES (?, ?, ?)",
            [req.user.id, title, amount]
        );

        res.json({ message: "Income added "});
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

router.get("/", auth, async (req, res) => {
    const userId = req.user.id;

    try {
        const [rows] = await db.query(
            "SELECT * FROM incomes WHERE user_id = ? ORDER BY created_at DESC",
            [userId]
        );

        res.json(rows)
    } catch (error) {
        res.status(500).json({ message: "Server error" });
        
    }
});

module.exports = router;


