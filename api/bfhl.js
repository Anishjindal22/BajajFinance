require('dotenv').config();

const { processNodes } = require('../lib/bfhl-core');

module.exports = (req, res) => {
    if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
    }

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    try {
        const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
        const response = processNodes(body.data);
        res.status(200).json(response);
    } catch (error) {
        res.status(500).json({ error: 'Failed to process request' });
    }
};