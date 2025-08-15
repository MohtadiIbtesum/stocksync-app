import React, { useState, useEffect } from 'react';
import { onSnapshot, collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Supplier } from '@/types';
import { PlusCircle } from 'lucide-react';
import SupplierModal from './SupplierModal';

const SuppliersPage = () => {
    const [suppliers, setSuppliers] = useState<Supplier[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

    useEffect(() => {
        const unsubscribe = onSnapshot(collection(db, "suppliers"), snapshot => {
            const suppliersData: Supplier[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Supplier));
            setSuppliers(suppliersData);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const handleSaveSupplier = async (supplier: Supplier) => {
        try {
            if (supplier.id) {
                const { id, ...supplierData } = supplier;
                await updateDoc(doc(db, "suppliers", id), supplierData);
            } else {
                await addDoc(collection(db, "suppliers"), supplier);
            }
            setIsModalOpen(false);
        } catch (error) {
            console.error("Error saving supplier:", error);
        }
    };

    const handleDeleteSupplier = async (id: string) => {
        if (window.confirm("Are you sure you want to delete this supplier?")) {
            await deleteDoc(doc(db, "suppliers", id));
        }
    };

    const handleEdit = (supplier: Supplier) => {
        setSelectedSupplier(supplier);
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setSelectedSupplier(null);
        setIsModalOpen(true);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold dark:text-white">Suppliers</h1>
                <button onClick={handleAdd} className="flex items-center gap-2 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg">
                    <PlusCircle size={20} /> Add Supplier
                </button>
            </div>
            {loading ? <p className="dark:text-gray-300">Loading suppliers...</p> : (
                <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg">
                    {suppliers.map(s => (
                        <div key={s.id} className="border-b last:border-b-0 dark:border-gray-700 p-4 flex justify-between items-center">
                            <div className="dark:text-gray-200">
                                <h3 className="font-bold text-lg">{s.name}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400">{s.contactPerson} - {s.phone}</p>
                            </div>
                            <div className="flex gap-4">
                                <button onClick={() => handleEdit(s)} className="text-blue-600 dark:text-blue-400 font-semibold">Edit</button>
                                <button onClick={() => handleDeleteSupplier(s.id!)} className="text-red-600 dark:text-red-400 font-semibold">Delete</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            {isModalOpen && <SupplierModal supplier={selectedSupplier} onSave={handleSaveSupplier} onClose={() => setIsModalOpen(false)} />}
        </div>
    );
};

export default SuppliersPage;