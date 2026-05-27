const db = require('../config/database');

const getCustomers = async (req, res) => {
    try {
        const [customers] = await db.query(
            'SELECT * FROM customers ORDER BY created_at DESC'
        );
        res.json(customers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createCustomer = async (req, res) => {
    try {
        const { full_name, phone, email, address } = req.body;
        const customer_code = `CUST${Date.now()}`;
        
        const [result] = await db.query(
            'INSERT INTO customers (customer_code, full_name, phone, email, address) VALUES (?, ?, ?, ?, ?)',
            [customer_code, full_name, phone, email, address]
        );
        
        const [newCustomer] = await db.query(
            'SELECT * FROM customers WHERE id = ?',
            [result.insertId]
        );
        
        res.status(201).json(newCustomer[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, phone, email, address } = req.body;
        
        await db.query(
            'UPDATE customers SET full_name = ?, phone = ?, email = ?, address = ? WHERE id = ?',
            [full_name, phone, email, address, id]
        );
        
        const [updated] = await db.query('SELECT * FROM customers WHERE id = ?', [id]);
        res.json(updated[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteCustomer = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM customers WHERE id = ?', [id]);
        res.json({ message: 'Customer deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getCustomers, createCustomer, updateCustomer, deleteCustomer };