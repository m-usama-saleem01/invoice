const db = require('../config/db');

const getProducts = async () => {
    const [rows] = await db.query(
        `
    SELECT *
    FROM products
    WHERE is_active = TRUE
    ORDER BY created_at DESC
    `
    );

    return rows;
};

const getProductById = async (id) => {
    const [rows] = await db.query(
        `
    SELECT *
    FROM products
    WHERE id = ?
    `,
        [id]
    );

    return rows[0];
};

const createProduct = async (productData) => {
    const {
        product_type,
        name,
        price,
        description,
        stock_quantity,
    } = productData;

    const finalStockQuantity = product_type === 'physical' ? stock_quantity || 0 : 0;

    const [result] = await db.query(
        `
    INSERT INTO products (
      product_type,
      name,
      price,
      description,
      stock_quantity
    )
    VALUES (?, ?, ?, ?, ?)
    `,
        [
            product_type,
            name,
            price,
            description || null,
            finalStockQuantity,
        ]
    );

    return getProductById(result.insertId);
};

const updateProduct = async (id, productData) => {
    const {
        product_type,
        name,
        price,
        description,
        stock_quantity,
    } = productData;

    const finalStockQuantity = product_type === 'physical' ? stock_quantity || 0 : 0;

    await db.query(
        `
    UPDATE products
    SET
      product_type = ?,
      name = ?,
      price = ?,
      description = ?,
      stock_quantity = ?
    WHERE id = ?
    `,
        [
            product_type,
            name,
            price,
            description || null,
            finalStockQuantity,
            id,
        ]
    );

    return getProductById(id);
};

const deleteProduct = async (id) => {
    await db.query(
        `
    UPDATE products
    SET is_active = FALSE
    WHERE id = ?
    `,
        [id]
    );

    return true;
};

const updateProductStock = async (id, stockQuantity) => {
    await db.query(
        `
    UPDATE products
    SET stock_quantity = ?
    WHERE id = ? AND product_type = 'physical'
    `,
        [stockQuantity, id]
    );

    return getProductById(id);
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    updateProductStock,
};