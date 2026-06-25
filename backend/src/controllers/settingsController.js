const {
    getCompanySettings,
    updateCompanySettings,
} = require('../services/settingsService');

const { createAuditLog } = require('../services/auditService');

const getSettings = async (req, res) => {
    try {
        const settings = await getCompanySettings();

        res.json({
            message: 'Company settings fetched successfully',
            settings,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch company settings',
            error: error.message,
        });
    }
};

const updateSettings = async (req, res) => {
    try {
        const { company_name } = req.body;

        if (!company_name) {
            return res.status(400).json({
                message: 'Company name is required',
            });
        }

        const settings = await updateCompanySettings(req.body);

        await createAuditLog({
            userId: req.user.userId,
            action: 'update_company_settings',
            entityType: 'company_settings',
            entityId: settings.id,
            details: {
                company_name: settings.company_name,
            },
        });

        res.json({
            message: 'Company settings updated successfully',
            settings,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update company settings',
            error: error.message,
        });
    }
};

module.exports = {
    getSettings,
    updateSettings,
};