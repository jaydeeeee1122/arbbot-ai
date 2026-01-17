import React from 'react';
import {
  LayoutDashboard,
  ScanSearch,
  Package,
  Truck,
  Settings,
  Bot,
  Eye,
  Globe,
  Crown,
  User,
  LogIn,
  LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
  selectedRegion: string;
  onRegionChange: (region: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, selectedRegion, onRegionChange }) => {
  const { isAuthenticated, user, openAuthModal, signOut } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'monitor', label: 'Price Monitor', icon: Eye },
    { id: 'scanner', label: 'Market Scanner', icon: ScanSearch },
    { id: 'listings', label: 'Active Listings', icon: Package },
    { id: 'shipping', label: 'Shipping Center', icon: Truck },
    { id: 'subscription', label: 'Subscription', icon: Crown },
  ];

  return (
    <div className="flex h-screen bg-slate-900 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 bg-slate-950 border-r border-slate-800 flex flex-col">
        <div className="p-6 flex items-center gap-3 border-b border-slate-800">
          <div className="bg-emerald-500 p-2 rounded-lg">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">ArbBot AI</h1>
            <p className="text-xs text-emerald-400 font-mono">v2.4.0 • ONLINE</p>
          </div>
        </div>

        <div className="px-6 pt-6 pb-2">
          <label className="text-xs text-slate-500 font-semibold uppercase mb-2 block flex items-center gap-1">
            <Globe className="w-3 h-3" /> Target Market
          </label>
          <div className="relative">
            <select
              value={selectedRegion}
              onChange={(e) => onRegionChange(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-lg px-3 py-2 appearance-none focus:outline-none focus:ring-1 focus:ring-emerald-500 hover:border-slate-600 transition-colors cursor-pointer"
            >
              <option value="US">United States (USD)</option>
              <option value="UK">United Kingdom (GBP)</option>
              <option value="DE">Germany (EUR)</option>
              <option value="CA">Canada (CAD)</option>
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500 text-xs">
              ▼
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === item.id
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
            >
              <item.icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          {isAuthenticated ? (
            <button
              onClick={signOut}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:text-red-400 hover:bg-slate-900 transition-all duration-200"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={openAuthModal}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-500 text-white hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 transition-all duration-200"
            >
              <LogIn className="w-5 h-5" />
              <span>Sign In</span>
            </button>
          )}

          <button
            onClick={() => onTabChange('settings')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === 'settings'
              ? 'bg-slate-800 text-slate-200'
              : 'text-slate-500 hover:text-slate-300'
              }`}
          >
            <Settings className="w-5 h-5" />
            <span>Settings</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden relative">
        {/* Header */}
        <header className="h-16 bg-slate-900/50 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-8 absolute top-0 w-full z-10">
          <h2 className="text-xl font-semibold capitalize flex items-center gap-2">
            {activeTab.replace('-', ' ')}
            <span className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">
              {selectedRegion} MARKET
            </span>
          </h2>
          <div className="flex items-center gap-4">
            {user && (
              <div className="flex flex-col items-end">
                <span className="text-xs text-slate-400">Total Profit (Today)</span>
                <span className="text-emerald-400 font-mono font-bold">+$0.00</span>
              </div>
            )}
            <div className="flex items-center gap-3">
              {user ? (
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-500 font-bold text-xs">
                  {user.email.substring(0, 2).toUpperCase()}
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrollable Area */}
        <main className="flex-1 overflow-auto pt-20 px-8 pb-8">
          {children}
        </main>
      </div>
    </div>
  );
};