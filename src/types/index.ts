// Core entity types for the POS system

export interface Product {
  id: string;
  name: string;
  nameAr?: string; // Arabic name
  price: number; // Price in IQD
  category: string;
  stock: number;
  lowStockThreshold: number;
  barcode?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Employee {
  id: string;
  name: string;
  pin: string; // 4-6 digit PIN
  role: 'admin' | 'cashier';
  createdAt: Date;
}

export interface Shift {
  id: string;
  employeeId: string;
  employeeName: string;
  startTime: Date;
  endTime?: Date;
  startingCash: number;
  endingCash?: number;
  expectedCash?: number;
  difference?: number;
  notes?: string;
}

export interface CartItem {
  productId: string;
  productName: string;
  productNameAr?: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  items: CartItem[];
  total: number;
  paymentMethod: 'cash';
  amountPaid: number;
  change: number;
  employeeId: string;
  employeeName: string;
  shiftId: string;
  timestamp: Date;
  receiptNumber: string;
}

export interface DailySummary {
  date: string;
  totalSales: number;
  transactionCount: number;
  itemsSold: number;
  cashCollected: number;
  shifts: Array<{
    employeeName: string;
    sales: number;
    transactions: number;
  }>;
}

export interface AppSettings {
  id: string;
  cafeName: string;
  cafeNameAr?: string;
  address?: string;
  phone?: string;
  language: 'ku' | 'ar';
  currency: string;
  receiptFooter?: string;
  lowStockAlert: boolean;
}

export type Language = 'ku' | 'ar';
