const db = require('../config/database');

const getDashboardStats = async (req, res) => {
    try {
        const [customers] = await db.query('SELECT COUNT(*) as count FROM customers');
        const [products] = await db.query('SELECT COUNT(*) as count FROM products');
        const [sales] = await db.query('SELECT COUNT(*) as count, SUM(total_amount) as revenue FROM sales_transactions WHERE status = "completed"');
        
        res.json({
            totalCustomers: customers[0].count,
            totalProducts: products[0].count,
            totalSales: sales[0].count,
            totalRevenue: sales[0].revenue || 0
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getSalesReport = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;
        
        let query = `
            SELECT DATE(sale_date) as date, COUNT(*) as count, SUM(total_amount) as revenue
            FROM sales_transactions
            WHERE status = "completed"
        `;
        
        if (start_date && end_date) {
            query += ` AND sale_date BETWEEN '${start_date}' AND '${end_date}'`;
        }
        
        query += ` GROUP BY DATE(sale_date) ORDER BY date DESC`;
        
        const [report] = await db.query(query);
        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDashboardStats, getSalesReport };