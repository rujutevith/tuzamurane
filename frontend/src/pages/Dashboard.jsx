import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import AdminProfile from '../components/AdminProfile';
import { 
  UsersIcon, 
  CubeIcon, 
  ShoppingCartIcon, 
  CurrencyDollarIcon
} from '@heroicons/react/24/outline';
import { Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import api from '../api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalProducts: 0,
    totalSales: 0,
    totalRevenue: 0
  });
  const [recentSales, setRecentSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, salesRes] = await Promise.all([
        api.get('/reports/dashboard'),
        api.get('/sales')
      ]);
      setStats(statsRes.data);
      setRecentSales(salesRes.data.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    { title: 'Total Customers', value: stats.totalCustomers, icon: UsersIcon, color: 'from-blue-700 to-blue-800', delay: 0 },
    { title: 'Total Products', value: stats.totalProducts, icon: CubeIcon, color: 'from-green-700 to-emerald-700', delay: 100 },
    { title: 'Total Sales', value: stats.totalSales, icon: ShoppingCartIcon, color: 'from-amber-600 to-amber-700', delay: 200 },
    { title: 'Revenue (RWF)', value: `${stats.totalRevenue.toLocaleString()}`, icon: CurrencyDollarIcon, color: 'from-purple-700 to-purple-800', delay: 300 },
  ];

  const lineChartData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [
      {
        label: 'Sales Trend',
        data: [125000, 150000, 180000, 220000, 280000, 350000],
        borderColor: 'rgb(21, 128, 61)',
        backgroundColor: 'rgba(21, 128, 61, 0.1)',
        tension: 0.4,
        fill: true,
      },
    ],
  };

  const doughnutData = {
    labels: ['Rice', 'Beans', 'Cooking Oil', 'Others'],
    datasets: [
      {
        data: [45, 30, 15, 10],
        backgroundColor: ['#15803D', '#166534', '#14532D', '#0F3D24'],
        borderWidth: 0,
      },
    ],
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 ml-64 flex items-center justify-center bg-white">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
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
          <div className="mb-8 fade-in">
            <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
            <p className="text-gray-600 mt-1">Welcome back to Tuzamurane SIMS</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {cards.map((card, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-lg p-6 transform transition-all hover:scale-105 hover:shadow-xl fade-in border border-gray-100"
                style={{ animationDelay: `${card.delay}ms` }}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm">{card.title}</p>
                    <p className="text-2xl font-bold text-gray-800 mt-2">{card.value}</p>
                  </div>
                  <div className={`bg-gradient-to-r ${card.color} p-3 rounded-full`}>
                    <card.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6 fade-in border border-gray-100" style={{ animationDelay: '400ms' }}>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Sales Trend</h2>
              <Line data={lineChartData} options={{ responsive: true, maintainAspectRatio: true }} />
            </div>
            <div className="bg-white rounded-xl shadow-lg p-6 fade-in border border-gray-100" style={{ animationDelay: '500ms' }}>
              <h2 className="text-xl font-semibold text-gray-800 mb-4">Product Distribution</h2>
              <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: true }} />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 fade-in border border-gray-100" style={{ animationDelay: '600ms' }}>
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Recent Transactions</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Invoice #</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {recentSales.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="px-6 py-4 text-center text-gray-500">No recent sales</td>
                    </tr>
                  ) : (
                    recentSales.map((sale) => (
                      <tr key={sale.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{sale.invoice_number}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{sale.customer_name || 'Walk-in Customer'}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">{sale.total_amount.toLocaleString()} RWF</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{new Date(sale.sale_date).toLocaleDateString()}</td>
                        <td className="px-6 py-4">
                          <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800 font-medium">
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
        </div>
      </div>
    </div>
  );
};

export default Dashboard;