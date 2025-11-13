import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { dbOperations } from '../db';
import type { Employee } from '../types';
import { useAuth } from '../contexts/AuthContext';

const EmployeesPage: React.FC = () => {
  const { t } = useTranslation();
  const { currentEmployee, endShift } = useAuth();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [showEndShift, setShowEndShift] = useState(false);
  const [endingCash, setEndingCash] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    pin: '',
    role: 'cashier' as 'admin' | 'cashier',
  });

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    const allEmployees = await dbOperations.getAllEmployees();
    setEmployees(allEmployees);
  };

  const handleOpenModal = (employee?: Employee) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData({
        name: employee.name,
        pin: employee.pin,
        role: employee.role,
      });
    } else {
      setEditingEmployee(null);
      setFormData({
        name: '',
        pin: '',
        role: 'cashier',
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingEmployee) {
        // Update existing employee
        await dbOperations.updateEmployee(editingEmployee.id, {
          name: formData.name,
          pin: formData.pin,
          role: formData.role,
        });
      } else {
        // Add new employee
        const newEmployee: Employee = {
          id: `emp-${Date.now()}`,
          name: formData.name,
          pin: formData.pin,
          role: formData.role,
          createdAt: new Date(),
        };
        await dbOperations.addEmployee(newEmployee);
      }

      await loadEmployees();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving employee:', error);
      alert(t('messages.actionFailed'));
    }
  };

  const handleDelete = async (id: string) => {
    if (id === currentEmployee?.id) {
      alert('Cannot delete currently logged in employee');
      return;
    }

    if (window.confirm(t('employees.confirmDelete'))) {
      try {
        await dbOperations.deleteEmployee(id);
        await loadEmployees();
      } catch (error) {
        console.error('Error deleting employee:', error);
        alert(t('messages.actionFailed'));
      }
    }
  };

  const handleEndShift = async () => {
    const cash = parseFloat(endingCash);
    if (isNaN(cash) || cash < 0) {
      alert('Invalid amount');
      return;
    }

    try {
      await endShift(cash, notes);
      setShowEndShift(false);
      setEndingCash('');
      setNotes('');
      alert(t('shifts.shiftEnded'));
    } catch (error) {
      console.error('Error ending shift:', error);
      alert(t('messages.actionFailed'));
    }
  };

  return (
    <div>
      <div className="card">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h1 className="text-3xl font-bold">{t('employees.title')}</h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowEndShift(true)}
              className="btn-danger"
            >
              {t('shifts.endShift')}
            </button>
            <button onClick={() => handleOpenModal()} className="btn-primary">
              {t('employees.addEmployee')}
            </button>
          </div>
        </div>

        {/* Employees Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left">{t('employees.employeeName')}</th>
                <th className="px-4 py-3 text-left">{t('employees.role')}</th>
                <th className="px-4 py-3 text-left">{t('employees.pin')}</th>
                <th className="px-4 py-3 text-center">{t('common.edit')}</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr
                  key={employee.id}
                  className={`border-b hover:bg-gray-50 ${
                    employee.id === currentEmployee?.id ? 'bg-blue-50' : ''
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center">
                      <span className="font-semibold">{employee.name}</span>
                      {employee.id === currentEmployee?.id && (
                        <span className="ml-2 bg-blue-500 text-white text-xs px-2 py-1 rounded">
                          Current
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-3 py-1 rounded ${
                        employee.role === 'admin'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {t(`employees.${employee.role}`)}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono">
                    {'•'.repeat(employee.pin.length)}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleOpenModal(employee)}
                      className="text-blue-600 hover:text-blue-800 mr-3"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDelete(employee.id)}
                      className="text-red-600 hover:text-red-800"
                      disabled={employee.id === currentEmployee?.id}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">
              {editingEmployee
                ? t('employees.editEmployee')
                : t('employees.addEmployee')}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    {t('employees.employeeName')} *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="input-field"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    {t('employees.pin')} (4-6 digits) *
                  </label>
                  <input
                    type="text"
                    value={formData.pin}
                    onChange={(e) =>
                      setFormData({ ...formData, pin: e.target.value })
                    }
                    className="input-field"
                    minLength={4}
                    maxLength={6}
                    pattern="[0-9]{4,6}"
                    required
                  />
                </div>

                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    {t('employees.role')} *
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        role: e.target.value as 'admin' | 'cashier',
                      })
                    }
                    className="input-field"
                    required
                  >
                    <option value="cashier">{t('employees.cashier')}</option>
                    <option value="admin">{t('employees.admin')}</option>
                  </select>
                </div>
              </div>

              <div className="flex space-x-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn-secondary flex-1"
                >
                  {t('common.cancel')}
                </button>
                <button type="submit" className="btn-primary flex-1">
                  {t('common.save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* End Shift Modal */}
      {showEndShift && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">{t('shifts.endShift')}</h2>

            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">
                {t('shifts.enterEndingCash')}:
              </label>
              <input
                type="number"
                value={endingCash}
                onChange={(e) => setEndingCash(e.target.value)}
                className="input-field text-xl mb-3"
                placeholder="0"
                autoFocus
              />

              <label className="block text-gray-700 font-semibold mb-2">
                {t('shifts.notes')}:
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field"
                rows={3}
                placeholder="Optional notes..."
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={() => setShowEndShift(false)}
                className="btn-secondary flex-1"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleEndShift}
                className="btn-danger flex-1"
                disabled={!endingCash}
              >
                {t('shifts.endShift')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeesPage;
