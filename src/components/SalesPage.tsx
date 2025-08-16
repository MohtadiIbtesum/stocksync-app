import React, { useState, useEffect } from 'react';
import { onSnapshot, collection, doc, runTransaction } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Product, Sale, Customer, FeatureSettings } from '@/types';
import { toast } from 'react-hot-toast';
import { Printer } from 'lucide-react';

interface SalesPageProps {
    products: Product[];
    settings: FeatureSettings;
}

const SalesPage = ({ products, settings }: SalesPageProps) => {
    const [sales, setSales] = useState<Sale[]>([]);
    const [loadingSales, setLoadingSales] = useState(true);
    const [selectedProductId, setSelectedProductId] = useState('');
    const [quantitySold, setQuantitySold] = useState(1);
    const [customer, setCustomer] = useState<Customer>({ name: '', address: '', phone: '', email: '' });

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "sales"), (snapshot) => {
            const salesData: Sale[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale));
            setSales(salesData.sort((a, b) => new Date(b.saleDate).getTime() - new Date(a.saleDate).getTime()));
            setLoadingSales(false);
        });
        return () => unsubscribe();
    }, []);
    
    const handleCustomerChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCustomer(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handlePrintReceipt = (sale: Sale) => {
        const receiptContent = `
            <html>
                <head><title>Receipt</title><style>body{font-family:monospace;}</style></head>
                <body>
                    <h2>Sale Receipt</h2>
                    <p><strong>Date:</strong> ${new Date(sale.saleDate).toLocaleString()}</p>
                    <p><strong>Customer:</strong> ${sale.customer.name}</p>
                    <hr/>
                    <h4>Items:</h4>
                    <p>${sale.product.name} (x${sale.quantitySold})</p>
                    <hr/>
                    <h3>Total: $${sale.totalPrice.toFixed(2)}</h3>
                    <p>Thank you for your purchase!</p>
                </body>
            </html>
        `;
        const printWindow = window.open('', '_blank');
        printWindow?.document.write(receiptContent);
        printWindow?.document.close();
        printWindow?.print();
    };

    const handleRecordSale = async (e: React.FormEvent) => {
        e.preventDefault();
        const productToSell = products.find(p => p.id === selectedProductId);

        if (!productToSell) { toast.error("Please select a valid product."); return; }
        if (quantitySold <= 0) { toast.error("Quantity must be greater than zero."); return; }

        try {
            await runTransaction(db, async (transaction) => {
                const itemsToUpdate: { ref: any, newQuantity: number }[] = [];
                if (productToSell.isBundle && productToSell.bundleItems) {
                    for (const item of productToSell.bundleItems) {
                        const productRef = doc(db, "products", item.productId);
                        const productDoc = await transaction.get(productRef);
                        if (!productDoc.exists()) {
                            throw new Error(`Bundled item not found in database.`);
                        }
                        const productData = productDoc.data();
                        if (productData.quantity < item.quantity * quantitySold) {
                            throw new Error(`Not enough stock for bundled item: ${productData.name}`);
                        }
                        itemsToUpdate.push({ ref: productRef, newQuantity: productData.quantity - item.quantity * quantitySold });
                    }
                } else {
                     const productRef = doc(db, "products", productToSell.id!);
                     const productDoc = await transaction.get(productRef);
                     if (!productDoc.exists()) {
                         throw new Error(`Product ${productToSell.name} not found.`);
                     }
                     const productData = productDoc.data();
                     if (productData.quantity < quantitySold) {
                         throw new Error(`Not enough stock for ${productToSell.name}.`);
                     }
                     itemsToUpdate.push({ ref: productRef, newQuantity: productData.quantity - quantitySold });
                }

                itemsToUpdate.forEach(item => transaction.update(item.ref, { quantity: item.newQuantity }));

                const saleRef = doc(collection(db, "sales"));
                const newSale: Omit<Sale, 'id'> = {
                    product: { id: productToSell.id!, name: productToSell.name, sku: productToSell.sku, cost: productToSell.cost || 0 },
                    quantitySold: Number(quantitySold),
                    totalPrice: productToSell.price * Number(quantitySold),
                    saleDate: new Date().toISOString(),
                    customer,
                };
                transaction.set(saleRef, newSale);
            });

            toast.success("Sale recorded successfully!");
            setSelectedProductId('');
            setQuantitySold(1);
            setCustomer({ name: '', address: '', phone: '', email: '' });
        } catch (error) {
            if (error instanceof Error) {
                console.error("Error recording sale: ", error);
                toast.error(`Failed to record sale: ${error.message}`);
            }
        }
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200 mb-4">Record a New Sale</h2>
                    <form onSubmit={handleRecordSale} className="space-y-4">
                        <div>
                            <label className="dark:text-gray-300">Product</label>
                            <select value={selectedProductId} onChange={e => setSelectedProductId(e.target.value)} required className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                                <option value="">Select a product</option>
                                {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="dark:text-gray-300">Quantity</label>
                            <input type="number" value={quantitySold} onChange={e => setQuantitySold(Number(e.target.value))} min="1" required className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        </div>
                        <h3 className="text-lg font-semibold pt-2 border-t dark:border-gray-600 dark:text-white">Customer Details</h3>
                        <input type="text" name="name" value={customer.name} onChange={handleCustomerChange} placeholder="Customer Name" required className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        <input type="text" name="address" value={customer.address} onChange={handleCustomerChange} placeholder="Address (Optional)" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        <input type="tel" name="phone" value={customer.phone} onChange={handleCustomerChange} placeholder="Phone" required className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        <input type="email" name="email" value={customer.email} onChange={handleCustomerChange} placeholder="Email (Optional)" className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                        <button type="submit" className="w-full bg-green-600 text-white font-semibold py-2 rounded-lg">Record Sale</button>
                    </form>
                </div>
            </div>
            <div className="lg:col-span-2">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-700 dark:text-gray-200 mb-4">Recent Sales</h2>
                    <div className="overflow-x-auto max-h-[70vh]">
                        {loadingSales ? <p className="dark:text-gray-300">Loading sales...</p> : (
                            <table className="min-w-full text-sm">
                                <thead className="bg-gray-100 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-2 text-left dark:text-gray-300">Product</th>
                                        <th className="px-4 py-2 text-left dark:text-gray-300">Customer</th>
                                        <th className="px-4 py-2 text-left dark:text-gray-300">Qty</th>
                                        {settings.receiptPrinting && <th className="px-4 py-2 text-left dark:text-gray-300">Actions</th>}
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700">
                                    {sales.map(sale => (
                                        <tr key={sale.id} className="dark:text-gray-300">
                                            <td className="px-4 py-2 font-medium">{sale.product.name}</td>
                                            <td className="px-4 py-2">{sale.customer.name}</td>
                                            <td className="px-4 py-2">{sale.quantitySold}</td>
                                            {settings.receiptPrinting && (
                                                <td className="px-4 py-2">
                                                    <button onClick={() => handlePrintReceipt(sale)} className="text-blue-600 dark:text-blue-400"><Printer size={18} /></button>
                                                </td>
                                            )}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SalesPage;