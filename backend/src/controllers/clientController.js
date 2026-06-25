const {
    getClients,
    getClientById,
    createClient,
    updateClient,
    deleteClient,
} = require('../services/clientService');
const { createAuditLog } = require('../services/auditService');

const listClients = async (req, res) => {
    try {
        const clients = await getClients();

        res.json({
            message: 'Clients fetched successfully',
            clients,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch clients',
            error: error.message,
        });
    }
};

const getClient = async (req, res) => {
    try {
        const client = await getClientById(req.params.id);

        if (!client) {
            return res.status(404).json({
                message: 'Client not found',
            });
        }

        res.json({
            message: 'Client fetched successfully',
            client,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch client',
            error: error.message,
        });
    }
};

const addClient = async (req, res) => {
    try {
        const { client_type, name, cnic, contact_number, email } = req.body;

        if (!client_type || !name || !cnic || !contact_number || !email) {
            return res.status(400).json({
                message: 'Client type, name, CNIC, contact number, and email are required',
            });
        }

        const client = await createClient(req.body);

        res.status(201).json({
            message: 'Client created successfully',
            client,
        });
        await createAuditLog({
            userId: req.user.userId,
            action: 'create_client',
            entityType: 'client',
            entityId: client.id,
            details: {
                name: client.name,
            },
        });
    } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({
            message: 'A client with this CNIC or email already exists',
        });
    }

    res.status(500).json({
        message: 'Failed to create client',
        error: error.message,
    });
}
};

const editClient = async (req, res) => {
    try {
        const existingClient = await getClientById(req.params.id);

        if (!existingClient) {
            return res.status(404).json({
                message: 'Client not found',
            });
        }

        const { client_type, name, cnic, contact_number, email } = req.body;

        if (!client_type || !name || !cnic || !contact_number || !email) {
            return res.status(400).json({
                message: 'Client type, name, CNIC, contact number, and email are required',
            });
        }

        const client = await updateClient(req.params.id, req.body);

        res.json({
            message: 'Client updated successfully',
            client,
        });
        await createAuditLog({
            userId: req.user.userId,
            action: 'update_client',
            entityType: 'client',
            entityId: client.id,
            details: {
                name: client.name,
            },
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({
                message: 'A client with this CNIC or email already exists',
            });
        }

        res.status(500).json({
            message: 'Failed to update client',
            error: error.message,
        });
    }
};

const removeClient = async (req, res) => {
    try {
        const existingClient = await getClientById(req.params.id);

        if (!existingClient) {
            return res.status(404).json({
                message: 'Client not found',
            });
        }

        await deleteClient(req.params.id);
        await createAuditLog({
            userId: req.user.userId,
            action: 'delete_client',
            entityType: 'client',
            entityId: req.params.id,
            details: {
                name: existingClient.name,
            },
        });

        res.json({
            message: 'Client deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete client',
            error: error.message,
        });
    }
};

module.exports = {
    listClients,
    getClient,
    addClient,
    editClient,
    removeClient,
};