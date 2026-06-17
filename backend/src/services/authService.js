const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const db = require('../config/db');

const loginUser = async (email, password) => {
    const [users] = await db.query(
        `
    SELECT
      users.id,
      users.name,
      users.email,
      users.password_hash,
      users.is_active,
      roles.name AS role_name
    FROM users
    JOIN roles ON users.role_id = roles.id
    WHERE users.email = ?
    `,
        [email]
    );

    if (users.length === 0) {
        throw new Error('Invalid email or password');
    }

    const user = users[0];

    if (!user.is_active) {
        throw new Error('User account is inactive');
    }

    const passwordMatches = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatches) {
        throw new Error('Invalid email or password');
    }

    const [permissions] = await db.query(
        `
    SELECT permissions.name
    FROM users
    JOIN roles ON users.role_id = roles.id
    JOIN role_permissions ON roles.id = role_permissions.role_id
    JOIN permissions ON role_permissions.permission_id = permissions.id
    WHERE users.id = ?
    ORDER BY permissions.name
    `,
        [user.id]
    );

    const permissionNames = permissions.map((permission) => permission.name);

    const token = jwt.sign(
        {
            userId: user.id,
            role: user.role_name,
            permissions: permissionNames,
        },
        process.env.JWT_SECRET,
        {
            expiresIn: '1d',
        }
    );

    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role_name,
            permissions: permissionNames,
        },
    };
};

module.exports = {
    loginUser,
};
