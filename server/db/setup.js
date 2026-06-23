// Run with: npm run db:setup
// Creates all tables defined in schema.sql against the configured database.
const fs = require('fs');
const path = require('path');
const pool = require('./pool');

async function setup() {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');

    try {
        await pool.query(schema);
        console.log('✓ Database schema created successfully');
    } catch (err) {
        console.error('✗ Failed to set up database:', err.message);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

setup();
