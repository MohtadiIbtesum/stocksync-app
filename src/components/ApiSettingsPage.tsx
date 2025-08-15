import React, { useState, useEffect } from "react";
import { toast } from "react-hot-toast";
import { collection, getDocs, addDoc, deleteDoc, doc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ApiKey } from "@/types";

const ApiSettingsPage = () => {
    const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
    const [loading, setLoading] = useState(true);
    const [newKey, setNewKey] = useState<string | null>(null);
    const [keyName, setKeyName] = useState('');

    useEffect(() => {
        const fetchKeys = async () => {
            const querySnapshot = await getDocs(collection(db, "apiKeys"));
            setApiKeys(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ApiKey)));
            setLoading(false);
        };
        fetchKeys();
    }, []);

    const generateApiKey = () => `ssk_${[...Array(32)].map(() => Math.random().toString(36)[2]).join('')}`;

    const handleGenerateKey = async () => {
        if (!keyName) {
            toast.error("Please provide a name for the API key.");
            return;
        }
        const newApiKey = generateApiKey();
        setNewKey(newApiKey);

        const keyData: Omit<ApiKey, 'id'> = {
            name: keyName, key: newApiKey, keyPrefix: newApiKey.substring(0, 7), createdAt: new Date().toISOString(),
        };

        const docRef = await addDoc(collection(db, "apiKeys"), keyData);
        setApiKeys(prev => [...prev, { id: docRef.id, ...keyData }]);
        setKeyName('');
    };

    const handleRevokeKey = async (id: string) => {
        if (window.confirm("Are you sure you want to revoke this key?")) {
            await deleteDoc(doc(db, "apiKeys", id));
            setApiKeys(prev => prev.filter(key => key.id !== id));
            toast.success("API Key revoked.");
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 dark:text-white">API Settings</h1>
            <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8 max-w-4xl mx-auto">
                <h2 className="text-xl font-bold mb-4 dark:text-white">Generate New API Key</h2>
                <div className="flex gap-2 mb-6">
                    <input 
                        type="text"
                        value={keyName}
                        onChange={e => setKeyName(e.target.value)}
                        placeholder="Key Name (e.g., Shopify Store)"
                        className="flex-grow p-2 border rounded dark:bg-gray-700 dark:border-gray-600"
                    />
                    <button onClick={handleGenerateKey} className="bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg">Generate Key</button>
                </div>
                <h2 className="text-xl font-bold mb-4 mt-8 border-t pt-6 dark:border-gray-600 dark:text-white">Active Keys</h2>
                {loading ? <p>Loading keys...</p> : (
                    <div className="space-y-2">
                        {apiKeys.map(key => (
                            <div key={key.id} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg flex justify-between items-center">
                                <div>
                                    <p className="font-bold dark:text-gray-200">{key.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 font-mono">{key.keyPrefix}...</p>
                                </div>
                                <button onClick={() => handleRevokeKey(key.id!)} className="bg-red-500 text-white text-sm font-bold py-1 px-3 rounded">Revoke</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            {newKey && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex justify-center items-center z-50">
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl max-w-lg">
                        <h2 className="text-2xl font-bold mb-4 dark:text-white">New API Key Generated</h2>
                        <p className="mb-4 text-red-600 dark:text-red-400">Please copy this key and store it securely. You will not be able to see it again.</p>
                        <input type="text" readOnly value={newKey} className="w-full p-2 border rounded font-mono dark:bg-gray-700 dark:border-gray-600"/>
                        <button onClick={() => setNewKey(null)} className="mt-6 w-full bg-blue-600 text-white font-semibold py-2 rounded-lg">I have copied my key</button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApiSettingsPage;