import React from 'react';
import {
  Users,
  LayoutDashboard,
  Layers,
  FileText,
  Server,
  RefreshCw,
  ExternalLink,
  Shield,
  Menu,
} from 'lucide-react';
import { useConfig } from '../../context/ConfigContext';
import { useToast } from '../../context/ToastContext';

interface HeaderProps {
  activeTab: 'dashboard' | 'leads' | 'services' | 'public_form';
  setActiveTab: (tab: 'dashboard' | 'leads' | 'services' | 'public_form') => void;
  onOpenSettings: () => void;
  onOpenWpAdmin: () => void;
  onOpenMobileMenu?: () => void;
  onRefreshData: () => void;
  isRefreshing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  onOpenSettings,
  onOpenWpAdmin,
  onOpenMobileMenu,
  onRefreshData,
  isRefreshing = false,
}) => {
  const { connectionStatus, isMockMode } = useConfig();
  const { info } = useToast();

  const handleRefresh = () => {
    onRefreshData();
    info('Refreshed', 'Pipeline data synchronized.');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Navigation */}
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-3">
              <button
                onClick={onOpenMobileMenu}
                className="md:hidden p-2 -ml-2 rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="Toggle menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-indigo-100">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <span className="font-extrabold text-slate-900 tracking-tight text-lg flex items-center gap-1.5">
                  LeadFlow
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                    WP + React
                  </span>
                </span>
                <p className="text-[11px] text-slate-500 hidden sm:block">Headless Lead Management System</p>
              </div>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-xl transition-all ${
                  activeTab === 'dashboard'
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Analytics
              </button>

              <button
                onClick={() => setActiveTab('leads')}
                className={`flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-xl transition-all ${
                  activeTab === 'leads'
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Users className="w-4 h-4" />
                Leads
              </button>

              <button
                onClick={() => setActiveTab('services')}
                className={`flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-xl transition-all ${
                  activeTab === 'services'
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Layers className="w-4 h-4" />
                Services
              </button>

              <button
                onClick={() => setActiveTab('public_form')}
                className={`flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-xl transition-all ${
                  activeTab === 'public_form'
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <FileText className="w-4 h-4" />
                Lead Form <span className="text-[10px] text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded font-semibold border border-emerald-200">Public API</span>
              </button>
            </nav>
          </div>

          {/* Right Status & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Connection Status Pill */}
            <button
              onClick={onOpenSettings}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all shadow-sm ${
                isMockMode
                  ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                  : connectionStatus.online
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
              }`}
              title="Click to view API settings & endpoints"
            >
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    isMockMode ? 'bg-amber-400' : connectionStatus.online ? 'bg-emerald-400' : 'bg-rose-400'
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    isMockMode ? 'bg-amber-500' : connectionStatus.online ? 'bg-emerald-500' : 'bg-rose-500'
                  }`}
                />
              </span>
              <span className="hidden sm:inline">
                {isMockMode ? 'Mock Storage Mode' : connectionStatus.online ? 'WP REST API Active' : 'API Offline'}
              </span>
              <Server className="w-3.5 h-3.5 opacity-70" />
            </button>

            {/* Refresh Button */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-700 hover:bg-slate-100 transition border border-slate-200 shadow-sm"
              title="Sync Data"
              aria-label="Refresh data"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
            </button>

            {/* WordPress Admin Button */}
            <button
              onClick={onOpenWpAdmin}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:text-white bg-[#f0f0f1] hover:bg-[#2271b1] rounded-xl border border-slate-300 transition shadow-sm"
              title="Open WordPress Admin Console & CPT Manager"
            >
              <span className="w-3.5 h-3.5 rounded-full bg-[#2271b1] text-white flex items-center justify-center text-[9px] font-black">
                W
              </span>
              <span>WP Admin</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
