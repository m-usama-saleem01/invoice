const requirePermission = (permissionName) => {
    return (req, res, next) => {
        if (!req.user || !req.user.permissions) {
            return res.status(403).json({
                message: 'Permission denied',
            });
        }

        if (!req.user.permissions.includes(permissionName)) {
            return res.status(403).json({
                message: 'Permission denied',
            });
        }

        next();
    };
};

module.exports = {
    requirePermission,
};