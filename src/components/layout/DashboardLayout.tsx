'use client';

import React, { ReactNode } from 'react';
import { Header } from './Header';

interface DashboardLayoutProps {
  children: ReactNode;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ 
  children, 
  onRefresh, 
  isRefreshing = false 
}) => {
  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] font-sans antialiased selection:bg-[#0071E3]/20">
      <Header onRefresh={onRefresh} isRefreshing={isRefreshing} />
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 md:py-12">
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;