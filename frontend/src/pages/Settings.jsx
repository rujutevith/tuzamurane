import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import AdminProfile from '../components/AdminProfile';
import { BellIcon, LanguageIcon, SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const Settings = () => {
  const [settings, setSettings] = useState({
    notifications: true,
    language: 'english',
    theme: 'light'
  });

  const handleSave = () => {
    localStorage.setItem('appSettings', JSON.stringify(settings));
    toast.success('Settings saved successfully');
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto bg-white">
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 px-8 py-4">
          <div className="flex justify-end">
            <AdminProfile />
          </div>
        </div>
        
        <div className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
            <p className="text-gray-600 mt-1">Configure your application preferences</p>
          </div>

          <div className="max-w-2xl space-y-6">
            {/* Notifications */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <BellIcon className="h-6 w-6 text-green-700" />
                  <div>
                    <h3 className="font-semibold text-gray-800">Notifications</h3>
                    <p className="text-sm text-gray-500">Receive email notifications for sales and updates</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.notifications}
                    onChange={(e) => setSettings({ ...settings, notifications: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-700"></div>
                </label>
              </div>
            </div>

            {/* Language */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <LanguageIcon className="h-6 w-6 text-green-700" />
                  <div>
                    <h3 className="font-semibold text-gray-800">Language</h3>
                    <p className="text-sm text-gray-500">Select your preferred language</p>
                  </div>
                </div>
                <select
                  value={settings.language}
                  onChange={(e) => setSettings({ ...settings, language: e.target.value })}
                  className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="english">English</option>
                  <option value="kinyarwanda">Kinyarwanda</option>
                  <option value="french">French</option>
                </select>
              </div>
            </div>

            {/* Theme */}
            <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  {settings.theme === 'light' ? (
                    <SunIcon className="h-6 w-6 text-green-700" />
                  ) : (
                    <MoonIcon className="h-6 w-6 text-green-700" />
                  )}
                  <div>
                    <h3 className="font-semibold text-gray-800">Theme</h3>
                    <p className="text-sm text-gray-500">Choose between light and dark mode</p>
                  </div>
                </div>
                <select
                  value={settings.theme}
                  onChange={(e) => setSettings({ ...settings, theme: e.target.value })}
                  className="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSave}
                className="bg-gradient-to-r from-green-700 to-emerald-700 text-white px-6 py-2 rounded-lg font-semibold hover:from-green-800 hover:to-emerald-800 transition-all duration-200"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;