import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { dbOperations } from '../db';
import type { Transaction } from '../types';
import { formatCurrency, formatDateTime } from '../utils/format';
import { exportToPDF, exportToExcel } from '../utils/export';

const ReportsPage: React.FC = () => {
  const { t } = useTranslation();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTransactions();
  }, [selectedDate]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const date = new Date(selectedDate);
      const dayTransactions = await dbOperations.getTransactionsByDate(date);
      setTransactions(dayTransactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateSummary = () => {
    const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
    const totalItems = transactions.reduce(
      (sum, t) =>
        sum + t.items.reduce((itemSum, item) => itemSum + item.quantity, 0),
      0
    );
    const cashCollected = transactions.reduce(
      (sum, t) => sum + t.amountPaid,
      0
    );

    // Group by employee
    const employeeSales = new Map<string, { name: string; sales: number; count: number }>();
    transactions.forEach((t) => {
      const existing = employeeSales.get(t.employeeId) || {
        name: t.employeeName,
        sales: 0,
        count: 0,
      };
      employeeSales.set(t.employeeId, {
        name: t.employeeName,
        sales: existing.sales + t.total,
        count: existing.count + 1,
      });
    });

    return {
      totalSales,
      totalItems,
      cashCollected,
      transactionCount: transactions.length,
      employeeSales: Array.from(employeeSales.values()),
    };
  };

  const handleExportPDF = async () => {
    const settings = await dbOperations.getSettings();
    const date = new Date(selectedDate);
    exportToPDF(
      transactions,
      date,
      date,
      settings?.cafeName || 'Cafe POS'
    );
  };

  const handleExportExcel = () => {
    const date = new Date(selectedDate);
    exportToExcel(transactions, date, date);
  };

  const summary = calculateSummary();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <h1 className="text-3xl font-bold">{t('reports.salesReport')}</h1>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="input-field"
            />
            <button onClick={handleExportPDF} className="btn-primary">
              {t('reports.exportPdf')}
            </button>
            <button onClick={handleExportExcel} className="btn-primary">
              {t('reports.exportExcel')}
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card bg-blue-50 border-l-4 border-blue-500">
          <h3 className="text-gray-600 text-sm font-semibold mb-1">
            {t('reports.totalSales')}
          </h3>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(summary.totalSales)}
          </p>
        </div>

        <div className="card bg-green-50 border-l-4 border-green-500">
          <h3 className="text-gray-600 text-sm font-semibold mb-1">
            {t('reports.transactions')}
          </h3>
          <p className="text-2xl font-bold text-green-600">
            {summary.transactionCount}
          </p>
        </div>

        <div className="card bg-purple-50 border-l-4 border-purple-500">
          <h3 className="text-gray-600 text-sm font-semibold mb-1">
            {t('reports.itemsSold')}
          </h3>
          <p className="text-2xl font-bold text-purple-600">
            {summary.totalItems}
          </p>
        </div>

        <div className="card bg-yellow-50 border-l-4 border-yellow-500">
          <h3 className="text-gray-600 text-sm font-semibold mb-1">
            {t('reports.cashier')} {t('reports.totalSales')}
          </h3>
          <p className="text-2xl font-bold text-yellow-600">
            {formatCurrency(summary.cashCollected)}
          </p>
        </div>
      </div>

      {/* Employee Sales */}
      {summary.employeeSales.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-bold mb-4">{t('reports.cashier')} Performance</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {summary.employeeSales.map((emp) => (
              <div key={emp.name} className="bg-gray-50 rounded-lg p-4">
                <h3 className="font-semibold mb-2">{emp.name}</h3>
                <p className="text-sm text-gray-600">
                  {t('reports.transactions')}: {emp.count}
                </p>
                <p className="text-lg font-bold text-blue-600">
                  {formatCurrency(emp.sales)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="card">
        <h2 className="text-xl font-bold mb-4">{t('reports.transactions')}</h2>

        {loading ? (
          <p className="text-center py-8 text-gray-500">{t('common.loading')}</p>
        ) : transactions.length === 0 ? (
          <p className="text-center py-8 text-gray-500">{t('reports.noData')}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="px-4 py-3 text-left">{t('pos.receiptNumber')}</th>
                  <th className="px-4 py-3 text-left">{t('common.date')}</th>
                  <th className="px-4 py-3 text-left">{t('reports.cashier')}</th>
                  <th className="px-4 py-3 text-right">{t('reports.itemsSold')}</th>
                  <th className="px-4 py-3 text-right">{t('common.total')}</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((transaction) => (
                  <tr key={transaction.id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-mono text-sm">
                      {transaction.receiptNumber}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {formatDateTime(transaction.timestamp)}
                    </td>
                    <td className="px-4 py-3">{transaction.employeeName}</td>
                    <td className="px-4 py-3 text-right">
                      {transaction.items.reduce(
                        (sum, item) => sum + item.quantity,
                        0
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">
                      {formatCurrency(transaction.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportsPage;
