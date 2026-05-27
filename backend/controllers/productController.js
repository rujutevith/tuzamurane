const db = require('../config/database');

const getProducts = async (req, res) => {
    try {
        const [products] = await db.query(`
            SELECT p.*, s.company_name as supplier_name 
            FROM products p
            LEFT JOIN suppliers s ON p.supplier_id = s.id
            ORDER BY p.created_at DESC
        `);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createProduct = async (req, res) => {
    try {
        const { product_name, category, unit_price, cost_price, current_stock, min_stock_level, supplier_id } = req.body;
        const product_code = `PRD${Date.now()}`;
        
        const [result] = await db.query(
            'INSERT INTO products (product_code, product_name, category, unit_price, cost_price, current_stock, min_stock_level, supplier_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [product_code, product_name, category, unit_price, cost_price, current_stock || 0, min_stock_level || 5, supplier_id]
        );
        
        const [newProduct] = await db.query('SELECT * FROM products WHERE id = ?', [result.insertId]);
        res.status(201).json(newProduct[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { product_name, category, unit_price, cost_price, current_stock, min_stock_level, supplier_id } = req.body;
        
        await db.query(
            'UPDATE products SET product_name = ?, category = ?, unit_price = ?, cost_price = ?, current_stock = ?, min_stock_level = ?, supplier_id = ? WHERE id = ?',
            [product_name, category, unit_price, cost_price, current_stock, min_stock_level, supplier_id, id]
        );
        
        const [updated] = await db.query('SELECT * FROM products WHERE id = ?', [id]);
        res.json(updated[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM products WHERE id = ?', [id]);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getProducts, createProduct, updateProduct, deleteProduct };