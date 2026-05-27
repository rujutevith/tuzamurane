const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const { login, signup } = require('../controllers/authController');
const customerController = require('../controllers/customerController');
const productController = require('../controllers/productController');
const supplierController = require('../controllers/supplierController');
const saleController = require('../controllers/saleController');
const reportController = require('../controllers/reportController');

// Auth (public)
router.post('/login', login);
router.post('/signup', signup);

// Protected routes
router.use(authenticateToken);

// Customers
router.get('/customers', customerController.getCustomers);
router.post('/customers', customerController.createCustomer);
router.put('/customers/:id', customerController.updateCustomer);
router.delete('/customers/:id', customerController.deleteCustomer);

// Products
router.get('/products', productController.getProducts);
router.post('/products', productController.createProduct);
router.put('/products/:id', productController.updateProduct);
router.delete('/products/:id', productController.deleteProduct);

// Suppliers
router.get('/suppliers', supplierController.getSuppliers);
router.post('/suppliers', supplierController.createSupplier);
router.put('/suppliers/:id', supplierController.updateSupplier);
router.delete('/suppliers/:id', supplierController.deleteSupplier);

// Sales
router.get('/sales', saleController.getSales);
router.post('/sales', saleController.createSale);
router.get('/sales/:id', saleController.getSaleDetails);

// Reports
router.get('/reports/dashboard', reportController.getDashboardStats);
router.get('/reports/sales', reportController.getSalesReport);

module.exports = router;