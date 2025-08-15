import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';

const ImportModal = ({ onImport, onClose }: { onImport: (data: any[]) => void, onClose: () => void }) => {
    const [file, setFile] = useState<File | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const [scriptLoaded, setScriptLoaded] = useState(false);

    useEffect(() => {
        const scriptId = 'papaparse-script';
        if (document.getElementById(scriptId)) {
            setScriptLoaded(true);
            return;
        }
        const script = document.createElement('script');
        script.id = scriptId;
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/PapaParse/5.3.2/papaparse.min.js';
        script.async = true;
        script.onload = () => setScriptLoaded(true);
        document.body.appendChild(script);
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            setFile(e.target.files[0]);
        }
    };

    const handleImport = () => {
        if (!file) { toast.error("Please select a file."); return; }
        if (!scriptLoaded || typeof (window as any).Papa === 'undefined') { toast.error("Parser not ready, please try again."); return; }
        
        setIsImporting(true);
        (window as any).Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: (results: any) => {
                onImport(results.data);
                setIsImporting(false);
                onClose();
            },
            error: (err: any) => {
                toast.error("Failed to parse CSV.");
                console.error(err);
                setIsImporting(false);
            }
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-6 dark:text-white">Import from CSV</h2>
                <p className="text-sm mb-4 dark:text-gray-300">Upload a CSV with headers: sku, name, quantity, price, cost.</p>
                <input type="file" accept=".csv" onChange={handleFileChange} className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600" />
                <div className="flex justify-end gap-4 pt-6">
                    <button onClick={onClose} className="bg-gray-200 dark:bg-gray-600 px-4 py-2 rounded">Cancel</button>
                    <button onClick={handleImport} disabled={isImporting} className="bg-blue-600 text-white px-4 py-2 rounded disabled:bg-blue-400">{isImporting ? 'Importing...' : 'Import'}</button>
                </div>
            </div>
        </div>
    );
};

export default ImportModal;