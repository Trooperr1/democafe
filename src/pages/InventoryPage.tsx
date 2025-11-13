import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { dbOperations } from '../db';
import type { Product } from '../types';
import { formatCurrency } from '../utils/format';

const InventoryPage: React.FC = () => {
  const { t } = useTranslation();
  const [products, setProducts] = useState<Product[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adjustment, setAdjustment] = useState<string>('');
  const [adjustmentType, setAdjustmentType] = useState<'increase' | 'decrease'>('increase');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const allProducts = await dbOperations.getAllProducts();
    const lowStock = await dbOperations.getLowStockProducts();
    setProducts(allProducts);
    setLowStockProducts(lowStock);
  };

  const handleOpenUpdateModal = (product: Product) => {
    setSelectedProduct(product);
    setAdjustment('');
    setAdjustmentType('increase');
    setShowUpdateModal(true);
  };

  const handleUpdateStock = async () => {
    if (!selectedProduct || !adjustment) return;

    const adjustmentAmount = parseInt(adjustment);
    if (isNaN(adjustmentAmount) || adjustmentAmount <= 0) {
      alert('Invalid amount');
      return;
    }

    try {
      const newStock =
        adjustmentType === 'increase'
          ? selectedProduct.stock + adjustmentAmount
          : selectedProduct.stock - adjustmentAmount;

      if (newStock < 0) {
        alert('Stock cannot be negative');
        return;
      }

      await dbOperations.updateProduct(selectedProduct.id, {
        stock: newStock,
      });

      await loadData();
      setShowUpdateModal(false);
    } catch (error) {
      console.error('Error updating stock:', error);
      alert(t('messages.actionFailed'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="card">
        <h1 className="text-3xl font-bold mb-6">{t('inventory.title')}</h1>

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 mb-6">
            <div className="flex items-start">
              <span className="text-2xl mr-3">⚠️</span>
              <div>
                <h3 className="font-bold text-yellow-800 mb-2">
                  {t('inventory.lowStockAlert')}
                </h3>
                <p className="text-yellow-700 text-sm mb-2">
                  {lowStockProducts.length} {t('products.title').toLowerCase()} running low
                </p>
                <div className="flex flex-wrap gap-2">
                  {lowStockProducts.map((product) => (
                    <span
                      key={product.id}
                      className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm"
                    >
                      {product.name} ({product.stock})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Inventory Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">{t('products.productName')}</th>
                <th className="px-4 py-3 text-left">{t('products.category')}</th>
                <th className="px-4 py-3 text-right">{t('products.price')}</th>
                <th className="px-4 py-3 text-right">{t('inventory.currentStock')}</th>
                <th className="px-4 py-3 text-right">{t('products.lowStockThreshold')}</th>
                <th className="px-4 py-3 text-center">{t('common.edit')}</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr
                  key={product.id}
                  className={`border-b hover:bg-gray-50 ${
                    product.stock <= product.lowStockThreshold
                      ? 'bg-yellow-50'
                      : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-semibold">{product.name}</p>
                      {product.nameAr && (
                        <p className="text-sm text-gray-600">{product.nameAr}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">{product.category}</td>
                  <td className="px-4 py-3 text-right">
                    {formatCurrency(product.price)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={`px-3 py-1 rounded font-bold ${
                        product.stock <= 0
                          ? 'bg-red-100 text-red-800'
                          : product.stock <= product.lowStockThreshold
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-green-100 text-green-800'
                      }`}
                    >
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {product.lowStockThreshold}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleOpenUpdateModal(product)}
                      className="btn-primary text-sm"
                    >
                      {t('inventory.updateStock')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Stock Modal */}
      {showUpdateModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">
              {t('inventory.updateStock')}
            </h2>

            <div className="mb-4">
              <p className="text-gray-700 font-semibold mb-2">
                {selectedProduct.name}
              </p>
              <p className="text-gray-600 mb-4">
                {t('inventory.currentStock')}: {selectedProduct.stock}
              </p>

              <label className="block text-gray-700 font-semibold mb-2">
                {t('inventory.adjustmentType')}:
              </label>
              <div className="flex gap-3 mb-4">
                <button
                  onClick={() => setAdjustmentType('increase')}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold ${
                    adjustmentType === 'increase'
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {t('inventory.increase')} ➕
                </button>
                <button
                  onClick={() => setAdjustmentType('decrease')}
                  className={`flex-1 py-2 px-4 rounded-lg font-semibold ${
                    adjustmentType === 'decrease'
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {t('inventory.decrease')} ➖
                </button>
              </div>

              <label className="block text-gray-700 font-semibold mb-2">
                {t('common.quantity')}:
              </label>
              <input
                type="number"
                value={adjustment}
                onChange={(e) => setAdjustment(e.target.value)}
                className="input-field text-xl"
                placeholder="0"
                min="1"
                autoFocus
              />

              {adjustment && (
                <div className="mt-4 bg-blue-50 border border-blue-300 rounded-lg p-3">
                  <p className="text-gray-700">New Stock:</p>
                  <p className="text-2xl font-bold text-blue-600">
                    {adjustmentType === 'increase'
                      ? selectedProduct.stock + parseInt(adjustment || '0')
                      : selectedProduct.stock - parseInt(adjustment || '0')}
                  </p>
                </div>
              )}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowUpdateModal(false)}
                className="btn-secondary flex-1"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleUpdateStock}
                className="btn-primary flex-1"
                disabled={!adjustment}
              >
                {t('common.save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryPage;
