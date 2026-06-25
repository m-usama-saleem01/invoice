const db = require('../config/db');

const getCompanySettings = async () => {
    const [rows] = await db.query(
        `
    SELECT *
    FROM company_settings
    ORDER BY id ASC
    LIMIT 1
    `
    );

    return rows[0];
};

const updateCompanySettings = async (settingsData) => {
    const {
        company_name,
        address,
        phone,
        email,
        tax_number,
        logo_url,
    } = settingsData;

    const existingSettings = await getCompanySettings();

    if (!existingSettings) {
        const [result] = await db.query(
            `
      INSERT INTO company_settings (
        company_name,
        address,
        phone,
        email,
        tax_number,
        logo_url
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
            [
                company_name,
                address || null,
                phone || null,
                email || null,
                tax_number || null,
                logo_url || null,
            ]
        );

        return {
            id: result.insertId,
            ...settingsData,
        };
    }

    await db.query(
        `
    UPDATE company_settings
    SET
      company_name = ?,
      address = ?,
      phone = ?,
      email = ?,
      tax_number = ?,
      logo_url = ?
    WHERE id = ?
    `,
        [
            company_name,
            address || null,
            phone || null,
            email || null,
            tax_number || null,
            logo_url || null,
            existingSettings.id,
        ]
    );

    return getCompanySettings();
};

module.exports = {
    getCompanySettings,
    updateCompanySettings,
};