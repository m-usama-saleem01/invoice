const db = require('../config/db');

const testDatabaseConnection = async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM roles');

        res.json({
            message: 'Database connection successful',
            roles: rows,
        });
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Database connection failed',
            error: error.message,
        });
    }
};

module.exports = {
    testDatabaseConnection,
};