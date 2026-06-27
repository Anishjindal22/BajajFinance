const express = require('express');
const path = require('path');
require('dotenv').config();
const { processNodes } = require('./lib/bfhl-core');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

app.get('/api/config.js', (req, res) => {
    res.type('application/javascript');
    res.send(`window.__APP_CONFIG__ = ${JSON.stringify({
        API_BASE_URL: process.env.API_BASE_URL || '',
    })};`);
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.post('/bfhl', (req, res) => {
    try {
        const response = processNodes(req.body?.data);
        res.json(response);
    } catch (error) {
        res.status(500).json({
            error: 'Failed to process request',
        });
    }
});

app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});