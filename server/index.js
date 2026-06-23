const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const portfolioRoutes = require('./routes/portfolio');
const publicRoutes = require('./routes/public');

const app = express();
const PORT = process.env.PORT || 5000;

// View engine for server-rendered public portfolio pages
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // serves /themes/*/style.css

// API routes (used by the React dashboard)
app.use('/api/auth', authRoutes);
app.use('/api/portfolio', portfolioRoutes);

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Public, server-rendered portfolio pages — must come AFTER /api routes
// so /api/* never gets swallowed by the /:username catch-all.
app.use('/', publicRoutes);

// 404 handler for API routes
app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
});

// General error handler
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).send('Something went wrong on our end.');
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
