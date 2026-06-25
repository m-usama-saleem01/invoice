const {
    getUsers,
    getUserById,
    createUser,
    updateUser,
    updateUserStatus,
    getRoles,
} = require('../services/userService');

const { createAuditLog } = require('../services/auditService');

const listUsers = async (req, res) => {
    try {
        const users = await getUsers();

        res.json({
            message: 'Users fetched successfully',
            users,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch users',
            error: error.message,
        });
    }
};

const listRoles = async (req, res) => {
    try {
        const roles = await getRoles();

        res.json({
            message: 'Roles fetched successfully',
            roles,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch roles',
            error: error.message,
        });
    }
};

const addUser = async (req, res) => {
    try {
        const { name, email, password, role_id } = req.body;

        if (!name || !email || !password || !role_id) {
            return res.status(400).json({
                message: 'Name, email, password, and role are required',
            });
        }

        const roles = await getRoles();
        const roleExists = roles.some((role) => String(role.id) === String(role_id));

        if (!roleExists) {
            return res.status(400).json({
                message: 'Invalid role selected',
            });
        }

        const user = await createUser(req.body);

        await createAuditLog({
            userId: req.user.userId,
            action: 'create_user',
            entityType: 'user',
            entityId: user.id,
            details: {
                name: user.name,
                email: user.email,
                role_name: user.role_name,
            },
        });

        res.status(201).json({
            message: 'User created successfully',
            user,
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                message: 'A user with this email already exists',
            });
        }

        res.status(500).json({
            message: 'Failed to create user',
            error: error.message,
        });
    }
};

const editUser = async (req, res) => {
    try {
        const existingUser = await getUserById(req.params.id);

        if (!existingUser) {
            return res.status(404).json({
                message: 'User not found',
            });
        }

        const { name, email, role_id } = req.body;

        if (!name || !email || !role_id) {
            return res.status(400).json({
                message: 'Name, email, and role are required',
            });
        }

        const roles = await getRoles();
        const roleExists = roles.some((role) => String(role.id) === String(role_id));

        if (!roleExists) {
            return res.status(400).json({
                message: 'Invalid role selected',
            });
        }

        const user = await updateUser(req.params.id, req.body);

        await createAuditLog({
            userId: req.user.userId,
            action: 'update_user',
            entityType: 'user',
            entityId: user.id,
            details: {
                name: user.name,
                email: user.email,
                role_name: user.role_name,
            },
        });

        res.json({
            message: 'User updated successfully',
            user,
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                message: 'A user with this email already exists',
            });
        }

        res.status(500).json({
            message: 'Failed to create user',
            error: error.message,
        });
    }
};

const changeUserStatus = async (req, res) => {
    try {
        const existingUser = await getUserById(req.params.id);

        if (!existingUser) {
            return res.status(404).json({
                message: 'User not found',
            });
        }

        const { is_active } = req.body;

        if (is_active === undefined) {
            return res.status(400).json({
                message: 'is_active is required',
            });
        }

        const user = await updateUserStatus(req.params.id, is_active);

        await createAuditLog({
            userId: req.user.userId,
            action: is_active ? 'activate_user' : 'deactivate_user',
            entityType: 'user',
            entityId: user.id,
            details: {
                name: user.name,
                email: user.email,
            },
        });

        res.json({
            message: 'User status updated successfully',
            user,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update user status',
            error: error.message,
        });
    }
};

module.exports = {
    listUsers,
    listRoles,
    addUser,
    editUser,
    changeUserStatus,
};