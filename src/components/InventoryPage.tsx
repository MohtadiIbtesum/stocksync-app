import React, { useState } from 'react';
import { Product, FeatureSettings } from '@/types';
import { Search, PlusCircle, Filter, Download } from 'lucide-react';
import ProductTable from '@/components/ProductTable';

interface InventoryPageProps {
    products: Product[];
    onEditProduct: (product: Product) => void;
    onDeleteProduct: (id: string) => void;
    onAddProduct: () => void;
    onImport: () => void;
    settings: FeatureSettings;
    filterLowStock: boolean;
    setFilterLowStock: (filter: boolean) => void;
}

const InventoryPage = ({ products, onEditProduct, onDeleteProduct, onAddProduct, onImport, settings, filterLowStock, setFilterLowStock }: InventoryPageProps) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [showFilters, setShowFilters] = useState(false);
    const [priceRange, setPriceRange] = useState({ min: '', max: '' });
    const [stockRange, setStockRange] = useState({ min: '', max: '' });
    
    const resetFilters = () => {
        setSearchTerm('');
        setPriceRange({ min: '', max: '' });
        setStockRange({ min: '', max: '' });
        setFilterLowStock(false);
    };

    const filteredProducts = products.filter(p => {
        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.sku.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesLowStock = filterLowStock ? p.quantity <= 10 : true;
        const matchesPrice = (!priceRange.min || p.price >= Number(priceRange.min)) && (!priceRange.max || p.price <= Number(priceRange.max));
        const matchesStock = (!stockRange.min || p.quantity >= Number(stockRange.min)) && (!stockRange.max || p.quantity <= Number(stockRange.max));
        return matchesSearch && matchesLowStock && matchesPrice && matchesStock;
    });
    
    const handleExport = () => {
        const headers = "sku,name,quantity,price,cost\n";
        const csv = products.map(p => `${p.sku},"${p.name}",${p.quantity},${p.price},${p.cost || 0}`).join("\n");
        const blob = new Blob([headers + csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", `inventory-export-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <>
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <div className="flex gap-2 w-full md:w-auto">
                    <div className="relative flex-grow">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input type="text" placeholder="Search by name or SKU..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 bg-white dark:bg-gray-700 border dark:border-gray-600 text-gray-600 dark:text-gray-300 font-semibold py-2 px-4 rounded-lg"><Filter size={20} /> Filters</button>
                </div>
                <div className="flex gap-2">
                    <button onClick={onImport} className="flex items-center gap-2 bg-teal-600 text-white font-semibold py-2 px-4 rounded-lg"><Download size={20} /> Import CSV</button>
                    {settings.exportableReports && <button onClick={handleExport} className="flex items-center gap-2 bg-gray-600 text-white font-semibold py-2 px-4 rounded-lg"><Download size={20} /> Export CSV</button>}
                    <button onClick={onAddProduct} className="flex items-center gap-2 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg"><PlusCircle size={20} /> Add Product</button>
                </div>
            </div>
            
            {showFilters && (
                <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg mb-4 flex flex-col md:flex-row gap-4 items-center">
                    <div className="flex items-center gap-2">
                        <label className="text-sm">Price:</label>
                        <input type="number" placeholder="Min" value={priceRange.min} onChange={e => setPriceRange(p => ({...p, min: e.target.value}))} className="w-24 p-1 border rounded dark:bg-gray-600 dark:border-gray-500" />
                        <span>-</span>
                        <input type="number" placeholder="Max" value={priceRange.max} onChange={e => setPriceRange(p => ({...p, max: e.target.value}))} className="w-24 p-1 border rounded dark:bg-gray-600 dark:border-gray-500" />
                    </div>
                     <div className="flex items-center gap-2">
                        <label className="text-sm">Stock:</label>
                        <input type="number" placeholder="Min" value={stockRange.min} onChange={e => setStockRange(p => ({...p, min: e.target.value}))} className="w-24 p-1 border rounded dark:bg-gray-600 dark:border-gray-500" />
                        <span>-</span>
                        <input type="number" placeholder="Max" value={stockRange.max} onChange={e => setStockRange(p => ({...p, max: e.target.value}))} className="w-24 p-1 border rounded dark:bg-gray-600 dark:border-gray-500" />
                    </div>
                    <button onClick={resetFilters} className="bg-red-500 text-white text-sm font-bold py-1 px-3 rounded">Clear All Filters</button>
                </div>
            )}
            
            {filterLowStock && (
                <div className="bg-yellow-100 dark:bg-yellow-900/50 border-l-4 border-yellow-500 text-yellow-700 dark:text-yellow-300 p-4 mb-4 rounded-r-lg flex justify-between items-center">
                    <p>Showing only low stock items (10 or less).</p>
                    <button onClick={() => setFilterLowStock(false)} className="font-bold">Clear Filter</button>
                </div>
            )}
            <ProductTable products={filteredProducts} onEdit={onEditProduct} onDelete={onDeleteProduct} />
        </>
    );
};

export default InventoryPage;