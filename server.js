const express = require('express');
const path = require('path');
const app = express();

const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Uncleato2312";

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let printLogs = []; 

// API: Save a new print calculation with Customer Details
app.post('/api/print', (req, res) => {
    const { material, width, height, price, sqftPrice, customerName, customerPhone } = req.body;
    const newEntry = {
        id: Date.now(),
        customerName,
        customerPhone,
        material,
        size: `${width} x ${height}`,
        price: parseFloat(price),
        timestamp: new Date() 
    };
    printLogs.push(newEntry);
    res.status(201).json({ success: true });
});

// API: Admin Dashboard Stats
app.post('/api/admin/stats', (req, res) => {
    if (req.body.password !== ADMIN_PASSWORD) return res.status(401).json({ success: false });

    const now = new Date();
    const stats = {
        logs: [...printLogs].reverse(), // Show newest first
        daily: 0, weekly: 0, monthly: 0, yearly: 0
    };

    printLogs.forEach(log => {
        const logDate = new Date(log.timestamp);
        const diffDays = Math.floor((now - logDate) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) stats.daily += log.price;
        if (diffDays < 7) stats.weekly += log.price;
        if (logDate.getMonth() === now.getMonth() && logDate.getFullYear() === now.getFullYear()) stats.monthly += log.price;
        if (logDate.getFullYear() === now.getFullYear()) stats.yearly += log.price;
    });

    res.json(stats);
});

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => console.log(`Server running for MODERN PRINT`));