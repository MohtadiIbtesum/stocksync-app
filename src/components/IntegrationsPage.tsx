import React, { useState } from 'react';
import { toast } from 'react-hot-toast';

const IntegrationsPage = () => {
    const [apiKey, setApiKey] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [lastSync, setLastSync] = useState<string | null>(null);
    const [isSyncing, setIsSyncing] = useState(false);

    const handleConnect = () => {
        if (!apiKey) {
            toast.error("Please enter a Shopify API Key.");
            return;
        }
        setIsConnected(true);
        toast.success("Successfully connected to Shopify!");
    };

    const handleDisconnect = () => {
        setIsConnected(false);
        setApiKey('');
        setLastSync(null);
        toast.success("Disconnected from Shopify.");
    };

    const handleSync = () => {
        setIsSyncing(true);
        toast("Syncing with Shopify...", { icon: '⏳' });
        setTimeout(() => {
            setLastSync(new Date().toLocaleString());
            setIsSyncing(false);
            toast.success("Sync complete!");
        }, 2000);
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 dark:text-white">E-commerce Integrations</h1>
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8 max-w-2xl">
                <div className="flex items-center gap-4">
                    <img src="https://cdn.shopify.com/shopify-marketing_assets/static/shopify-favicon.png" alt="Shopify Logo" className="h-12 w-12"/>
                    <div>
                        <h2 className="text-2xl font-bold dark:text-white">Shopify</h2>
                        <p className="text-gray-500 dark:text-gray-400">Sync your products and orders with your Shopify store.</p>
                    </div>
                </div>
                <div className="mt-6 border-t dark:border-gray-700 pt-6">
                    {isConnected ? (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center bg-green-100 dark:bg-green-900/50 p-4 rounded-lg">
                                <p className="text-green-800 dark:text-green-300 font-semibold">Connected to Shopify</p>
                                <button onClick={handleDisconnect} className="bg-red-500 text-white px-4 py-2 rounded-lg">Disconnect</button>
                            </div>
                            <p className="text-sm dark:text-gray-400">Last Sync: {lastSync || 'Never'}</p>
                            <button onClick={handleSync} disabled={isSyncing} className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg disabled:bg-blue-400">
                                {isSyncing ? 'Syncing...' : 'Sync Now'}
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <p className="dark:text-gray-300">Enter your Shopify API Key to connect your store. This enables automatic inventory updates when you make a sale on Shopify.</p>
                            <input 
                                type="text" 
                                value={apiKey}
                                onChange={e => setApiKey(e.target.value)}
                                placeholder="Enter your Shopify API Key"
                                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                            />
                            <button onClick={handleConnect} className="w-full bg-green-600 text-white font-semibold py-2 rounded-lg">Connect to Shopify</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default IntegrationsPage;