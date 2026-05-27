import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import AdminProfile from '../components/AdminProfile';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import api from '../api';
import { DocumentArrowDownIcon } from '@heroicons/react/24/outline';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Reports = () => {
  const [salesReport, setSalesReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start_date: '',
    end_date: ''
  });

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    try {
      let url = '/reports/sales';
      if (dateRange.start_date && dateRange.end_date) {
        url += `?start_date=${dateRange.start_date}&end_date=${dateRange.end_date}`;
      }
      const response = await api.get(url);
      setSalesReport(response.data);
    } catch (error) {
      console.error('Error fetching report:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (e) => {
    e.preventDefault();
    fetchReport();
  };

  const chartData = {
    labels: salesReport.map(item => item.date),
    datasets: [
      {
        label: 'Revenue (RWF)',
        data: salesReport.map(item => item.revenue),
        backgroundColor: 'rgba(21, 128, 61, 0.5)',
        borderColor: 'rgb(21, 128, 61)',
        borderWidth: 1,
      },
      {
        label: 'Number of Sales',
        data: salesReport.map(item => item.count),
        backgroundColor: 'rgba(5, 150, 105, 0.5)',
        borderColor: 'rgb(5, 150, 105)',
        borderWidth: 1,
      }
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Sales Report',
      },
    },
  };

  const totalRevenue = salesReport.reduce((sum, item) => sum + (item.revenue || 0), 0);
  const totalSales = salesReport.reduce((sum, item) => sum + (item.count || 0), 0);

  const exportToCSV = () => {
    const headers = ['Date', 'Number of Sales', 'Revenue (RWF)'];
    const csvData = salesReport.map(item => [item.date, item.count, item.revenue]);
    const csvContent = [headers, ...csvData].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales_report_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 ml-64 flex items-center justify-center bg-white">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-700 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading reports...</p>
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
              <h1 className="text-3xl font-bold text-gray-800">Reports</h1>
              <p className="text-gray-600 mt-1">View sales analytics and reports</p>
            </div>
            <button
              onClick={exportToCSV}
              disabled={salesReport.length === 0}
              className="bg-gradient-to-r from-green-700 to-emerald-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:from-green-800 hover:to-emerald-800 transition-all duration-200 disabled:opacity-50"
            >
              <DocumentArrowDownIcon className="h-5 w-5" />
              Export to CSV
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 fade-in">
            <div className="bg-gradient-to-r from-green-700 to-emerald-700 rounded-xl shadow-lg p-6 text-white">
              <p className="text-sm opacity-90">Total Revenue</p>
              <p className="text-3xl font-bold mt-2">{totalRevenue.toLocaleString()} RWF</p>
            </div>
            <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl shadow-lg p-6 text-white">
              <p className="text-sm opacity-90">Total Sales</p>
              <p className="text-3xl font-bold mt-2">{totalSales}</p>
            </div>
          </div>

          {/* Filter Section */}
          <div className="bg-white rounded-xl shadow-lg p-6 mb-8 fade-in border border-gray-200">
            <form onSubmit={handleFilter} className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                <input
                  type="date"
                  value={dateRange.start_date}
                  onChange={(e) => setDateRange({ ...dateRange, start_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                <input
                  type="date"
                  value={dateRange.end_date}
                  onChange={(e) => setDateRange({ ...dateRange, end_date: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              </div>
              <button
                type="submit"
                className="bg-green-700 text-white px-6 py-2 rounded-lg hover:bg-green-800 transition-colors"
              >
                Filter
              </button>
            </form>
          </div>

          {/* Chart Section */}
          {salesReport.length > 0 ? (
            <div className="bg-white rounded-xl shadow-lg p-6 fade-in border border-gray-200">
              <Bar data={chartData} options={chartOptions} />
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-lg p-12 text-center text-gray-500 fade-in border border-gray-200">
              No data available for the selected date range
            </div>
          )}

          {/* Data Table */}
          {salesReport.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg overflow-hidden mt-8 fade-in border border-gray-200">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Number of Sales</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Revenue (RWF)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {salesReport.map((item) => (
                      <tr key={item.date} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-900">{item.date}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{item.count}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-gray-900">{item.revenue.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;