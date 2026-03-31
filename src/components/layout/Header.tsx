'use client';

import React from 'react';
import { 
  Package, 
  Bell, 
  RefreshCw
} from 'lucide-react';

interface HeaderProps {
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  onRefresh, 
  isRefreshing = false 
}) => {
  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    }
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/75 backdrop-blur-2xl border-b border-[#E5E5E7]/50 px-4 md:px-8 py-3 flex items-center justify-between transition-all">
      {/* Left side - Logo and Navigation */}
      <div className="flex items-center gap-6 md:gap-10">
        {/* Logo */}
        <div className="flex items-center gap-2.5 group cursor-pointer">
          <div className="w-9 h-9 bg-[#1D1D1F] rounded-xl flex items-center justify-center transition-all group-hover:shadow-xl group-hover:scale-105 active:scale-95">
            <Package size={18} className="text-white" />
          </div>
          <span className="font-bold text-[18px] tracking-tight">AetherStock</span>
        </div>
        
        {/* Navigation Links - Hidden on mobile */}
        <div className="hidden md:flex items-center gap-8 text-[14px] font-medium text-[#86868B]">
          <button className="text-[#1D1D1F] relative py-4 after:absolute after:bottom-[-13px] after:left-0 after:w-full after:h-[2px] after:bg-[#1D1D1F] transition-all">
            Inventory
          </button>
          <button className="hover:text-[#1D1D1F] py-4 transition-all">
            Analytics
          </button>
          <button className="hover:text-[#1D1D1F] py-4 transition-all">
            Logistics
          </button>
        </div>
      </div>
      
      {/* Right side - Actions and Profile */}
      <div className="flex items-center gap-3 md:gap-5">
        {/* Refresh Button */}
        <button 
          onClick={handleRefresh}
          className="p-2 text-[#86868B] hover:bg-[#F2F2F7] rounded-full transition-all active:rotate-180 duration-500"
          aria-label="Refresh data"
        >
          <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
        </button>
        
        {/* Notifications */}
        <button className="relative p-2 text-[#86868B] hover:bg-[#F2F2F7] rounded-full transition-all">
          <Bell size={20} strokeWidth={1.5} />
          <span className="absolute top-2 right-2.5 w-2 h-2 bg-[#FF3B30] border-2 border-white rounded-full animate-pulse" />
        </button>
        
        {/* Divider - Hidden on mobile */}
        <div className="hidden md:block h-8 w-[1px] bg-[#E5E5E7] mx-1" />
        
        {/* User Profile */}
        <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-gray-200 to-gray-50 overflow-hidden border border-[#D2D2D7] cursor-pointer hover:ring-4 hover:ring-black/5 transition-all active:scale-90">
          <img 
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" 
            alt="User profile" 
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </nav>
  );
};

export default Header;