const db = require('../config/db');

const getClients = async () => {
    const [rows] = await db.query(
        `
    SELECT *
    FROM clients
    ORDER BY created_at DESC
    `
    );

    return rows;
};

const getClientById = async (id) => {
    const [rows] = await db.query(
        `
    SELECT *
    FROM clients
    WHERE id = ?
    `,
        [id]
    );

    return rows[0];
};

const createClient = async (clientData) => {
    const {
        client_type,
        name,
        father_name,
        cnic,
        contact_number,
        email,
        address,
        dob,
        landline,
        tax_status,
    } = clientData;

    const [result] = await db.query(
        `
    INSERT INTO clients (
      client_type,
      name,
      father_name,
      cnic,
      contact_number,
      email,
      address,
      dob,
      landline,
      tax_status
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
        [
            client_type,
            name,
            father_name || null,
            cnic,
            contact_number,
            email,
            address || null,
            dob || null,
            landline || null,
            tax_status || 'non_filer',
        ]
    );

    return getClientById(result.insertId);
};

const updateClient = async (id, clientData) => {
    const {
        client_type,
        name,
        father_name,
        cnic,
        contact_number,
        email,
        address,
        dob,
        landline,
        tax_status,
    } = clientData;

    await db.query(
        `
    UPDATE clients
    SET
      client_type = ?,
      name = ?,
      father_name = ?,
      cnic = ?,
      contact_number = ?,
      email = ?,
      address = ?,
      dob = ?,
      landline = ?,
      tax_status = ?
    WHERE id = ?
    `,
        [
            client_type,
            name,
            father_name || null,
            cnic,
            contact_number,
            email,
            address || null,
            dob || null,
            landline || null,
            tax_status || 'non_filer',
            id,
        ]
    );

    return getClientById(id);
};

const deleteClient = async (id) => {
    await db.query(
        `
    DELETE FROM clients
    WHERE id = ?
    `,
        [id]
    );

    return true;
};

module.exports = {
    getClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient,
};