const db = require('../config/database');

const getSuppliers = async (req, res) => {
    try {
        const [suppliers] = await db.query('SELECT * FROM suppliers ORDER BY created_at DESC');
        res.json(suppliers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const createSupplier = async (req, res) => {
    try {
        const { company_name, contact_person, phone, email, address } = req.body;
        const supplier_code = `SUP${Date.now()}`;
        
        const [result] = await db.query(
            'INSERT INTO suppliers (supplier_code, company_name, contact_person, phone, email, address) VALUES (?, ?, ?, ?, ?, ?)',
            [supplier_code, company_name, contact_person, phone, email, address]
        );
        
        const [newSupplier] = await db.query('SELECT * FROM suppliers WHERE id = ?', [result.insertId]);
        res.status(201).json(newSupplier[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updateSupplier = async (req, res) => {
    try {
        const { id } = req.params;
        const { company_name, contact_person, phone, email, address } = req.body;
        
        await db.query(
            'UPDATE suppliers SET company_name = ?, contact_person = ?, phone = ?, email = ?, address = ? WHERE id = ?',
            [company_name, contact_person, phone, email, address, id]
        );
        
        const [updated] = await db.query('SELECT * FROM suppliers WHERE id = ?', [id]);
        res.json(updated[0]);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteSupplier = async (req, res) => {
    try {
        const { id } = req.params;
        await db.query('DELETE FROM suppliers WHERE id = ?', [id]);
        res.json({ message: 'Supplier deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getSuppliers, createSupplier, updateSupplier, deleteSupplier };