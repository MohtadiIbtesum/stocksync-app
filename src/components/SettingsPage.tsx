// FILE: app/components/SettingsPage.tsx
import React, { useState, useEffect } from "react";
import { FeatureSettings } from "@/types";

interface SettingsPageProps {
    settings: FeatureSettings;
    onSave: (settings: FeatureSettings) => void;
    onBackup: () => void;
    onRestore: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

const SettingsPage = ({ settings, onSave, onBackup, onRestore }: SettingsPageProps) => {
    const [localSettings, setLocalSettings] = useState<FeatureSettings>(settings);

    useEffect(() => { setLocalSettings(settings); }, [settings]);

    const handleToggle = (feature: keyof FeatureSettings) => {
        setLocalSettings(prev => ({ ...prev, [feature]: !prev[feature] }));
    };
    
    const handleRestoreClick = () => {
        const fileInput = document.getElementById('restore-input');
        fileInput?.click();
    };

    const ToggleSwitch = ({ label, feature, isEnabled }: { label: string, feature: keyof FeatureSettings, isEnabled: boolean }) => (
        <div className="flex items-center justify-between bg-gray-100 dark:bg-gray-700 p-4 rounded-lg">
            <span className="font-medium text-gray-700 dark:text-gray-200">{label}</span>
            <button onClick={() => handleToggle(feature)} className={`w-14 h-8 rounded-full flex items-center transition-colors ${isEnabled ? 'bg-blue-600' : 'bg-gray-400 dark:bg-gray-600'}`}>
                <span className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform ${isEnabled ? 'translate-x-7' : 'translate-x-1'}`} />
            </button>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-gray-100">Feature Management</h1>
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg space-y-4">
                <h2 className="text-xl font-semibold border-b pb-2 pt-4 text-gray-700 dark:text-gray-200 dark:border-gray-600">Core Business & Operations</h2>
                <ToggleSwitch label="Supplier Management" feature="supplierManagement" isEnabled={localSettings.supplierManagement} />
                <ToggleSwitch label="Purchase Orders" feature="purchaseOrders" isEnabled={localSettings.purchaseOrders} />
                <ToggleSwitch label="User Roles & Permissions" feature="userRoles" isEnabled={localSettings.userRoles} />
                <ToggleSwitch label="Barcode Scanning" feature="barcodeScanning" isEnabled={localSettings.barcodeScanning} />
                <ToggleSwitch label="Kitting / Product Bundling" feature="kittingBundling" isEnabled={localSettings.kittingBundling} />
                <ToggleSwitch label="Receipt Printing" feature="receiptPrinting" isEnabled={localSettings.receiptPrinting} />
                
                <h2 className="text-xl font-semibold border-b pb-2 pt-4 text-gray-700 dark:text-gray-200 dark:border-gray-600">Analytics & Reporting</h2>
                <ToggleSwitch label="Sales Dashboard" feature="salesDashboard" isEnabled={localSettings.salesDashboard} />
                <ToggleSwitch label="Profit Margin Calculation" feature="profitMarginCalculation" isEnabled={localSettings.profitMarginCalculation} />
                <ToggleSwitch label="Low Stock Alerts" feature="lowStockAlerts" isEnabled={localSettings.lowStockAlerts} />
                <ToggleSwitch label="Exportable Reports" feature="exportableReports" isEnabled={localSettings.exportableReports} />

                <h2 className="text-xl font-semibold border-b pb-2 pt-4 text-gray-700 dark:text-gray-200 dark:border-gray-600">Customer Engagement (CRM)</h2>
                <ToggleSwitch label="Customer Purchase History" feature="customerPurchaseHistory" isEnabled={localSettings.customerPurchaseHistory} />
                <ToggleSwitch label="Automated Email Receipts" feature="automatedEmailReceipts" isEnabled={localSettings.automatedEmailReceipts} />
                
                <h2 className="text-xl font-semibold border-b pb-2 pt-4 text-gray-700 dark:text-gray-200 dark:border-gray-600">Platform & UX</h2>
                <ToggleSwitch label="Dashboard Customization" feature="dashboardCustomization" isEnabled={localSettings.dashboardCustomization} />
                <ToggleSwitch label="Data Backup & Restore" feature="dataBackupRestore" isEnabled={localSettings.dataBackupRestore} />
                <ToggleSwitch label="E-commerce Integration" feature="ecommerceIntegration" isEnabled={localSettings.ecommerceIntegration} />
                <ToggleSwitch label="API Key Management" feature="apiKeyManagement" isEnabled={localSettings.apiKeyManagement} />

                {settings.dataBackupRestore && (
                    <div className="pt-4 flex gap-4">
                        <button onClick={onBackup} className="bg-blue-600 text-white font-bold py-2 px-4 rounded-lg">Backup All Data</button>
                        <button onClick={handleRestoreClick} className="bg-red-600 text-white font-bold py-2 px-4 rounded-lg">Restore from Backup</button>
                        <input type="file" id="restore-input" accept=".json" className="hidden" onChange={onRestore} />
                    </div>
                )}

                <div className="pt-6 flex justify-end">
                    <button onClick={() => onSave(localSettings)} className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700">Save Settings</button>
                </div>
            </div>
        </div>
    );
};

export default SettingsPage;
