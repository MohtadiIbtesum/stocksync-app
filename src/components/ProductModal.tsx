import React, { useState, useEffect } from 'react';
import { Product, FeatureSettings } from '@/types';
import { X } from 'lucide-react';

interface ProductModalProps {
    product: Product | null;
    onSave: (product: Product) => void;
    onClose: () => void;
    settings: FeatureSettings;
}

const ProductModal = ({ product, onSave, onClose, settings }: ProductModalProps) => {
    const [formData, setFormData] = useState<Product>({ name: "", sku: "", quantity: 0, price: 0, cost: 0 });

    useEffect(() => {
        if (product) {
            setFormData(product);
        } else {
            setFormData({ name: "", sku: "", quantity: 0, price: 0, cost: 0, isBundle: false, bundleItems: [] });
        }
    }, [product]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'number' ? parseFloat(value) || 0 : value }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-lg m-4">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200">{product ? 'Edit Product' : 'Add New Product'}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"><X size={24} /></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-600 dark:text-gray-300">Product Name</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                     <div>
                        <label htmlFor="sku" className="block text-sm font-medium text-gray-600 dark:text-gray-300">SKU</label>
                        <input type="text" name="sku" id="sku" value={formData.sku} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="quantity" className="block text-sm font-medium text-gray-600 dark:text-gray-300">Quantity</label>
                            <input type="number" name="quantity" id="quantity" value={formData.quantity} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>
                        <div>
                            <label htmlFor="price" className="block text-sm font-medium text-gray-600 dark:text-gray-300">Price</label>
                            <input type="number" name="price" id="price" value={formData.price} onChange={handleChange} step="0.01" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>
                        {settings.profitMarginCalculation && (
                             <div>
                                <label htmlFor="cost" className="block text-sm font-medium text-gray-600 dark:text-gray-300">Cost</label>
                                <input type="number" name="cost" id="cost" value={formData.cost} onChange={handleChange} step="0.01" required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                            </div>
                        )}
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="bg-gray-200 dark:bg-gray-600 dark:text-white font-semibold py-2 px-4 rounded-lg">Cancel</button>
                        <button type="submit" className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg">Save Product</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProductModal;