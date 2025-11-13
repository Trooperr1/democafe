import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../contexts/AuthContext';
import { dbOperations } from '../db';
import type { Product, CartItem, Transaction, AppSettings } from '../types';
import { formatCurrency } from '../utils/format';
import { printReceipt } from '../utils/print';

const POSPage: React.FC = () => {
  const { t } = useTranslation();
  const { currentEmployee, currentShift, startShift } = useAuth();

  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showPayment, setShowPayment] = useState(false);
  const [amountPaid, setAmountPaid] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showStartShift, setShowStartShift] = useState(false);
  const [startingCash, setStartingCash] = useState<string>('');

  useEffect(() => {
    loadProducts();
    loadSettings();
  }, []);

  const loadProducts = async () => {
    const allProducts = await dbOperations.getAllProducts();
    setProducts(allProducts);
  };

  const loadSettings = async () => {
    const appSettings = await dbOperations.getSettings();
    setSettings(appSettings || null);
  };

  const categories = ['all', ...Array.from(new Set(products.map((p) => p.category)))];

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.nameAr?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === 'all' || product.category === selectedCategory;
    return matchesSearch && matchesCategory && product.stock > 0;
  });

  const handleAddToCart = (product: Product) => {
    const existingItem = cart.find((item) => item.productId === product.id);

    if (existingItem) {
      setCart(
        cart.map((item) =>
          item.productId === product.id
            ? {
                ...item,
                quantity: item.quantity + 1,
                subtotal: (item.quantity + 1) * item.price,
              }
            : item
        )
      );
    } else {
      setCart([
        ...cart,
        {
          productId: product.id,
          productName: product.name,
          productNameAr: product.nameAr,
          price: product.price,
          quantity: 1,
          subtotal: product.price,
        },
      ]);
    }
  };

  const handleUpdateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(productId);
      return;
    }

    setCart(
      cart.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: newQuantity,
              subtotal: newQuantity * item.price,
            }
          : item
      )
    );
  };

  const handleRemoveFromCart = (productId: string) => {
    setCart(cart.filter((item) => item.productId !== productId));
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + item.subtotal, 0);
  };

  const handleCompleteSale = async () => {
    if (!currentShift) {
      alert(t('messages.startShiftFirst'));
      setShowStartShift(true);
      return;
    }

    const total = calculateTotal();
    const paid = parseFloat(amountPaid);

    if (isNaN(paid) || paid < total) {
      alert(t('pos.insufficientAmount'));
      return;
    }

    setLoading(true);

    try {
      const receiptNumber = await dbOperations.generateReceiptNumber();

      const transaction: Transaction = {
        id: `trans-${Date.now()}`,
        items: cart,
        total,
        paymentMethod: 'cash',
        amountPaid: paid,
        change: paid - total,
        employeeId: currentEmployee!.id,
        employeeName: currentEmployee!.name,
        shiftId: currentShift.id,
        timestamp: new Date(),
        receiptNumber,
      };

      await dbOperations.addTransaction(transaction);

      // Print receipt
      if (settings) {
        await printReceipt(transaction, settings);
      }

      // Reset
      setCart([]);
      setShowPayment(false);
      setAmountPaid('');
      await loadProducts(); // Reload to update stock

      alert(t('pos.saleCompleted'));
    } catch (error) {
      console.error('Error completing sale:', error);
      alert(t('messages.actionFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleStartShift = async () => {
    const cash = parseFloat(startingCash);
    if (isNaN(cash) || cash < 0) {
      alert('Invalid amount');
      return;
    }

    try {
      await startShift(cash);
      setShowStartShift(false);
      setStartingCash('');
    } catch (error) {
      console.error('Error starting shift:', error);
      alert(t('messages.actionFailed'));
    }
  };

  const quickAmounts = [5000, 10000, 20000, 50000];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Products Section */}
      <div className="lg:col-span-2">
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">{t('pos.selectProduct')}</h2>

          {/* Search and Category Filter */}
          <div className="mb-4 space-y-3">
            <input
              type="text"
              placeholder={t('common.search')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field"
            />

            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    selectedCategory === category
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                  }`}
                >
                  {category === 'all' ? t('common.all') : category}
                </button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 max-h-[600px] overflow-y-auto">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                onClick={() => handleAddToCart(product)}
                className="bg-white border-2 border-gray-200 hover:border-blue-500 rounded-lg p-4 text-left transition-all hover:shadow-md"
              >
                <h3 className="font-semibold text-lg mb-1 truncate">
                  {product.name}
                </h3>
                {product.nameAr && (
                  <p className="text-sm text-gray-600 mb-2 truncate">
                    {product.nameAr}
                  </p>
                )}
                <p className="text-blue-600 font-bold">
                  {formatCurrency(product.price)}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {t('products.stock')}: {product.stock}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cart Section */}
      <div className="lg:col-span-1">
        <div className="card sticky top-6">
          <h2 className="text-2xl font-bold mb-4">{t('pos.cart')}</h2>

          {cart.length === 0 ? (
            <p className="text-gray-500 text-center py-8">{t('pos.emptyCart')}</p>
          ) : (
            <>
              <div className="space-y-3 mb-4 max-h-[400px] overflow-y-auto">
                {cart.map((item) => (
                  <div
                    key={item.productId}
                    className="bg-gray-50 rounded-lg p-3 border border-gray-200"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.productName}</h3>
                        <p className="text-sm text-gray-600">
                          {formatCurrency(item.price)}
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemoveFromCart(item.productId)}
                        className="text-red-500 hover:text-red-700 ml-2"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() =>
                            handleUpdateQuantity(
                              item.productId,
                              item.quantity - 1
                            )
                          }
                          className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            handleUpdateQuantity(
                              item.productId,
                              item.quantity + 1
                            )
                          }
                          className="bg-gray-200 hover:bg-gray-300 w-8 h-8 rounded"
                        >
                          +
                        </button>
                      </div>
                      <span className="font-bold text-blue-600">
                        {formatCurrency(item.subtotal)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-xl font-bold">{t('pos.total')}:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {formatCurrency(calculateTotal())}
                  </span>
                </div>

                <button
                  onClick={() => setShowPayment(true)}
                  className="btn-success w-full py-3 text-lg"
                >
                  {t('pos.completeSale')}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {showPayment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">{t('pos.completeSale')}</h2>

            <div className="mb-4">
              <p className="text-gray-600 mb-2">{t('pos.total')}:</p>
              <p className="text-3xl font-bold text-blue-600 mb-4">
                {formatCurrency(calculateTotal())}
              </p>

              <label className="block text-gray-700 font-semibold mb-2">
                {t('pos.amountPaid')}:
              </label>
              <input
                type="number"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                className="input-field text-2xl mb-3"
                placeholder="0"
                autoFocus
              />

              {/* Quick Amount Buttons */}
              <div className="grid grid-cols-2 gap-2 mb-4">
                {quickAmounts.map((amount) => (
                  <button
                    key={amount}
                    onClick={() => setAmountPaid(amount.toString())}
                    className="bg-gray-200 hover:bg-gray-300 py-2 rounded-lg font-semibold"
                  >
                    {formatCurrency(amount)}
                  </button>
                ))}
              </div>

              {parseFloat(amountPaid) >= calculateTotal() &&
                parseFloat(amountPaid) > 0 && (
                  <div className="bg-green-50 border border-green-300 rounded-lg p-3">
                    <p className="text-gray-700">{t('pos.change')}:</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(
                        parseFloat(amountPaid) - calculateTotal()
                      )}
                    </p>
                  </div>
                )}
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setShowPayment(false);
                  setAmountPaid('');
                }}
                className="btn-secondary flex-1"
                disabled={loading}
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleCompleteSale}
                className="btn-success flex-1"
                disabled={
                  loading ||
                  parseFloat(amountPaid) < calculateTotal() ||
                  !amountPaid
                }
              >
                {loading ? t('common.loading') : t('common.confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Start Shift Modal */}
      {showStartShift && !currentShift && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">{t('shifts.startShift')}</h2>

            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">
                {t('shifts.enterStartingCash')}:
              </label>
              <input
                type="number"
                value={startingCash}
                onChange={(e) => setStartingCash(e.target.value)}
                className="input-field text-xl"
                placeholder="0"
                autoFocus
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowStartShift(false)}
                className="btn-secondary flex-1"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleStartShift}
                className="btn-primary flex-1"
                disabled={!startingCash}
              >
                {t('shifts.startShift')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default POSPage;
