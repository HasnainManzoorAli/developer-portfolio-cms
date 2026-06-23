const express = require('express');
const pool = require('../db/pool');

const router = express.Router();
const VALID_THEMES = ['terminal', 'minimal', 'brutalist'];

// GET /:username — public, server-rendered portfolio page
router.get('/:username', async (req, res, next) => {
    const { username } = req.params;

    try {
        const portfolioResult = await pool.query(
            'SELECT * FROM portfolios WHERE username = $1 AND is_published = true',
            [username]
        );
        const portfolio = portfolioResult.rows[0];

        if (!portfolio) {
            return res.status(404).render('not-found', { username });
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

        // Group skills by category for cleaner theme rendering
        const skillsByCategory = {};
        for (const skill of skillsResult.rows) {
            const cat = skill.category || 'General';
            if (!skillsByCategory[cat]) skillsByCategory[cat] = [];
            skillsByCategory[cat].push(skill);
        }

        const theme = VALID_THEMES.includes(portfolio.theme) ? portfolio.theme : 'terminal';

        res.render(`themes/${theme}/index`, {
            portfolio,
            projects: projectsResult.rows,
            skillsByCategory,
        });
    } catch (err) {
        console.error('Public portfolio render error:', err);
        next(err);
    }
});

module.exports = router;
