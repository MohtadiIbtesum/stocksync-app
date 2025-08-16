"use client";
import React, { useState, useEffect } from "react";
import { Toaster, toast } from "react-hot-toast";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth, db, getDocs, collection, setDoc, doc, writeBatch, onSnapshot, addDoc, updateDoc, deleteDoc, getDoc } from "@/lib/firebase";
import { FeatureSettings, Product, Supplier, Sale, PurchaseOrder } from "@/types";

// Import all your components
import Header from "@/components/Header";
import LoginPage from "@/components/LoginPage";
import DashboardPage from "@/components/DashboardPage";
import InventoryPage from "@/components/InventoryPage";
import SalesPage from "@/components/SalesPage";
import CustomersPage from "@/components/CustomersPage";
import SuppliersPage from "@/components/SuppliersPage";
import PurchaseOrdersPage from "@/components/PurchaseOrdersPage";
import IntegrationsPage from "@/components/IntegrationsPage";
import ApiSettingsPage from "@/components/ApiSettingsPage";
import SettingsPage from "@/components/SettingsPage";
import ProductModal from "@/components/ProductModal";
import ImportModal from "@/components/ImportModal";

const defaultSettings: FeatureSettings = {
    supplierManagement: false, purchaseOrders: false, userRoles: false, barcodeScanning: false,
    kittingBundling: false, receiptPrinting: false, salesDashboard: false, profitMarginCalculation: false,
    lowStockAlerts: false, exportableReports: false, customerPurchaseHistory: false,
    automatedEmailReceipts: false, dashboardCustomization: false, dataBackupRestore: false,
    ecommerceIntegration: false, apiKeyManagement: false,
};

