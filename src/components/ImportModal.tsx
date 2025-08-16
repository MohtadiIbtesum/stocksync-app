import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { UploadCloud } from 'lucide-react';

interface ImportModalProps {
    onImport: (data: Record<string, string>[]) => void;
    onClose: () => void;
}

const ImportModal = ({ onImport, onClose }: ImportModalProps) => {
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
            complete: (results: { data: Record<string, string>[] }) => {
                onImport(results.data);
                setIsImporting(false);
                onClose();
            },
            error: (err: Error) => {
                toast.error("Failed to parse CSV.");
                console.error(err);
                setIsImporting(false);
            }
        });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-8 w-full max-w-lg">
                <h2 className="text-2xl font-bold mb-6 dark:text-white">Import Products from CSV</h2>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                    Upload a CSV file with headers: <strong>name, sku, quantity, price, cost</strong>.
                    If a SKU already exists, its details will be updated. Otherwise, a new product will be created.
                </p>
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                    <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                    <label htmlFor="file-upload" className="mt-2 block text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 cursor-pointer">
                        <span>{file ? file.name : 'Upload a file'}</span>
                        <input id="file-upload" name="file-upload" type="file" accept=".csv" className="sr-only" onChange={handleFileChange} />
                    </label>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">CSV up to 10MB</p>
                </div>
                <div className="mt-8 flex justify-end gap-4">
                    <button type="button" onClick={onClose} className="bg-gray-200 dark:bg-gray-600 px-4 py-2 rounded">Cancel</button>
                    <button onClick={handleImport} disabled={!file || isImporting} className="bg-blue-600 text-white px-4 py-2 rounded disabled:bg-blue-400">
                        {isImporting ? 'Importing...' : 'Import Data'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImportModal;