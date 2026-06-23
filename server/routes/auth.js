const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const pool = require('../db/pool');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

// Reserved slugs that can't be used as usernames (would collide with app routes)
const RESERVED_USERNAMES = [
    'admin', 'api', 'login', 'signup', 'logout', 'dashboard', 'settings',
    'about', 'contact', 'help', 'static', 'assets', 'public', 'app',
    'www', 'mail', 'ftp', 'root', 'null', 'undefined', 'home'
];

function slugify(input) {
    return input
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 50);
}

// POST /api/auth/signup
router.post(
    '/signup',
    [
        body('email').isEmail().withMessage('Valid email required'),
        body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
        body('username')
            .matches(/^[a-z0-9-]{3,50}$/)
            .withMessage('Username must be 3-50 chars, lowercase letters, numbers, hyphens only'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ error: errors.array()[0].msg });
        }

        const { email, password, username, fullName } = req.body;
        const cleanUsername = slugify(username);

        if (RESERVED_USERNAMES.includes(cleanUsername)) {
            return res.status(400).json({ error: 'This username is reserved. Please choose another.' });
        }

        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const existingEmail = await client.query('SELECT id FROM users WHERE email = $1', [email]);
            if (existingEmail.rows.length > 0) {
                await client.query('ROLLBACK');
                return res.status(409).json({ error: 'An account with this email already exists' });
            }

            const existingUsername = await client.query(
                'SELECT id FROM portfolios WHERE username = $1',
                [cleanUsername]
            );
            if (existingUsername.rows.length > 0) {
                await client.query('ROLLBACK');
                return res.status(409).json({ error: 'This username is already taken' });
            }

            const passwordHash = await bcrypt.hash(password, 10);

            const userResult = await client.query(
                'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
                [email, passwordHash]
            );
            const user = userResult.rows[0];

            const portfolioResult = await client.query(
                `INSERT INTO portfolios (user_id, username, full_name, theme)
                 VALUES ($1, $2, $3, 'terminal')
                 RETURNING id, username`,
                [user.id, cleanUsername, fullName || '']
            );

            await client.query('COMMIT');

            const token = generateToken(user.id);
            res.status(201).json({
                token,
                user: { id: user.id, email: user.email },
                portfolio: portfolioResult.rows[0],
            });
        } catch (err) {
            await client.query('ROLLBACK');
            console.error('Signup error:', err);
            res.status(500).json({ error: 'Something went wrong creating your account' });
        } finally {
            client.release();
        }
    }
);

// POST /api/auth/login
router.post(
    '/login',
    [
        body('email').isEmail().withMessage('Valid email required'),
        body('password').notEmpty().withMessage('Password required'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ error: errors.array()[0].msg });
        }

        const { email, password } = req.body;

        try {
            const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
            const user = result.rows[0];

            if (!user) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            const validPassword = await bcrypt.compare(password, user.password_hash);
            if (!validPassword) {
                return res.status(401).json({ error: 'Invalid email or password' });
            }

            const token = generateToken(user.id);
            res.json({ token, user: { id: user.id, email: user.email } });
        } catch (err) {
            console.error('Login error:', err);
            res.status(500).json({ error: 'Something went wrong logging in' });
        }
    }
);

// GET /api/auth/check-username/:username — for live availability checks during signup
router.get('/check-username/:username', async (req, res) => {
    const cleanUsername = slugify(req.params.username);

    if (cleanUsername.length < 3) {
        return res.json({ available: false, reason: 'Too short' });
    }
    if (RESERVED_USERNAMES.includes(cleanUsername)) {
        return res.json({ available: false, reason: 'Reserved' });
    }

    try {
        const result = await pool.query('SELECT id FROM portfolios WHERE username = $1', [cleanUsername]);
        res.json({ available: result.rows.length === 0, username: cleanUsername });
    } catch (err) {
        console.error('Username check error:', err);
        res.status(500).json({ error: 'Could not check username' });
    }
});

module.exports = router;
