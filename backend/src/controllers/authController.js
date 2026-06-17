const { loginUser } = require('../services/authService');

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: 'Email and password are required',
            });
        }

        const result = await loginUser(email, password);

        res.json({
            message: 'Login successful',
            token: result.token,
            user: result.user,
        });
    } catch (error) {
        res.status(401).json({
            message: error.message,
        });
    }
};

module.exports = {
    login,
};