const express = require('express');
const { body, validationResult } = require('express-validator');
const pool = require('../db/pool');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();
const VALID_THEMES = ['terminal', 'minimal', 'brutalist'];

// GET /api/portfolio/me — full portfolio + projects + skills for the logged-in user
router.get('/me', authenticateToken, async (req, res) => {
    try {
        const portfolioResult = await pool.query(
            'SELECT * FROM portfolios WHERE user_id = $1',
            [req.userId]
        );
        const portfolio = portfolioResult.rows[0];

        if (!portfolio) {
            return res.status(404).json({ error: 'Portfolio not found' });
        }

        const [projectsResult, skillsResult] = await Promise.all([
            pool.query(
                'SELECT * FROM projects WHERE portfolio_id = $1 ORDER BY sort_order ASC, id ASC',
                [portfolio.id]
            ),
            pool.query(
                'SELECT * FROM skills WHERE portfolio_id = $1 ORDER BY sort_order ASC, id ASC',
                [portfolio.id]
            ),
        ]);

        res.json({
            portfolio,
            projects: projectsResult.rows,
            skills: skillsResult.rows,
        });
    } catch (err) {
        console.error('Get portfolio error:', err);
        res.status(500).json({ error: 'Could not load portfolio' });
    }
});

// PUT /api/portfolio/me — update profile fields
router.put(
    '/me',
    authenticateToken,
    [
        body('full_name').optional().isString().isLength({ max: 150 }),
        body('title').optional().isString().isLength({ max: 150 }),
        body('bio').optional().isString().isLength({ max: 2000 }),
        body('theme').optional().isIn(VALID_THEMES).withMessage('Invalid theme selection'),
        body('github_url').optional({ checkFalsy: true }).isURL().withMessage('Invalid GitHub URL'),
        body('linkedin_url').optional({ checkFalsy: true }).isURL().withMessage('Invalid LinkedIn URL'),
        body('twitter_url').optional({ checkFalsy: true }).isURL().withMessage('Invalid Twitter/X URL'),
        body('website_url').optional({ checkFalsy: true }).isURL().withMessage('Invalid website URL'),
        body('email_public').optional({ checkFalsy: true }).isEmail().withMessage('Invalid public email'),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ error: errors.array()[0].msg });
        }

        const fields = [
            'full_name', 'title', 'bio', 'avatar_url', 'theme',
            'github_url', 'linkedin_url', 'twitter_url', 'website_url',
            'email_public', 'is_published',
        ];

        const updates = [];
        const values = [];
        let paramIndex = 1;

        for (const field of fields) {
            if (req.body[field] !== undefined) {
                updates.push(`${field} = $${paramIndex}`);
                values.push(req.body[field]);
                paramIndex++;
            }
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No fields to update' });
        }

        updates.push(`updated_at = NOW()`);
        values.push(req.userId);

        try {
            const result = await pool.query(
                `UPDATE portfolios SET ${updates.join(', ')} WHERE user_id = $${paramIndex} RETURNING *`,
                values
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'Portfolio not found' });
            }

            res.json({ portfolio: result.rows[0] });
        } catch (err) {
            console.error('Update portfolio error:', err);
            res.status(500).json({ error: 'Could not update portfolio' });
        }
    }
);

// --- PROJECTS ---

