const bcrypt = require('bcrypt');

const db = require('../config/db');

const getUsers = async () => {
    const [rows] = await db.query(
        `
    SELECT
      users.id,
      users.name,
      users.email,
      users.role_id,
      users.is_active,
      users.created_at,
      users.updated_at,
      roles.name AS role_name
    FROM users
    JOIN roles ON users.role_id = roles.id
    ORDER BY users.created_at DESC
    `
    );

    return rows;
};

const getUserById = async (id) => {
    const [rows] = await db.query(
        `
    SELECT
      users.id,
      users.name,
      users.email,
      users.role_id,
      users.is_active,
      users.created_at,
      users.updated_at,
      roles.name AS role_name
    FROM users
    JOIN roles ON users.role_id = roles.id
    WHERE users.id = ?
    `,
        [id]
    );

    return rows[0];
};

const createUser = async (userData) => {
    const { name, email, password, role_id } = userData;

    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
        `
    INSERT INTO users (
      name,
      email,
      password_hash,
      role_id
    )
    VALUES (?, ?, ?, ?)
    `,
        [name, email, passwordHash, role_id]
    );

    return getUserById(result.insertId);
};

const updateUser = async (id, userData) => {
    const { name, email, role_id } = userData;

    await db.query(
        `
    UPDATE users
    SET name = ?, email = ?, role_id = ?
    WHERE id = ?
    `,
        [name, email, role_id, id]
    );

    return getUserById(id);
};

const updateUserStatus = async (id, isActive) => {
    await db.query(
        `
    UPDATE users
    SET is_active = ?
    WHERE id = ?
    `,
        [isActive, id]
    );

    return getUserById(id);
};

const getRoles = async () => {
    const [rows] = await db.query(
        `
    SELECT *
    FROM roles
    ORDER BY name ASC
    `
    );

    return rows;
};

module.exports = {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    updateUserStatus,
    getRoles,
};