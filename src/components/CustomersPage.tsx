import React, { useState } from 'react';
import { Sale } from '@/types';

const CustomersPage = ({ sales }: { sales: Sale[] }) => {
    const [selectedCustomer, setSelectedCustomer] = useState<any>(null);

    const customers = sales.reduce((acc, sale) => {
        const key = sale.customer.phone || sale.customer.name;
        if (!acc[key]) {
            acc[key] = {
                ...sale.customer,
                sales: []
            };
        }
        acc[key].sales.push(sale);
        return acc;
    }, {} as any);

    const customerList = Object.values(customers).sort((a: any, b: any) => a.name.localeCompare(b.name));

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
                <h1 className="text-3xl font-bold mb-6 dark:text-white">Customers</h1>
                <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg max-h-[80vh] overflow-y-auto">
                    {customerList.map((customer: any) => (
                        <button key={customer.phone} onClick={() => setSelectedCustomer(customer)} className={`w-full text-left p-4 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 ${selectedCustomer?.phone === customer.phone ? 'bg-blue-50 dark:bg-blue-900/50' : ''}`}>
                            <p className="font-bold dark:text-gray-200">{customer.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{customer.phone}</p>
                        </button>
                    ))}
                </div>
            </div>
            <div className="md:col-span-2">
                {selectedCustomer ? (
                    <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6">
                        <h2 className="text-2xl font-bold mb-2 dark:text-white">{selectedCustomer.name}</h2>
                        <p className="dark:text-gray-400">{selectedCustomer.address}</p>
                        <p className="dark:text-gray-400">{selectedCustomer.phone} | {selectedCustomer.email}</p>
                        
                        <h3 className="text-xl font-semibold mt-6 mb-4 border-t pt-4 dark:border-gray-600 dark:text-white">Purchase History</h3>
                        <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                            {selectedCustomer.sales.sort((a: Sale, b: Sale) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime()).map((sale: Sale) => (
                                <div key={sale.id} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                    <div className="flex justify-between">
                                        <p className="font-semibold dark:text-gray-200">{sale.product.name} (x{sale.quantitySold})</p>
                                        <p className="font-bold dark:text-gray-200">${sale.totalPrice.toFixed(2)}</p>
                                    </div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(sale.saleDate).toLocaleString()}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6">
                        <p className="text-gray-500 dark:text-gray-400">Select a customer to view their details.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CustomersPage;