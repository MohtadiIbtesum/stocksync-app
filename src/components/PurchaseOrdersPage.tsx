import React, { useState, useEffect } from 'react';
import { onSnapshot, collection, doc, runTransaction, updateDoc, addDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { PurchaseOrder, Product, Supplier } from '@/types';
import { PlusCircle, Download, Mail } from 'lucide-react';
import { toast } from 'react-hot-toast';
import PurchaseOrderModal from './PurchaseOrderModal';

interface PurchaseOrdersPageProps {
    products: Product[];
    suppliers: Supplier[];
}

const PurchaseOrdersPage = ({ products, suppliers }: PurchaseOrdersPageProps) => {
    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [isPoModalOpen, setIsPoModalOpen] = useState(false);

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "purchaseOrders"), snapshot => {
            const poData: PurchaseOrder[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PurchaseOrder));
            setPurchaseOrders(poData.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime()));
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);
    
    const handleSavePurchaseOrder = async (po: Omit<PurchaseOrder, 'id'>) => {
        try {
            await addDoc(collection(db, "purchaseOrders"), po);
            toast.success("Purchase Order created successfully!");
            setIsPoModalOpen(false);
        } catch (error) {
            console.error("Error creating PO:", error);
            toast.error("Failed to create Purchase Order.");
        }
    };

    const handleMarkAsReceived = async (po: PurchaseOrder) => {
        if (po.status === 'Received') {
            toast.error("This order has already been received.");
            return;
        }

        try {
            await runTransaction(db, async (transaction) => {
                const poRef = doc(db, "purchaseOrders", po.id!);
                
                for (const item of po.items) {
                    const productRef = doc(db, "products", item.productId);
                    const productDoc = await transaction.get(productRef);
                    if (productDoc.exists()) {
                        const newQuantity = productDoc.data().quantity + item.quantity;
                        transaction.update(productRef, { quantity: newQuantity });
                    }
                }

                transaction.update(poRef, { status: 'Received', receivedDate: new Date().toISOString() });
            });
            toast.success("Purchase order marked as received and stock updated!");
        } catch (error) {
            console.error("Error receiving purchase order:", error);
            toast.error("Failed to update stock.");
        }
    };
    
    const handleMarkAsPaid = async (po: PurchaseOrder) => {
        if (po.paymentStatus === 'Paid') {
            toast.error("This PO is already marked as paid.");
            return;
        }
        try {
            const poRef = doc(db, "purchaseOrders", po.id!);
            await updateDoc(poRef, { paymentStatus: 'Paid' });
            toast.success("PO marked as Paid!");
        } catch (error) {
            console.error("Error marking PO as paid:", error);
            toast.error("Failed to update payment status.");
        }
    };
    
    const generateInvoiceHTML = (po: PurchaseOrder) => {
        const supplier = suppliers.find(s => s.id === po.supplierId);
        let itemsHtml = '';
        po.items.forEach(item => {
            itemsHtml += `<tr><td style="border: 1px solid #ddd; padding: 8px;">${item.name} (${item.sku})</td><td style="border: 1px solid #ddd; padding: 8px;">${item.quantity}</td><td style="border: 1px solid #ddd; padding: 8px;">$${item.cost.toFixed(2)}</td><td style="border: 1px solid #ddd; padding: 8px;">$${(item.quantity * item.cost).toFixed(2)}</td></tr>`;
        });

        const paidStamp = po.paymentStatus === 'Paid' 
            ? `<div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-30deg); font-size: 100px; color: rgba(0, 128, 0, 0.2); font-weight: bold; border: 10px solid rgba(0, 128, 0, 0.2); padding: 20px; border-radius: 10px; z-index: -1;">PAID</div>`
            : '';

        return `
            <html><head><title>Purchase Order ${po.poNumber}</title><style>body{font-family: sans-serif; margin: 2rem;} table{width: 100%; border-collapse: collapse;} h1,h2,p{margin:0;}</style></head>
            <body style="position: relative;">
                ${paidStamp}
                <h1>Purchase Order</h1><p><strong>PO Number:</strong> ${po.poNumber}</p><p><strong>Date:</strong> ${new Date(po.orderDate).toLocaleDateString()}</p><hr style="margin: 1rem 0;"/>
                <h2>Supplier</h2>
                <p><strong>${supplier?.name}</strong></p><p>${supplier?.address}</p><p>${supplier?.email} | ${supplier?.phone}</p><hr style="margin: 1rem 0;"/>
                <h2>Items</h2>
                <table style="margin-top: 1rem;"><thead><tr><th style="border: 1px solid #ddd; padding: 8px; text-align:left;">Product</th><th style="border: 1px solid #ddd; padding: 8px; text-align:left;">Quantity</th><th style="border: 1px solid #ddd; padding: 8px; text-align:left;">Unit Cost</th><th style="border: 1px solid #ddd; padding: 8px; text-align:left;">Total</th></tr></thead><tbody>${itemsHtml}</tbody></table>
                <h2 style="text-align: right; margin-top: 1rem;">Total Cost: $${po.totalCost.toFixed(2)}</h2>
            </body></html>`;
    };

    const handleDownloadInvoice = (po: PurchaseOrder) => {
        const htmlContent = generateInvoiceHTML(po);
        const printWindow = window.open('', '_blank');
        printWindow?.document.write(htmlContent);
        printWindow?.document.close();
        printWindow?.print();
    };
    
    const handleEmailInvoice = (po: PurchaseOrder) => {
        const supplier = suppliers.find(s => s.id === po.supplierId);
        if (!supplier) {
            toast.error("Supplier details not found.");
            return;
        }
        const subject = `Purchase Order from StockSync: #${po.poNumber}`;
        const body = `Hello ${supplier.name},\n\nPlease find our purchase order #${po.poNumber} attached.\n\nSummary:\n${po.items.map(item => `- ${item.name} (Qty: ${item.quantity})`).join('\n')}\n\nTotal Cost: $${po.totalCost.toFixed(2)}\n\nThank you,\nStockSync User`.replace(/\n/g, '%0D%0A').replace(/ /g, '%20');
        window.location.href = `mailto:${supplier.email}?subject=${subject}&body=${body}`;
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Purchase Orders</h1>
                <button onClick={() => setIsPoModalOpen(true)} className="flex items-center gap-2 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg">
                    <PlusCircle size={20} /> Create PO
                </button>
            </div>
            {loading ? <p>Loading POs...</p> : (
                <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg">
                    {purchaseOrders.map(po => (
                        <div key={po.id} className="p-4 border-b last:border-b-0 dark:border-gray-700">
                            <div className="flex justify-between items-center">
                                <div className="text-gray-800 dark:text-gray-200">
                                    <p className="font-bold text-lg">PO #{po.poNumber}</p>
                                    <p>To: {po.supplierName}</p>
                                    <p>Status: <span className={`font-bold ${po.status === 'Received' ? 'text-green-600' : 'text-yellow-600'}`}>{po.status}</span></p>
                                    <p>Payment: <span className={`font-bold ${po.paymentStatus === 'Paid' ? 'text-green-600' : 'text-red-600'}`}>{po.paymentStatus || 'Unpaid'}</span></p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={() => handleDownloadInvoice(po)} className="text-gray-600 dark:text-gray-400 hover:text-blue-600" title="Download Invoice"><Download size={20}/></button>
                                    <button onClick={() => handleEmailInvoice(po)} className="text-gray-600 dark:text-gray-400 hover:text-blue-600" title="Email Supplier"><Mail size={20}/></button>
                                    <button onClick={() => handleMarkAsPaid(po)} disabled={po.paymentStatus === 'Paid'} className="bg-blue-500 text-white px-3 py-1 text-sm rounded disabled:bg-gray-400">Mark as Paid</button>
                                    <button onClick={() => handleMarkAsReceived(po)} disabled={po.status === 'Received'} className="bg-green-500 text-white px-3 py-1 text-sm rounded disabled:bg-gray-400">Mark as Received</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {isPoModalOpen && <PurchaseOrderModal products={products} suppliers={suppliers} onSave={handleSavePurchaseOrder} onClose={() => setIsPoModalOpen(false)} />}
        </div>
    );
};

export default PurchaseOrdersPage;