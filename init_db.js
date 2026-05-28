const fs = require('fs');
const path = require('path');
const db = require('./config/db');

async function initializeDatabase() {
    try {
        console.log('Connecting to database to initialize schema...');
        const schemaPath = path.join(__dirname, 'schema.sql');
        const sql = fs.readFileSync(schemaPath, 'utf8');

        // Execute table creation
        await db.query(sql);
        console.log('Database tables created successfully!');
        process.exit(0);
    } catch (e) {
        console.error('Failed to initialize DB:', e);
        process.exit(1);
    }
}
initializeDatabase();
