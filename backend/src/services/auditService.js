const db = require('../config/db');

const createAuditLog = async ({
                                  userId,
                                  action,
                                  entityType,
                                  entityId,
                                  details,
                              }) => {
    await db.query(
        `
    INSERT INTO audit_logs (
      user_id,
      action,
      entity_type,
      entity_id,
      details
    )
    VALUES (?, ?, ?, ?, ?)
    `,
        [
            userId || null,
            action,
            entityType,
            entityId || null,
            details ? JSON.stringify(details) : null,
        ]
    );
};

const getAuditLogs = async () => {
    const [rows] = await db.query(
        `
    SELECT
      audit_logs.*,
      users.name AS user_name,
      users.email AS user_email
    FROM audit_logs
    LEFT JOIN users ON audit_logs.user_id = users.id
    ORDER BY audit_logs.created_at DESC
    LIMIT 200
    `
    );

    return rows;
};

module.exports = {
    createAuditLog,
    getAuditLogs,
};