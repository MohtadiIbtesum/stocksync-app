// FILE: app/components/Header.tsx
// PURPOSE: The main header component with navigation.

import React from 'react';
import { Package, ShoppingCart, LayoutDashboard, Users, Settings, Truck, LogOut, Share2, KeyRound, Bell, Sun, Moon } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { FeatureSettings } from "@/types";

interface HeaderProps {
    setPage: (page: 'dashboard' | 'inventory' | 'sales' | 'suppliers' | 'purchaseOrders' | 'customers' | 'integrations' | 'apiSettings' | 'settings') => void;
    currentPage: string;
    settings: FeatureSettings;
    lowStockCount: number;
    theme: 'light' | 'dark';
    setTheme: (theme: 'light' | 'dark') => void;
    onBellClick: () => void;
}

const Header = ({ setPage, currentPage, settings, lowStockCount, theme, setTheme, onBellClick }: HeaderProps) => {
  const navLinkClasses = "flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors";
  const activeClasses = "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300";
  const inactiveClasses = "text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-gray-200";

  const handleLogout = () => {
      signOut(auth).catch(error => console.error("Logout Error:", error));
  };

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-40 border-b border-gray-200 dark:border-gray-700">
      <div className="container mx-auto px-4 md:px-8 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
            <Package className="h-8 w-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">StockSync</h1>
        </div>
        <nav className="flex items-center gap-2">
            {settings.salesDashboard && (
                <button onClick={() => setPage('dashboard')} className={`${navLinkClasses} ${currentPage === 'dashboard' ? activeClasses : inactiveClasses}`}><LayoutDashboard size={18} /> Dashboard</button>
            )}
            <button onClick={() => setPage('inventory')} className={`${navLinkClasses} ${currentPage === 'inventory' ? activeClasses : inactiveClasses}`}><Package size={18}/> Inventory</button>
            <button onClick={() => setPage('sales')} className={`${navLinkClasses} ${currentPage === 'sales' ? activeClasses : inactiveClasses}`}><ShoppingCart size={18} /> Sales</button>
            {settings.customerPurchaseHistory && (
                <button onClick={() => setPage('customers')} className={`${navLinkClasses} ${currentPage === 'customers' ? activeClasses : inactiveClasses}`}><Users size={18} /> Customers</button>
            )}
            {settings.supplierManagement && (
                <button onClick={() => setPage('suppliers')} className={`${navLinkClasses} ${currentPage === 'suppliers' ? activeClasses : inactiveClasses}`}><Users size={18} /> Suppliers</button>
            )}
            {settings.purchaseOrders && (
                 <button onClick={() => setPage('purchaseOrders')} className={`${navLinkClasses} ${currentPage === 'purchaseOrders' ? activeClasses : inactiveClasses}`}><Truck size={18} /> Purchase Orders</button>
            )}
            {settings.ecommerceIntegration && (
                 <button onClick={() => setPage('integrations')} className={`${navLinkClasses} ${currentPage === 'integrations' ? activeClasses : inactiveClasses}`}><Share2 size={18} /> Integrations</button>
            )}
            {settings.apiKeyManagement && (
                 <button onClick={() => setPage('apiSettings')} className={`${navLinkClasses} ${currentPage === 'apiSettings' ? activeClasses : inactiveClasses}`}><KeyRound size={18} /> API Settings</button>
            )}
             <button onClick={() => setPage('settings')} className={`${navLinkClasses} ${currentPage === 'settings' ? activeClasses : inactiveClasses}`}><Settings size={18} /> Settings</button>
             <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="ml-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400">
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
             </button>
             {settings.lowStockAlerts && lowStockCount > 0 && (
                <button onClick={onBellClick} className="relative ml-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title={`${lowStockCount} items are low on stock`}>
                    <Bell className="text-yellow-600" size={24} />
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">{lowStockCount}</span>
                </button>
             )}
             <button onClick={handleLogout} className="ml-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400" title="Logout">
                <LogOut size={20} />
             </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;