const bcrypt = require('bcrypt');
require('dotenv').config();

const db = require('../src/config/db');

const createAdmin = async () => {
    try {
        const adminEmail = 'admin@example.com';
        const adminPassword = 'admin123';

        const [roles] = await db.query(
            'SELECT id FROM roles WHERE name = ?',
            ['Admin']
        );

        if (roles.length === 0) {
            console.log('Admin role not found');
            process.exit(1);
        }

        const adminRoleId = roles[0].id;

        const [existingUsers] = await db.query(
            'SELECT id FROM users WHERE email = ?',
            [adminEmail]
        );

        if (existingUsers.length > 0) {
            console.log('Admin user already exists');
            process.exit(0);
        }

        const passwordHash = await bcrypt.hash(adminPassword, 10);

        await db.query(
            `
      INSERT INTO users (name, email, password_hash, role_id)
      VALUES (?, ?, ?, ?)
      `,
            ['Admin User', adminEmail, passwordHash, adminRoleId]
        );

        console.log('Admin user created successfully');
        console.log(`Email: ${adminEmail}`);
        console.log(`Password: ${adminPassword}`);

        process.exit(0);
    } catch (error) {
        console.error('Failed to create admin user');
        console.error(error);
        process.exit(1);
    }
};

createAdmin();