const {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    updateProductStock,
} = require('../services/productService');

const listProducts = async (req, res) => {
    try {
        const products = await getProducts();

        res.json({
            message: 'Products fetched successfully',
            products,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch products',
            error: error.message,
        });
    }
};

const getProduct = async (req, res) => {
    try {
        const product = await getProductById(req.params.id);

        if (!product || !product.is_active) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }

        res.json({
            message: 'Product fetched successfully',
            product,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to fetch product',
            error: error.message,
        });
    }
};

const addProduct = async (req, res) => {
    try {
        const { product_type, name, price } = req.body;

        if (!product_type || !name || price === undefined || price === '') {
            return res.status(400).json({
                message: 'Product type, name, and price are required',
            });
        }

        if (!['physical', 'service'].includes(product_type)) {
            return res.status(400).json({
                message: 'Product type must be physical or service',
            });
        }

        if (Number(price) < 0) {
            return res.status(400).json({
                message: 'Price cannot be negative',
            });
        }

        if (product_type === 'physical' && Number(req.body.stock_quantity || 0) < 0) {
            return res.status(400).json({
                message: 'Stock quantity cannot be negative',
            });
        }

        const product = await createProduct(req.body);

        res.status(201).json({
            message: 'Product created successfully',
            product,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to create product',
            error: error.message,
        });
    }
};

const editProduct = async (req, res) => {
    try {
        const existingProduct = await getProductById(req.params.id);

        if (!existingProduct || !existingProduct.is_active) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }

        const { product_type, name, price } = req.body;

        if (!product_type || !name || price === undefined || price === '') {
            return res.status(400).json({
                message: 'Product type, name, and price are required',
            });
        }

        if (!['physical', 'service'].includes(product_type)) {
            return res.status(400).json({
                message: 'Product type must be physical or service',
            });
        }

        if (Number(price) < 0) {
            return res.status(400).json({
                message: 'Price cannot be negative',
            });
        }

        if (product_type === 'physical' && Number(req.body.stock_quantity || 0) < 0) {
            return res.status(400).json({
                message: 'Stock quantity cannot be negative',
            });
        }

        const product = await updateProduct(req.params.id, req.body);

        res.json({
            message: 'Product updated successfully',
            product,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update product',
            error: error.message,
        });
    }
};

const removeProduct = async (req, res) => {
    try {
        const existingProduct = await getProductById(req.params.id);

        if (!existingProduct || !existingProduct.is_active) {
            return res.status(404).json({
                message: 'Product not found',
            });
        }

        await deleteProduct(req.params.id);

        res.json({
            message: 'Product deleted successfully',
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to delete product',
            error: error.message,
        });
    }
};

const updateStock = async (req, res) => {
    try {
        const { stock_quantity } = req.body;

        if (stock_quantity === undefined || stock_quantity === '') {
            return res.status(400).json({
                message: 'Stock quantity is required',
            });
        }
        if (Number(stock_quantity) < 0) {
            return res.status(400).json({
                message: 'Stock quantity cannot be negative',
            });
        }

        const product = await updateProductStock(req.params.id, stock_quantity);

        if (!product) {
            return res.status(404).json({
                message: 'Physical product not found',
            });
        }

        res.json({
            message: 'Stock updated successfully',
            product,
        });
    } catch (error) {
        res.status(500).json({
            message: 'Failed to update stock',
            error: error.message,
        });
    }
};

module.exports = {
    listProducts,
    getProduct,
    addProduct,
    editProduct,
    removeProduct,
    updateStock,
};