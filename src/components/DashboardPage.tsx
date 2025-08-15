import React from 'react';
import { Product, Sale, FeatureSettings } from '@/types';

const DashboardPage = ({ products, sales, settings }: { products: Product[], sales: Sale[], settings: FeatureSettings }) => {
    const totalRevenue = sales.reduce((acc, sale) => acc + sale.totalPrice, 0);
    
    const totalCost = sales.reduce((acc, sale) => {
        const product = products.find(p => p.id === sale.product.id);
        return acc + ((product?.cost || 0) * sale.quantitySold);
    }, 0);

    const totalProfit = totalRevenue - totalCost;

    const topSellingProducts = sales
        .reduce((acc, sale) => {
            const existing = acc.find(item => item.id === sale.product.id);
            if (existing) {
                existing.quantity += sale.quantitySold;
            } else {
                acc.push({ id: sale.product.id, name: sale.product.name, quantity: sale.quantitySold });
            }
            return acc;
        }, [] as { id: string, name: string, quantity: number }[])
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-gray-100">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Revenue</h3>
                    <p className="text-3xl font-bold text-gray-800 dark:text-gray-100">${totalRevenue.toFixed(2)}</p>
                </div>
                {settings.profitMarginCalculation && (
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                        <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Profit</h3>
                        <p className="text-3xl font-bold text-green-600">${totalProfit.toFixed(2)}</p>
                    </div>
                )}
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg md:col-span-1">
                    <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">Top Selling Products</h3>
                    <ul className="mt-2 space-y-2 text-gray-700 dark:text-gray-300">
                        {topSellingProducts.map(p => (
                            <li key={p.id} className="flex justify-between">
                                <span>{p.name}</span>
                                <span className="font-bold">{p.quantity} sold</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default DashboardPage;