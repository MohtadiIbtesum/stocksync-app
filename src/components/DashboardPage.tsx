// ==================================================================================
// FILE: src/app/components/DashboardPage.tsx
// PURPOSE: Added a sales graph to visualize revenue over the last 7 days.
// ==================================================================================
import React, { useEffect, useState } from 'react';
import { Product, Sale, FeatureSettings } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';

const DashboardPage = ({ products, sales, settings }: { products: Product[], sales: Sale[], settings: FeatureSettings }) => {
    const [scriptLoaded, setScriptLoaded] = useState(false);

    useEffect(() => {
        const scriptId = 'recharts-script';
        if (document.getElementById(scriptId)) {
            setScriptLoaded(true);
            return;
        }
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://unpkg.com/recharts/umd/Recharts.min.js';
        script.async = true;
        script.onload = () => setScriptLoaded(true);
        document.body.appendChild(script);
    }, []);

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
        
    // Process sales data for the graph
    const salesByDay = sales.reduce((acc, sale) => {
        const saleDate = new Date(sale.saleDate);
        const dayKey = saleDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

        if (!acc[dayKey]) {
            acc[dayKey] = { revenue: 0, profit: 0 };
        }
        
        const product = products.find(p => p.id === sale.product.id);
        const costOfGoods = (product?.cost || 0) * sale.quantitySold;
        const profit = sale.totalPrice - costOfGoods;

        acc[dayKey].revenue += sale.totalPrice;
        acc[dayKey].profit += profit;

        return acc;
    }, {} as Record<string, { revenue: number, profit: number }>);

    // Create a complete list of the last 7 days to ensure the graph is continuous
    const last7Days = [...Array(7)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }).reverse();

    const chartData = last7Days.map(day => ({
        name: day,
        Revenue: salesByDay[day]?.revenue || 0,
        Profit: salesByDay[day]?.profit || 0,
    }));

    if (!scriptLoaded) {
        return <div className="text-center p-10 dark:text-white">Loading Chart Library...</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-gray-800 dark:text-gray-100">Dashboard</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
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
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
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

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                <h3 className="text-xl font-bold mb-4 dark:text-white">Sales Performance (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.3)" />
                        <XAxis dataKey="name" stroke="#888888" />
                        <YAxis stroke="#888888" />
                        <Tooltip 
                            contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', border: '1px solid #334155', color: '#cbd5e1' }}
                            itemStyle={{ color: '#94a3b8' }}
                            cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                        />
                        <Legend />
                        <Line type="monotone" dataKey="Revenue" stroke="#3b82f6" strokeWidth={2} activeDot={{ r: 8 }} />
                        {settings.profitMarginCalculation && <Line type="monotone" dataKey="Profit" stroke="#22c55e" strokeWidth={2} />}
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default DashboardPage;
