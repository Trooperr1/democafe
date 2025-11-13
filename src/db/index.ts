import Dexie, { type Table } from 'dexie';
import type {
  Product,
  Employee,
  Shift,
  Transaction,
  AppSettings,
} from '../types';

// Define the database class
export class CafePOSDatabase extends Dexie {
  products!: Table<Product, string>;
  employees!: Table<Employee, string>;
  shifts!: Table<Shift, string>;
  transactions!: Table<Transaction, string>;
  settings!: Table<AppSettings, string>;

  constructor() {
    super('CafePOSDatabase');

    this.version(1).stores({
      products: 'id, name, category, stock, barcode',
      employees: 'id, name, role',
      shifts: 'id, employeeId, startTime, endTime',
      transactions: 'id, employeeId, shiftId, timestamp, receiptNumber',
      settings: 'id',
    });
  }
}

// Create database instance
export const db = new CafePOSDatabase();

// Initialize default data
export async function initializeDefaultData() {
  try {
    // Check if settings exist
    const settingsCount = await db.settings.count();
    if (settingsCount === 0) {
      // Add default settings
      await db.settings.add({
        id: 'default',
        cafeName: 'چایخانە',
        cafeNameAr: 'مقهى',
        language: 'ku',
        currency: 'IQD',
        lowStockAlert: true,
      });
    }

    // Check if default admin exists
    const employeesCount = await db.employees.count();
    if (employeesCount === 0) {
      // Add default admin
      await db.employees.add({
        id: 'admin-001',
        name: 'بەڕێوەبەر',
        pin: '1234',
        role: 'admin',
        createdAt: new Date(),
      });
    }

    // Check if sample products exist
    const productsCount = await db.products.count();
    if (productsCount === 0) {
      // Add sample products
      const sampleProducts: Product[] = [
        {
          id: 'prod-001',
          name: 'چای',
          nameAr: 'شاي',
          price: 500,
          category: 'خواردنەوە',
          stock: 100,
          lowStockThreshold: 20,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'prod-002',
          name: 'قاوە',
          nameAr: 'قهوة',
          price: 1000,
          category: 'خواردنەوە',
          stock: 80,
          lowStockThreshold: 15,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'prod-003',
          name: 'کاپوچینۆ',
          nameAr: 'كابتشينو',
          price: 1500,
          category: 'خواردنەوە',
          stock: 60,
          lowStockThreshold: 10,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'prod-004',
          name: 'ئەسپرێسۆ',
          nameAr: 'اسبريسو',
          price: 1200,
          category: 'خواردنەوە',
          stock: 70,
          lowStockThreshold: 15,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'prod-005',
          name: 'شیرمێشی',
          nameAr: 'عصير برتقال',
          price: 1000,
          category: 'خواردنەوە',
          stock: 50,
          lowStockThreshold: 10,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'prod-006',
          name: 'کێک',
          nameAr: 'كعكة',
          price: 2000,
          category: 'خواردن',
          stock: 30,
          lowStockThreshold: 5,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'prod-007',
          name: 'ساندویچ',
          nameAr: 'ساندويتش',
          price: 2500,
          category: 'خواردن',
          stock: 25,
          lowStockThreshold: 5,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      await db.products.bulkAdd(sampleProducts);
    }

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Helper functions for database operations
export const dbOperations = {
  // Products
  async getAllProducts() {
    return await db.products.toArray();
  },

  async getProduct(id: string) {
    return await db.products.get(id);
  },

  async addProduct(product: Product) {
    return await db.products.add(product);
  },

  async updateProduct(id: string, updates: Partial<Product>) {
    return await db.products.update(id, { ...updates, updatedAt: new Date() });
  },

  async deleteProduct(id: string) {
    return await db.products.delete(id);
  },

  async getLowStockProducts() {
    return await db.products
      .filter((product) => product.stock <= product.lowStockThreshold)
      .toArray();
  },

  // Employees
  async getAllEmployees() {
    return await db.employees.toArray();
  },

  async getEmployeeByPin(pin: string) {
    return await db.employees.filter((emp) => emp.pin === pin).first();
  },

  async addEmployee(employee: Employee) {
    return await db.employees.add(employee);
  },

  async updateEmployee(id: string, updates: Partial<Employee>) {
    return await db.employees.update(id, updates);
  },

  async deleteEmployee(id: string) {
    return await db.employees.delete(id);
  },

  // Shifts
  async startShift(shift: Shift) {
    return await db.shifts.add(shift);
  },

  async endShift(
    id: string,
    endingCash: number,
    expectedCash: number,
    notes?: string
  ) {
    return await db.shifts.update(id, {
      endTime: new Date(),
      endingCash,
      expectedCash,
      difference: endingCash - expectedCash,
      notes,
    });
  },

  async getCurrentShift(employeeId: string) {
    return await db.shifts
      .filter((shift) => shift.employeeId === employeeId && !shift.endTime)
      .first();
  },

  async getShiftsByDate(date: Date) {
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    return await db.shifts
      .filter(
        (shift) => shift.startTime >= startOfDay && shift.startTime <= endOfDay
      )
      .toArray();
  },

  // Transactions
  async addTransaction(transaction: Transaction) {
    // Update product stock
    for (const item of transaction.items) {
      const product = await db.products.get(item.productId);
      if (product) {
        await db.products.update(item.productId, {
          stock: product.stock - item.quantity,
        });
      }
    }

    return await db.transactions.add(transaction);
  },

  async getTransactionsByDate(date: Date) {
    const startOfDay = new Date(date.setHours(0, 0, 0, 0));
    const endOfDay = new Date(date.setHours(23, 59, 59, 999));

    return await db.transactions
      .filter(
        (transaction) =>
          transaction.timestamp >= startOfDay &&
          transaction.timestamp <= endOfDay
      )
      .toArray();
  },

  async getTransactionsByShift(shiftId: string) {
    return await db.transactions
      .filter((transaction) => transaction.shiftId === shiftId)
      .toArray();
  },

  async getTransactionsByDateRange(startDate: Date, endDate: Date) {
    return await db.transactions
      .filter(
        (transaction) =>
          transaction.timestamp >= startDate && transaction.timestamp <= endDate
      )
      .toArray();
  },

  // Settings
  async getSettings() {
    return await db.settings.get('default');
  },

  async updateSettings(updates: Partial<AppSettings>) {
    return await db.settings.update('default', updates);
  },

  // Generate receipt number
  async generateReceiptNumber() {
    const today = new Date();
    const dateStr = today.toISOString().split('T')[0].replace(/-/g, '');
    const todayTransactions = await dbOperations.getTransactionsByDate(today);
    const sequenceNumber = (todayTransactions.length + 1)
      .toString()
      .padStart(4, '0');
    return `${dateStr}-${sequenceNumber}`;
  },
};
