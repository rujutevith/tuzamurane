const db = require('../config/database');

const getSales = async (req, res) => {
    try {
        const [sales] = await db.query(`
            SELECT s.*, c.full_name as customer_name 
            FROM sales_transactions s
            LEFT JOIN customers c ON s.customer_id = c.id
            ORDER BY s.created_at DESC
        `);
        res.json(sales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createSale = async (req, res) => {
    try {
        const { customer_id, items, payment_method, created_by } = req.body;
        const invoice_number = `INV${Date.now()}`;
        
        let subtotal = 0;
        for (const item of items) {
            subtotal += item.quantity * item.unit_price;
        }
        
        const tax = subtotal * 0.18;
        const total_amount = subtotal + tax;
        
        // Start transaction
        await db.query('START TRANSACTION');
        
        const [saleResult] = await db.query(
            `INSERT INTO sales_transactions 
            (invoice_number, customer_id, subtotal, tax, total_amount, payment_method, created_by, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, 'completed')`,
            [invoice_number, customer_id || null, subtotal, tax, total_amount, payment_method, created_by]
        );
        
        const saleId = saleResult.insertId;
        
        for (const item of items) {
            await db.query(
                'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
                [saleId, item.product_id, item.quantity, item.unit_price, item.quantity * item.unit_price]
            );
            
            await db.query(
                'UPDATE products SET current_stock = current_stock - ? WHERE id = ?',
                [item.quantity, item.product_id]
            );
        }
        
        await db.query('COMMIT');
        
        const [newSale] = await db.query(
            `SELECT s.*, c.full_name as customer_name 
            FROM sales_transactions s 
            LEFT JOIN customers c ON s.customer_id = c.id 
            WHERE s.id = ?`,
            [saleId]
        );
        
        res.status(201).json(newSale[0]);
    } catch (error) {
        await db.query('ROLLBACK');
        console.error('Error creating sale:', error);
        res.status(500).json({ message: error.message });
    }
};

const getSaleDetails = async (req, res) => {
    try {
        const { id } = req.params;
        
        const [sale] = await db.query(`
            SELECT s.*, c.full_name as customer_name, u.full_name as created_by_name
            FROM sales_transactions s
            LEFT JOIN customers c ON s.customer_id = c.id
            LEFT JOIN users u ON s.created_by = u.id
            WHERE s.id = ?
        `, [id]);
        
        const [items] = await db.query(`
            SELECT si.*, p.product_name, p.product_code
            FROM sale_items si
            JOIN products p ON si.product_id = p.id
            WHERE si.sale_id = ?
        `, [id]);
        
        res.json({ sale: sale[0], items });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getSales, createSale, getSaleDetails };