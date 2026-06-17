const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'leads.json');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files (the website and portal)
app.use(express.static(__dirname));

// Ensure data file exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
    fs.mkdirSync(path.join(__dirname, 'data'));
}
if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '[]', 'utf8');
}

// API: Submit a new lead
app.post('/api/leads', (req, res) => {
    const { name, email, phone, service, message } = req.body;
    
    if (!name || !email || !message) {
        return res.status(400).json({ error: 'Name, Email, and Message are required.' });
    }

    const newLead = {
        id: Date.now().toString(),
        name,
        email,
        phone: phone || 'N/A',
        service: service || 'Not specified',
        message,
        date: new Date().toISOString()
    };

    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Failed to read data file.' });

        let leads = [];
        try {
            leads = JSON.parse(data);
        } catch (e) {
            leads = [];
        }

        leads.push(newLead);

        fs.writeFile(DATA_FILE, JSON.stringify(leads, null, 2), (err) => {
            if (err) return res.status(500).json({ error: 'Failed to save lead.' });
            res.status(201).json({ success: true, message: 'Lead submitted successfully!', lead: newLead });
        });
    });
});

// API: Get all leads (In a real app, this should have robust authentication)
app.get('/api/leads', (req, res) => {
    fs.readFile(DATA_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Failed to read data file.' });

        try {
            const leads = JSON.parse(data);
            // Sort by newest first
            leads.sort((a, b) => new Date(b.date) - new Date(a.date));
            res.json(leads);
        } catch (e) {
            res.json([]);
        }
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
