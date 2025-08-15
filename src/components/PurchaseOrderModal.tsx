import React, { useState } from 'react';
import { Product, Supplier, PurchaseOrder } from '@/types';
import { toast } from 'react-hot-toast';

interface PurchaseOrderModalProps {
    products: Product[];
    suppliers: Supplier[];
    onSave: (po: Omit<PurchaseOrder, 'id'>) => void;
    onClose: () => void;
}

const PurchaseOrderModal = ({ products, suppliers, onSave, onClose }: PurchaseOrderModalProps) => {
    const [supplierId, setSupplierId] = useState('');
    const [items, setItems] = useState([{ productId: '', quantity: 1, cost: 0 }]);

    const handleAddItem = () => {
        setItems([...items, { productId: '', quantity: 1, cost: 0 }]);
    };
    
    const handleRemoveItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleItemChange = (index: number, field: string, value: string) => {
        const newItems = [...items];
        const product = products.find(p => p.id === (field === 'productId' ? value : newItems[index].productId));
        
        if (field === 'productId') {
            newItems[index].productId = value;
            newItems[index].cost = product?.cost || 0;
        } else {
            (newItems[index] as any)[field] = Number(value);
        }
        setItems(newItems);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const supplier = suppliers.find(s => s.id === supplierId);
        if(!supplier) { toast.error("Please select a supplier."); return; }
        
        const totalCost = items.reduce((acc, item) => acc + (item.cost * item.quantity), 0);
        
        const newPO: Omit<PurchaseOrder, 'id'> = {
            poNumber: `PO-${Date.now()}`,
            supplierId,
            supplierName: supplier.name,
            items: items.filter(i => i.productId).map(item => {
                const product = products.find(p => p.id === item.productId);
                return { ...item, name: product!.name, sku: product!.sku };
            }),
            totalCost,
            status: 'Pending',
            paymentStatus: 'Unpaid',
            orderDate: new Date().toISOString()
        };
        onSave(newPO);
    };
    
    const totalCost = items.reduce((acc, item) => acc + (item.cost * item.quantity), 0);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-2xl">
                <h2 className="text-2xl font-bold mb-6 dark:text-white">Create Purchase Order</h2>
                <form onSubmit={handleSubmit} className="space-y-4 max-h-[80vh] overflow-y-auto pr-4">
                    <div>
                        <label className="block text-sm font-medium dark:text-gray-300">Supplier</label>
                        <select value={supplierId} onChange={e => setSupplierId(e.target.value)} required className="w-full p-2 border rounded mt-1 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="">Select a supplier</option>
                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </select>
                    </div>
                    <h3 className="text-lg font-semibold pt-2 border-t dark:border-gray-600 dark:text-white">Items</h3>
                    {items.map((item, index) => (
                        <div key={index} className="grid grid-cols-12 gap-2 items-center">
                            <select value={item.productId} onChange={e => handleItemChange(index, 'productId', e.target.value)} className="col-span-5 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                <option value="">Select Product</option>
                                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                            <input type="number" value={item.quantity} onChange={e => handleItemChange(index, 'quantity', e.target.value)} min="1" className="col-span-2 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                            <input type="number" value={item.cost} onChange={e => handleItemChange(index, 'cost', e.target.value)} step="0.01" className="col-span-2 p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                            <p className="col-span-2 text-right dark:text-gray-300">${(item.quantity * item.cost).toFixed(2)}</p>
                            <button type="button" onClick={() => handleRemoveItem(index)} className="col-span-1 text-red-500 font-bold">X</button>
                        </div>
                    ))}
                    <button type="button" onClick={handleAddItem} className="text-blue-600 dark:text-blue-400 font-semibold">Add Item</button>

                    <div className="text-right font-bold text-xl pt-4 border-t dark:border-gray-600 dark:text-white">Total: ${totalCost.toFixed(2)}</div>
                    
                    <div className="flex justify-end gap-4 pt-4">
                        <button type="button" onClick={onClose} className="bg-gray-200 dark:bg-gray-600 dark:text-white px-4 py-2 rounded">Cancel</button>
                        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">Create PO</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PurchaseOrderModal;
