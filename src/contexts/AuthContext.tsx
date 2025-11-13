import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Employee, Shift } from '../types';
import { dbOperations } from '../db';

interface AuthContextType {
  currentEmployee: Employee | null;
  currentShift: Shift | null;
  login: (pin: string) => Promise<boolean>;
  logout: () => void;
  startShift: (startingCash: number) => Promise<void>;
  endShift: (endingCash: number, notes?: string) => Promise<void>;
  isAuthenticated: boolean;
  hasActiveShift: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentEmployee, setCurrentEmployee] = useState<Employee | null>(null);
  const [currentShift, setCurrentShift] = useState<Shift | null>(null);

  // Check for existing session on mount
  useEffect(() => {
    const storedEmployeeId = localStorage.getItem('currentEmployeeId');
    if (storedEmployeeId) {
      loadEmployee(storedEmployeeId);
    }
  }, []);

  // Load employee and their current shift
  const loadEmployee = async (employeeId: string) => {
    try {
      const employees = await dbOperations.getAllEmployees();
      const employee = employees.find((emp) => emp.id === employeeId);
      if (employee) {
        setCurrentEmployee(employee);
        // Check for active shift
        const shift = await dbOperations.getCurrentShift(employeeId);
        setCurrentShift(shift || null);
      }
    } catch (error) {
      console.error('Error loading employee:', error);
    }
  };

  const login = async (pin: string): Promise<boolean> => {
    try {
      const employee = await dbOperations.getEmployeeByPin(pin);
      if (employee) {
        setCurrentEmployee(employee);
        localStorage.setItem('currentEmployeeId', employee.id);
        // Check for active shift
        const shift = await dbOperations.getCurrentShift(employee.id);
        setCurrentShift(shift || null);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    }
  };

  const logout = () => {
    setCurrentEmployee(null);
    setCurrentShift(null);
    localStorage.removeItem('currentEmployeeId');
  };

  const startShift = async (startingCash: number) => {
    if (!currentEmployee) throw new Error('No employee logged in');

    const newShift: Shift = {
      id: `shift-${Date.now()}`,
      employeeId: currentEmployee.id,
      employeeName: currentEmployee.name,
      startTime: new Date(),
      startingCash,
    };

    try {
      await dbOperations.startShift(newShift);
      setCurrentShift(newShift);
    } catch (error) {
      console.error('Error starting shift:', error);
      throw error;
    }
  };

  const endShift = async (endingCash: number, notes?: string) => {
    if (!currentShift) throw new Error('No active shift');

    // Calculate expected cash from transactions
    const transactions = await dbOperations.getTransactionsByShift(
      currentShift.id
    );
    const expectedCash =
      currentShift.startingCash +
      transactions.reduce((sum, transaction) => sum + transaction.total, 0);

    try {
      await dbOperations.endShift(
        currentShift.id,
        endingCash,
        expectedCash,
        notes
      );
      setCurrentShift(null);
    } catch (error) {
      console.error('Error ending shift:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentEmployee,
        currentShift,
        login,
        logout,
        startShift,
        endShift,
        isAuthenticated: !!currentEmployee,
        hasActiveShift: !!currentShift,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
