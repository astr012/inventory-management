/**
 * StatsGrid Component
 * Dashboard metrics grid with real-time updates and percentage changes
 */

'use client';

import React from 'react';
import { 
  BarChart2, 
  Inbox, 
  AlertCircle, 
  ChevronRight,
  ArrowUpRight,
  ArrowDownRight,
  TrendingUp,
  TrendingDown,
  Minus
} from 'lucide-react';
import { AnalyticsOverview } from '@/types/api';
import { formatCurrency, formatNumber } from '@/lib/utils/format';

export interface StatsGridProps {
  overview: AnalyticsOverview | null;
  loading?: boolean;
  error?: string | null;
  previousOverview?: AnalyticsOverview | null;
  className?: string;
}

interface StatTileProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  colorClass: string;
  index: number;
  percentageChange?: number;
  loading?: boolean;
  trend?: 'up' | 'down' | 'neutral';
}

const StatTile: React.FC<StatTileProps> = ({ 
  label, 
  value, 
  icon: Icon, 
  colorClass, 
  index, 
  percentageChange,
  loading = false,
  trend = 'neutral'
}) => {
  const getTrendIcon = () => {
    if (percentageChange === undefined || percentageChange === 0) {
      return <Minus size={10} />;
    }
    return percentageChange > 0 ? <ArrowUpRight size={10} /> : <ArrowDownRight size={10} />;
  };

  const getTrendColor = () => {
    if (percentageChange === undefined || percentageChange === 0) {
      return 'text-[#86868B] bg-[#F5F5F7]';
    }
    return percentageChange > 0 
      ? 'text-[#1D7A27] bg-[#E3F9E5]' 
      : 'text-[#C5221F] bg-[#FFE5E5]';
  };

  const formatPercentageChange = () => {
    if (percentageChange === undefined) return '—';
    const abs = Math.abs(percentageChange);
    return `${abs.toFixed(1)}%`;
  };

  return (
    <div 
      className={`bg-white border border-[#E5E5E7] p-6 rounded-[24px] flex flex-col justify-between hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)] hover:-translate-y-1 transition-all duration-500 animate-in fade-in slide-in-from-bottom-4 ${
        loading ? 'animate-pulse' : ''
      }`}
      style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
    >
      <div className="flex justify-between items-start">
        <div className={`p-2.5 rounded-2xl ${colorClass} transition-transform hover:scale-110 ${
          loading ? 'opacity-50' : ''
        }`}>
          <Icon size={18} />
        </div>
        <div className="flex flex-col items-end">
          {percentageChange !== undefined && (
            <span className={`text-[11px] font-bold flex items-center gap-0.5 px-1.5 py-0.5 rounded-md ${getTrendColor()}`}>
              {getTrendIcon()} {formatPercentageChange()}
            </span>
          )}
        </div>
      </div>
      <div className="mt-4">
        <p className="text-[#86868B] text-[13px] font-medium tracking-tight uppercase tracking-widest text-[10px]">
          {label}
        </p>
        <p className={`text-3xl font-semibold text-[#1D1D1F] mt-1 tabular-nums tracking-tighter ${
          loading ? 'opacity-50' : ''
        }`}>
          {loading ? '—' : value}
        </p>
      </div>
    </div>
  );
};

const StatsGrid: React.FC<StatsGridProps> = ({ 
  overview, 
  loading = false, 
  error = null,
  previousOverview = null,
  className = ''
}) => {
  // Calculate percentage changes
  const calculatePercentageChange = (current: number, previous: number): number => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const getPercentageChange = (currentValue: number, previousValue?: number): number | undefined => {
    if (previousValue === undefined) return undefined;
    return calculatePercentageChange(currentValue, previousValue);
  };

  // Prepare stats data
  const stats = overview ? [
    {
      label: 'Market Value',
      value: formatCurrency(overview.totalValue),
      icon: BarChart2,
      colorClass: 'bg-gray-100 text-[#1D1D1F]',
      percentageChange: getPercentageChange(overview.totalValue, previousOverview?.totalValue),
    },
    {
      label: 'Active Units',
      value: formatNumber(overview.totalAssets),
      icon: Inbox,
      colorClass: 'bg-[#EBF5FF] text-[#0071E3]',
      percentageChange: getPercentageChange(overview.totalAssets, previousOverview?.totalAssets),
    },
    {
      label: 'Low Stock',
      value: formatNumber(overview.lowStockCount + overview.criticalStockCount),
      icon: AlertCircle,
      colorClass: 'bg-[#FFF4E5] text-[#B76E00]',
      percentageChange: getPercentageChange(
        overview.lowStockCount + overview.criticalStockCount, 
        previousOverview ? previousOverview.lowStockCount + previousOverview.criticalStockCount : undefined
      ),
    },
    {
      label: 'System Health',
      value: calculateSystemHealth(overview),
      icon: ChevronRight,
      colorClass: 'bg-[#E3F9E5] text-[#1D7A27]',
      percentageChange: previousOverview ? getPercentageChange(
        parseFloat(calculateSystemHealth(overview).replace('%', '')),
        parseFloat(calculateSystemHealth(previousOverview).replace('%', ''))
      ) : undefined,
    },
  ] : [];

  // Calculate system health percentage
  function calculateSystemHealth(data: AnalyticsOverview): string {
    if (data.totalAssets === 0) return '100%';
    
    const optimalCount = data.totalAssets - data.lowStockCount - data.criticalStockCount;
    const healthScore = (optimalCount / data.totalAssets) * 100;
    
    return `${Math.round(healthScore * 10) / 10}%`;
  }

  if (error) {
    return (
      <section className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
        <div className="col-span-full bg-[#FFE5E5] border border-[#C5221F]/20 p-6 rounded-[24px] flex items-center gap-4">
          <div className="p-2.5 rounded-2xl bg-[#C5221F]/10 text-[#C5221F]">
            <AlertCircle size={18} />
          </div>
          <div>
            <p className="font-semibold text-[#C5221F]">Failed to load analytics</p>
            <p className="text-[#C5221F]/80 text-sm mt-1">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
      {stats.map((stat, index) => (
        <StatTile
          key={stat.label}
          index={index}
          label={stat.label}
          value={stat.value}
          icon={stat.icon}
          colorClass={stat.colorClass}
          percentageChange={stat.percentageChange}
          loading={loading}
        />
      ))}
    </section>
  );
};

export default StatsGrid;