import React from 'react';
import { useAuth } from '../context/AuthContext';
import { DriverDashboard } from '../components/DriverDashboard';
import { CustomerDashboard } from '../components/CustomerDashboard';

export const DashboardPage = () => {
  const { user, isCustomer } = useAuth();

  if (!user) return null;

  return isCustomer ? <CustomerDashboard /> : <DriverDashboard />;
};
