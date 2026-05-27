import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import AdminProfile from '../components/AdminProfile';
import toast from 'react-hot-toast';
import { PlusIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';
import api from '../api';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [formData, setFormData] = useState({
    customer_id: '',
    payment_method: 'cash',
    items: []
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [salesRes, customersRes, productsRes] = await Promise.all([
        api.get('/sales'),
        api.get('/customers'),
        api.get('/products')
      ]);
      setSales(salesRes.data);
      setCustomers(customersRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (product) => {
    const existingItem = cart.find(item => item.product_id === product.id);
    if (existingItem) {
      setCart(cart.map(item =>
        item.product_id === product.id
          ? { ...item, quantity: item.quantity + 1, total_price: (item.quantity + 1) * item.unit_price }
          : item
      ));
    } else {
      setCart([...cart, {
        product_id: product.id,
        product_name: product.product_name,
        quantity: 1,
        unit_price: product.unit_price,
        total_price: product.unit_price
      }]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter(item => item.product_id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) {
      removeFromCart(productId);
      return;
    }
    setCart(cart.map(item =>
      item.product_id === productId
        ? { ...item, quantity, total_price: quantity * item.unit_price }
        : item
    ));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.total_price, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      toast.error('Please add items to the cart');
      return;
    }

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const saleData = {
      customer_id: formData.customer_id || null,
      items: cart.map(item => ({
        product_id: item.product_id,
        quantity: item.quantity,
        unit_price: item.unit_price
      })),
      payment_method: formData.payment_method,
      created_by: user.id || 1
    };

    try {
      await api.post('/sales', saleData);
      toast.success('Sale completed successfully');
      setShowModal(false);
      setCart([]);
      setFormData({ customer_id: '', payment_method: 'cash', items: [] });
      fetchData();
    } catch (error) {
      console.error('Error creating sale:', error);
      toast.error(error.response?.data?.message || 'Failed to complete sale');
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 ml-64 flex items-center justify-center bg-white">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading sales data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto bg-white">
        {/* Top Header with Admin Profile */}
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex justify-end">
            <AdminProfile />
          </div>
        </div>
        
        <div className="p-8">
          <div className="flex justify-between items-center mb-8 fade-in">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Sales Transactions</h1>
              <p className="text-gray-600 mt-1">Record and manage sales</p>
            </div>
            <button
              onClick={() => {
                setCart([]);
                setFormData({ customer_id: '', payment_method: 'cash', items: [] });
                setShowModal(true);
              }}
              className="bg-gradient-to-r from-green-700 to-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-green-800 hover:to-emerald-800 transition-all duration-200 transform hover:scale-105"
            >
              <PlusIcon className="h-5 w-5" />
              New Sale
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-lg overflow-hidden fade-in border border-gray-200">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Method</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {sales.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                        No sales recorded yet. Click "New Sale" to create one.
                      </td>
                    </tr>
                  ) : (
                    sales.map((sale) => (
                      <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{sale.invoice_number}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{sale.customer_name || 'Walk-in Customer'}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">{sale.total_amount.toLocaleString()} RWF</td>
                        <td className="px-6 py-4 text-sm text-gray-600 capitalize">{sale.payment_method.replace('_', ' ')}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{new Date(sale.sale_date).toLocaleDateString()}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-xs rounded-full font-medium ${
                            sale.status === 'completed' ? 'bg-green-100 text-green-800' :
                            sale.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {sale.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* New Sale Modal */}
          {showModal && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 fade-in">
              <div className="bg-white rounded-xl p-8 w-full max-w-4xl max-h-[90vh] overflow-y-auto transform transition-all">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">New Sale Transaction</h2>
                  <button
                    onClick={() => setShowModal(false)}
                    className="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <XMarkIcon className="h-6 w-6" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left side - Product selection */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Products</h3>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {products.map((product) => (
                        <div
                          key={product.id}
                          className="flex justify-between items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                          onClick={() => addToCart(product)}
                        >
                          <div>
                            <p className="font-medium text-gray-800">{product.product_name}</p>
                            <p className="text-sm text-gray-500">Stock: {product.current_stock} | {product.unit_price.toLocaleString()} RWF</p>
                          </div>
                          <button className="bg-green-700 text-white px-3 py-1 rounded-lg text-sm hover:bg-green-800">
                            Add
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right side - Cart */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Shopping Cart</h3>
                    <div className="space-y-3 mb-4 max-h-96 overflow-y-auto">
                      {cart.length === 0 ? (
                        <p className="text-gray-500 text-center py-8">Cart is empty</p>
                      ) : (
                        cart.map((item) => (
                          <div key={item.product_id} className="flex justify-between items-center p-3 border border-gray-200 rounded-lg">
                            <div className="flex-1">
                              <p className="font-medium text-gray-800">{item.product_name}</p>
                              <p className="text-sm text-gray-500">{item.unit_price.toLocaleString()} RWF</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="number"
                                min="1"
                                value={item.quantity}
                                onChange={(e) => updateQuantity(item.product_id, parseInt(e.target.value))}
                                className="w-20 px-2 py-1 border border-gray-300 rounded text-center"
                              />
                              <button
                                onClick={() => removeFromCart(item.product_id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <TrashIcon className="h-5 w-5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex justify-between mb-2">
                        <span className="text-gray-600">Subtotal:</span>
                        <span className="font-semibold">{calculateTotal().toLocaleString()} RWF</span>
                      </div>
                      <div className="flex justify-between mb-4">
                        <span className="text-gray-600">Tax (18%):</span>
                        <span className="font-semibold">{(calculateTotal() * 0.18).toLocaleString()} RWF</span>
                      </div>
                      <div className="flex justify-between mb-4 pb-4 border-b">
                        <span className="text-lg font-bold text-gray-800">Total:</span>
                        <span className="text-lg font-bold text-green-700">{(calculateTotal() * 1.18).toLocaleString()} RWF</span>
                      </div>

                      <form onSubmit={handleSubmit}>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                            <select
                              value={formData.customer_id}
                              onChange={(e) => setFormData({ ...formData, customer_id: e.target.value })}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                            >
                              <option value="">Walk-in Customer</option>
                              {customers.map((customer) => (
                                <option key={customer.id} value={customer.id}>
                                  {customer.full_name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                            <select
                              value={formData.payment_method}
                              onChange={(e) => setFormData({ ...formData, payment_method: e.target.value })}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                            >
                              <option value="cash">Cash</option>
                              <option value="mobile_money">Mobile Money</option>
                              <option value="bank_transfer">Bank Transfer</option>
                            </select>
                          </div>
                          <button
                            type="submit"
                            disabled={cart.length === 0}
                            className="w-full bg-gradient-to-r from-green-700 to-emerald-700 text-white py-2 rounded-lg font-semibold hover:from-green-800 hover:to-emerald-800 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Complete Sale
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sales;