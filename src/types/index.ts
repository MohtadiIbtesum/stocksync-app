// FILE: types/index.ts
// PURPOSE: Defines all the data structures (interfaces) for the application.

export interface Product {
  id?: string; 
  name: string;
  sku: string;
  quantity: number;
  price: number;
  cost?: number;
  isBundle?: boolean;
  bundleItems?: { productId: string; quantity: number }[];
}

export interface Customer { 
  name: string; 
  address: string; 
  phone: string; 
  email?: string; 
}

export interface Sale {
    id?: string;
    product: { 
      id: string; 
      name: string; 
      sku: string; 
      cost?: number; 
    };
    quantitySold: number;
    totalPrice: number;
    saleDate: string;
    customer: Customer;
    receipt?: string;
}

export interface Supplier {
    id?: string;
    name: string;
    contactPerson: string;
    phone: string;
    email: string;
    address: string;
}

export interface PurchaseOrder {
    id?: string;
    poNumber: string;
    supplierId: string;
    supplierName: string;
    items: { 
      productId: string; 
      name: string; 
      sku: string; 
      quantity: number; 
      cost: number; 
    }[];
    totalCost: number;
    status: 'Pending' | 'Received';
    paymentStatus?: 'Unpaid' | 'Paid';
    orderDate: string;
    receivedDate?: string;
}

export interface ApiKey {
    id?: string;
    name: string;
    keyPrefix: string;
    createdAt: string;
    key: string; 
}

export interface FeatureSettings {
    supplierManagement: boolean;
    purchaseOrders: boolean;
    userRoles: boolean;
    barcodeScanning: boolean;
    kittingBundling: boolean;
    receiptPrinting: boolean;
    salesDashboard: boolean;
    profitMarginCalculation: boolean;
    lowStockAlerts: boolean;
    exportableReports: boolean;
    customerPurchaseHistory: boolean;
    automatedEmailReceipts: boolean;
    dashboardCustomization: boolean;
    dataBackupRestore: boolean;
    ecommerceIntegration: boolean;
    apiKeyManagement: boolean;
}
