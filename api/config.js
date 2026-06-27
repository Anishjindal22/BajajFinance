module.exports = (req, res) => {
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.send(
        `window.__APP_CONFIG__ = ${JSON.stringify({
            API_BASE_URL: process.env.API_BASE_URL || '',
        })};`
    );
};