// POST /api/portfolio/projects
router.post(
    '/projects',
    authenticateToken,
    [
        body('title').notEmpty().withMessage('Project title required').isLength({ max: 150 }),
        body('description').optional().isString().isLength({ max: 2000 }),
        body('tech_stack').optional().isString().isLength({ max: 255 }),
        body('project_url').optional({ checkFalsy: true }).isURL(),
        body('github_url').optional({ checkFalsy: true }).isURL(),
        body('image_url').optional({ checkFalsy: true }).isURL(),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ error: errors.array()[0].msg });
        }

        try {
            const portfolioResult = await pool.query(
                'SELECT id FROM portfolios WHERE user_id = $1',
                [req.userId]
            );
            const portfolio = portfolioResult.rows[0];
            if (!portfolio) return res.status(404).json({ error: 'Portfolio not found' });

            const maxOrderResult = await pool.query(
                'SELECT COALESCE(MAX(sort_order), -1) AS max_order FROM projects WHERE portfolio_id = $1',
                [portfolio.id]
            );
            const nextOrder = maxOrderResult.rows[0].max_order + 1;

            const { title, description, tech_stack, project_url, github_url, image_url } = req.body;

            const result = await pool.query(
                `INSERT INTO projects (portfolio_id, title, description, tech_stack, project_url, github_url, image_url, sort_order)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
                [portfolio.id, title, description || '', tech_stack || '', project_url || '', github_url || '', image_url || '', nextOrder]
            );

            res.status(201).json({ project: result.rows[0] });
        } catch (err) {
            console.error('Create project error:', err);
            res.status(500).json({ error: 'Could not create project' });
        }
    }
);

// PUT /api/portfolio/projects/:id
router.put('/projects/:id', authenticateToken, async (req, res) => {
    const fields = ['title', 'description', 'tech_stack', 'project_url', 'github_url', 'image_url', 'sort_order'];
    const updates = [];
    const values = [];
    let paramIndex = 1;

    for (const field of fields) {
        if (req.body[field] !== undefined) {
            updates.push(`${field} = $${paramIndex}`);
            values.push(req.body[field]);
            paramIndex++;
        }
    }

    if (updates.length === 0) {
        return res.status(400).json({ error: 'No fields to update' });
    }

    try {
        // Ownership check via join — ensures users can only edit their own projects
        const ownershipCheck = await pool.query(
            `SELECT p.id FROM projects p
             JOIN portfolios pf ON p.portfolio_id = pf.id
             WHERE p.id = $1 AND pf.user_id = $2`,
            [req.params.id, req.userId]
        );
        if (ownershipCheck.rows.length === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }

        values.push(req.params.id);
        const result = await pool.query(
            `UPDATE projects SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
            values
        );

        res.json({ project: result.rows[0] });
    } catch (err) {
        console.error('Update project error:', err);
        res.status(500).json({ error: 'Could not update project' });
    }
});

// DELETE /api/portfolio/projects/:id
router.delete('/projects/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM projects p
             USING portfolios pf
             WHERE p.id = $1 AND p.portfolio_id = pf.id AND pf.user_id = $2
             RETURNING p.id`,
            [req.params.id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Project not found' });
        }

        res.json({ success: true });
    } catch (err) {
        console.error('Delete project error:', err);
        res.status(500).json({ error: 'Could not delete project' });
    }
});

// --- SKILLS ---

// POST /api/portfolio/skills
router.post(
    '/skills',
    authenticateToken,
    [
        body('name').notEmpty().withMessage('Skill name required').isLength({ max: 100 }),
        body('category').optional().isString().isLength({ max: 50 }),
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ error: errors.array()[0].msg });
        }

        try {
            const portfolioResult = await pool.query(
                'SELECT id FROM portfolios WHERE user_id = $1',
                [req.userId]
            );
            const portfolio = portfolioResult.rows[0];
            if (!portfolio) return res.status(404).json({ error: 'Portfolio not found' });

            const { name, category } = req.body;
            const result = await pool.query(
                'INSERT INTO skills (portfolio_id, name, category) VALUES ($1, $2, $3) RETURNING *',
                [portfolio.id, name, category || 'General']
            );

            res.status(201).json({ skill: result.rows[0] });
        } catch (err) {
            console.error('Create skill error:', err);
            res.status(500).json({ error: 'Could not create skill' });
        }
    }
);

// DELETE /api/portfolio/skills/:id
router.delete('/skills/:id', authenticateToken, async (req, res) => {
    try {
        const result = await pool.query(
            `DELETE FROM skills s
             USING portfolios pf
             WHERE s.id = $1 AND s.portfolio_id = pf.id AND pf.user_id = $2
             RETURNING s.id`,
            [req.params.id, req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Skill not found' });
        }

        res.json({ success: true });
    } catch (err) {
        console.error('Delete skill error:', err);
        res.status(500).json({ error: 'Could not delete skill' });
    }
});

module.exports = router;
