const { getAuditLogs } = require('../services/auditService');

const listAuditLogs = async (req, res) => {
    try {
        const logs = await getAuditLogs();

        res.json({
            message: 'Audit logs fetched successfully',
            logs,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch audit logs',
            error: error.message,
        });
    }
};

module.exports = {
    listAuditLogs,
};