export default function App() {
  const [page, setPage] = useState<'dashboard' | 'inventory' | 'sales' | 'suppliers' | 'purchaseOrders' | 'customers' | 'integrations' | 'apiSettings' | 'settings'>('inventory');
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [featureSettings, setFeatureSettings] = useState<FeatureSettings>(defaultSettings);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Theme management
  useEffect(() => {
    const savedTheme = localStorage.getItem('stocksync-theme') as 'light' | 'dark' | null;
    if (savedTheme) setTheme(savedTheme);
  }, []);

  useEffect(() => {
      if (theme === 'dark') {
          document.documentElement.classList.add('dark');
      } else {
          document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('stocksync-theme', theme);
  }, [theme]);

  // Data Fetching (only if logged in)
  useEffect(() => {
    if (!user) {
        setLoading(true);
        return;
    };

    const unsubProducts = onSnapshot(collection(db, "products"), (snapshot) => {
        setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
        setLoading(false);
    });
    
    const unsubSuppliers = onSnapshot(collection(db, "suppliers"), (snapshot) => {
        setSuppliers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Supplier)));
    });
    
    const unsubSales = onSnapshot(collection(db, "sales"), (snapshot) => {
        setSales(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Sale)));
    });

    const fetchSettings = async () => {
        const settingsRef = doc(db, "settings", "features");
        const docSnap = await getDoc(settingsRef);
        if (docSnap.exists()) {
            setFeatureSettings({ ...defaultSettings, ...docSnap.data() });
        } else {
            await setDoc(settingsRef, defaultSettings);
            setFeatureSettings(defaultSettings);
        }
        setLoadingSettings(false);
    };
    fetchSettings();

    return () => {
        unsubProducts();
        unsubSuppliers();
        unsubSales();
    };
  }, [user]);

  const handleSaveSettings = async (newSettings: FeatureSettings) => {
    try {
        const settingsRef = doc(db, "settings", "features");
        await setDoc(settingsRef, newSettings, { merge: true });
        setFeatureSettings(newSettings);
        toast.success("Settings saved successfully!");
    } catch (error) {
        console.error("Error saving settings:", error);
        toast.error("Failed to save settings.");
    }
  };
  
  const handleSaveProduct = async (product: Product) => {
      try {
        if (product.id) {
            const { id, ...productData } = product;
            await updateDoc(doc(db, "products", id), productData);
            toast.success("Product updated!");
        } else {
            await addDoc(collection(db, "products"), product);
            toast.success("Product added!");
        }
        setIsProductModalOpen(false);
      } catch (error) {
          console.error("Error saving product:", error);
          toast.error("Failed to save product.");
      }
  };
  
  const handleDeleteProduct = async (id: string) => {
      if (window.confirm("Are you sure you want to delete this product? This action cannot be undone.")) {
          try {
              await deleteDoc(doc(db, "products", id));
              toast.success("Product deleted successfully!");
              // The onSnapshot listener will automatically update the UI.
          } catch (error) {
              console.error("Error deleting product:", error);
              toast.error("Failed to delete product. Please check your permissions.");
          }
      }
  };
  
    const handleImportData = async (data: Record<string, string>[]) => {
        const batch = writeBatch(db);
        let newCount = 0;
        let updateCount = 0;

        data.forEach(row => {
            if (!row.sku) return;
            const existing = products.find(p => p.sku.toLowerCase() === row.sku.toLowerCase());
            const productData = {
                name: row.name || 'No Name',
                sku: row.sku,
                quantity: Number(row.quantity) || 0,
                price: Number(row.price) || 0,
                cost: Number(row.cost) || 0,
            };

            if (existing) {
                const productRef = doc(db, "products", existing.id!);
                batch.update(productRef, productData);
                updateCount++;
            } else {
                const productRef = doc(collection(db, "products"));
                batch.set(productRef, productData);
                newCount++;
            }
        });

        try {
            await batch.commit();
            toast.success(`Import complete! Added: ${newCount}, Updated: ${updateCount}`);
        } catch (error) {
            console.error("Error importing data:", error);
            toast.error("An error occurred during import.");
        }
    };

  const handleBackup = async () => {
      const backupData = {
          products,
          sales,
          suppliers,
          purchaseOrders: (await getDocs(collection(db, "purchaseOrders"))).docs.map(d => d.data()),
      };
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `stocksync-backup-${new Date().toISOString()}.json`;
      link.click();
      toast.success("Backup downloaded!");
  };

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      if (!window.confirm("Are you sure? This will completely replace all current data with the backup data. This action cannot be undone.")) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
          try {
              toast.loading("Restoring data... Please wait.");
              const data = JSON.parse(e.target?.result as string);
              const batch = writeBatch(db);

              const collectionsToDelete = ['products', 'sales', 'suppliers', 'purchaseOrders'];
              for (const coll of collectionsToDelete) {
                  const snapshot = await getDocs(collection(db, coll));
                  snapshot.docs.forEach(doc => batch.delete(doc.ref));
              }

              data.products?.forEach((item: Product) => batch.set(doc(collection(db, "products")), item));
              data.sales?.forEach((item: Sale) => batch.set(doc(collection(db, "sales")), item));
              data.suppliers?.forEach((item: Supplier) => batch.set(doc(collection(db, "suppliers")), item));
              data.purchaseOrders?.forEach((item: PurchaseOrder) => batch.set(doc(collection(db, "purchaseOrders")), item));
              
              await batch.commit();
              toast.dismiss();
              toast.success("Data restored successfully!");
          } catch (err) {
              toast.dismiss();
              toast.error("Invalid backup file or restore failed.");
              console.error(err);
          }
      };
      reader.readAsText(file);
  };

  const lowStockCount = products.filter(p => p.quantity <= 10).length;
  const handleBellClick = () => {
      setPage('inventory');
      setFilterLowStock(true);
  };

  if (authLoading) return <div className="text-center p-10 dark:text-white">Authenticating...</div>;
  if (!user) return <LoginPage />;

  const renderPage = () => {
    if (loading || loadingSettings) return <div className="text-center p-10 dark:text-white">Loading application data...</div>;
    
    switch(page) {
        case 'dashboard':
            return featureSettings.salesDashboard ? <DashboardPage products={products} sales={sales} settings={featureSettings} /> : <div>Feature not enabled.</div>;
        case 'inventory':
            return <InventoryPage products={products} onAddProduct={() => { setSelectedProduct(null); setIsProductModalOpen(true); }} onEditProduct={(p: Product) => { setSelectedProduct(p); setIsProductModalOpen(true); }} onDeleteProduct={handleDeleteProduct} onImport={() => setIsImportModalOpen(true)} settings={featureSettings} filterLowStock={filterLowStock} setFilterLowStock={setFilterLowStock} />;
        case 'sales':
            return <SalesPage products={products} settings={featureSettings} />;
        case 'customers':
            return featureSettings.customerPurchaseHistory ? <CustomersPage sales={sales} /> : <div>Feature not enabled.</div>;
        case 'suppliers':
            return featureSettings.supplierManagement ? <SuppliersPage /> : <div>Feature not enabled.</div>;
        case 'purchaseOrders':
            return featureSettings.purchaseOrders ? <PurchaseOrdersPage products={products} suppliers={suppliers} /> : <div>Feature not enabled.</div>;
        case 'integrations':
            return <IntegrationsPage />;
        case 'apiSettings':
            return <ApiSettingsPage />;
        case 'settings':
            return <SettingsPage settings={featureSettings} onSave={handleSaveSettings} onBackup={handleBackup} onRestore={handleRestore} />;
        default:
            return <InventoryPage products={products} onAddProduct={() => {}} onEditProduct={() => {}} onDeleteProduct={() => {}} onImport={() => {}} settings={featureSettings} filterLowStock={filterLowStock} setFilterLowStock={setFilterLowStock} />;
    }
  };

  return (
    <div className={theme}>
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100">
        <Toaster position="top-center" />
        <Header setPage={setPage} currentPage={page} settings={featureSettings} lowStockCount={lowStockCount} theme={theme} setTheme={setTheme} onBellClick={handleBellClick} />
        <main className="container mx-auto p-4 md:p-8">
            {renderPage()}
        </main>
      
        {isProductModalOpen && <ProductModal product={selectedProduct} onSave={handleSaveProduct} onClose={() => setIsProductModalOpen(false)} settings={featureSettings} />}
        {isImportModalOpen && <ImportModal onImport={handleImportData} onClose={() => setIsImportModalOpen(false)} />}
        </div>
    </div>
  );
}
