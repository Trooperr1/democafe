import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { Transaction } from '../types';
import { formatCurrency, formatDateTime } from './format';

export const exportToPDF = (
  transactions: Transaction[],
  startDate: Date,
  endDate: Date,
  cafeName: string
) => {
  const doc = new jsPDF();

  // Add title
  doc.setFontSize(18);
  doc.text(cafeName, 14, 22);

  doc.setFontSize(12);
  doc.text('Sales Report', 14, 32);
  doc.setFontSize(10);
  doc.text(
    `Period: ${formatDateTime(startDate)} - ${formatDateTime(endDate)}`,
    14,
    40
  );

  // Calculate totals
  const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalItems = transactions.reduce(
    (sum, t) => sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  // Add summary
  doc.text(`Total Transactions: ${transactions.length}`, 14, 50);
  doc.text(`Total Items Sold: ${totalItems}`, 14, 56);
  doc.text(`Total Sales: ${formatCurrency(totalSales)}`, 14, 62);

  // Add transactions table
  const tableData = transactions.map((t) => [
    t.receiptNumber,
    formatDateTime(t.timestamp),
    t.employeeName,
    t.items.length.toString(),
    formatCurrency(t.total),
  ]);

  autoTable(doc, {
    startY: 70,
    head: [['Receipt', 'Date/Time', 'Cashier', 'Items', 'Total']],
    body: tableData,
    theme: 'striped',
    headStyles: { fillColor: [66, 139, 202] },
  });

  // Save PDF
  doc.save(`sales-report-${Date.now()}.pdf`);
};

export const exportToExcel = (
  transactions: Transaction[],
  startDate: Date,
  endDate: Date
) => {
  // Create workbook
  const wb = XLSX.utils.book_new();

  // Prepare summary data
  const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalItems = transactions.reduce(
    (sum, t) => sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
    0
  );

  const summaryData: (string | number)[][] = [
    ['Sales Report'],
    [''],
    ['Period', `${formatDateTime(startDate)} - ${formatDateTime(endDate)}`],
    ['Total Transactions', transactions.length],
    ['Total Items Sold', totalItems],
    ['Total Sales (IQD)', totalSales],
    [''],
  ];

  // Prepare transactions data
  const transactionsData: (string | number)[][] = [
    ['Receipt Number', 'Date/Time', 'Cashier', 'Items', 'Total (IQD)'],
  ];

  transactions.forEach((t) => {
    transactionsData.push([
      t.receiptNumber,
      formatDateTime(t.timestamp),
      t.employeeName,
      t.items.length,
      t.total,
    ]);
  });

  // Prepare items detail
  const itemsData: (string | number)[][] = [
    ['Receipt Number', 'Product', 'Quantity', 'Price (IQD)', 'Subtotal (IQD)'],
  ];

  transactions.forEach((t) => {
    t.items.forEach((item) => {
      itemsData.push([
        t.receiptNumber,
        item.productName,
        item.quantity,
        item.price,
        item.subtotal,
      ]);
    });
  });

  // Create worksheets
  const summaryWs = XLSX.utils.aoa_to_sheet([
    ...summaryData,
    ...transactionsData,
  ]);
  const itemsWs = XLSX.utils.aoa_to_sheet(itemsData);

  // Add worksheets to workbook
  XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');
  XLSX.utils.book_append_sheet(wb, itemsWs, 'Items Detail');

  // Save file
  XLSX.writeFile(wb, `sales-report-${Date.now()}.xlsx`);
};

// Export products to Excel
export const exportProductsToExcel = (products: any[]) => {
  const wb = XLSX.utils.book_new();

  const data: (string | number)[][] = [
    ['Product Name', 'Category', 'Price (IQD)', 'Stock', 'Low Stock Alert'],
  ];

  products.forEach((p) => {
    data.push([p.name, p.category, p.price, p.stock, p.lowStockThreshold]);
  });

  const ws = XLSX.utils.aoa_to_sheet(data);
  XLSX.utils.book_append_sheet(wb, ws, 'Products');

  XLSX.writeFile(wb, `products-${Date.now()}.xlsx`);
};
