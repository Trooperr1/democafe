import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { dbOperations } from '../db';
import type { AppSettings } from '../types';

const SettingsPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const [, setSettings] = useState<AppSettings | null>(null);
  const [formData, setFormData] = useState({
    cafeName: '',
    cafeNameAr: '',
    address: '',
    phone: '',
    language: 'ku' as 'ku' | 'ar',
    currency: 'IQD',
    receiptFooter: '',
    lowStockAlert: true,
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const appSettings = await dbOperations.getSettings();
    if (appSettings) {
      setSettings(appSettings);
      setFormData({
        cafeName: appSettings.cafeName,
        cafeNameAr: appSettings.cafeNameAr || '',
        address: appSettings.address || '',
        phone: appSettings.phone || '',
        language: appSettings.language,
        currency: appSettings.currency,
        receiptFooter: appSettings.receiptFooter || '',
        lowStockAlert: appSettings.lowStockAlert,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await dbOperations.updateSettings(formData);

      // Update language
      if (formData.language !== i18n.language) {
        i18n.changeLanguage(formData.language);
      }

      await loadSettings();
      alert(t('settings.settingsSaved'));
    } catch (error) {
      console.error('Error saving settings:', error);
      alert(t('messages.actionFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="card max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">{t('settings.title')}</h1>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="border-b pb-6">
              <h2 className="text-xl font-semibold mb-4">
                {t('settings.cafeName')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    {t('settings.cafeName')} (Kurdish) *
                  </label>
                  <input
                    type="text"
                    value={formData.cafeName}
                    onChange={(e) =>
                      setFormData({ ...formData, cafeName: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    {t('settings.cafeNameAr')}
                  </label>
                  <input
                    type="text"
                    value={formData.cafeNameAr}
                    onChange={(e) =>
                      setFormData({ ...formData, cafeNameAr: e.target.value })
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    {t('settings.address')}
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    className="input-field"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    {t('settings.phone')}
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* Language & Currency */}
            <div className="border-b pb-6">
              <h2 className="text-xl font-semibold mb-4">
                {t('settings.language')} & {t('settings.currency')}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    {t('settings.language')} *
                  </label>
                  <select
                    value={formData.language}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        language: e.target.value as 'ku' | 'ar',
                      })
                    }
                    className="input-field"
                    required
                  >
                    <option value="ku">{t('settings.kurdish')}</option>
                    <option value="ar">{t('settings.arabic')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    {t('settings.currency')} *
                  </label>
                  <input
                    type="text"
                    value={formData.currency}
                    className="input-field bg-gray-100"
                    readOnly
                  />
                </div>
              </div>
            </div>

            {/* Receipt Settings */}
            <div className="border-b pb-6">
              <h2 className="text-xl font-semibold mb-4">
                {t('pos.receipt')} {t('settings.title')}
              </h2>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  {t('settings.receiptFooter')}
                </label>
                <textarea
                  value={formData.receiptFooter}
                  onChange={(e) =>
                    setFormData({ ...formData, receiptFooter: e.target.value })
                  }
                  className="input-field"
                  rows={3}
                  placeholder="Thank you for your visit!"
                />
              </div>
            </div>

            {/* Alerts */}
            <div className="border-b pb-6">
              <h2 className="text-xl font-semibold mb-4">
                {t('inventory.lowStockAlert')}
              </h2>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="lowStockAlert"
                  checked={formData.lowStockAlert}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      lowStockAlert: e.target.checked,
                    })
                  }
                  className="w-5 h-5 text-blue-600"
                />
                <label
                  htmlFor="lowStockAlert"
                  className="ml-3 text-gray-700 font-semibold"
                >
                  {t('settings.lowStockAlert')}
                </label>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end">
              <button
                type="submit"
                className="btn-primary px-8"
                disabled={loading}
              >
                {loading ? t('common.loading') : t('common.save')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SettingsPage;
