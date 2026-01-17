import React from 'react';
import { StatCard } from './StatCard';
import { DollarSign, Activity, Eye, PackageCheck, ShoppingCart } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useMarket } from '../context/MarketContext';
import { ItemStatus } from '../types';

// Mock Data for Charts (Could move to context or API later)
const chartData = [
    { name: 'Mon', profit: 120, listings: 4 },
    { name: 'Tue', profit: 250, listings: 8 },
    { name: 'Wed', profit: 180, listings: 6 },
    { name: 'Thu', profit: 420, listings: 12 },
    { name: 'Fri', profit: 550, listings: 15 },
    { name: 'Sat', profit: 380, listings: 9 },
    { name: 'Sun', profit: 600, listings: 18 },
];

export const Dashboard: React.FC = () => {
    const { opportunities, watchlist, orders } = useMarket();

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Revenue" value="$42,500" trend="12.5%" trendUp={true} icon={DollarSign} color="bg-emerald-500" />
                <StatCard title="Active Listings" value={opportunities.filter(o => o.status === ItemStatus.LISTED).length.toString()} trend="4.2%" trendUp={true} icon={Activity} color="bg-blue-500" />
                <StatCard title="Monitored Items" value={watchlist.length.toString()} trend="2.1%" trendUp={true} icon={Eye} color="bg-violet-500" />
                <StatCard title="Pending Shipments" value={orders.filter(o => o.status === 'PENDING').length.toString()} trend="0%" trendUp={true} icon={PackageCheck} color="bg-amber-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-96">
                <div className="lg:col-span-2 bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-semibold mb-6">Profit Trajectory</h3>
                    <ResponsiveContainer width="100%" height="85%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                            <XAxis dataKey="name" stroke="#94a3b8" />
                            <YAxis stroke="#94a3b8" />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                itemStyle={{ color: '#10b981' }}
                            />
                            <Area type="monotone" dataKey="profit" stroke="#10b981" fillOpacity={1} fill="url(#colorProfit)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                    <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                    <div className="space-y-4">
                        {opportunities.filter(o => o.status === ItemStatus.SOLD).slice(0, 3).map((item) => (
                            <div key={item.id} className="flex items-center gap-4 p-3 rounded-lg bg-slate-900/50 border border-slate-800">
                                <div className="h-10 w-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                                    <ShoppingCart className="w-5 h-5 text-emerald-500" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">Sold: {item.name}</p>
                                    <p className="text-xs text-slate-400">Just now • Profit: <span className="text-emerald-400">+{item.currency}{item.estimatedProfit.toFixed(2)}</span></p>
                                </div>
                            </div>
                        ))}
                        {opportunities.filter(o => o.status === ItemStatus.SOLD).length === 0 && (
                            <p className="text-slate-500 text-sm">No recent sales.</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};
