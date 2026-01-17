import React from 'react';
import { Package } from 'lucide-react';
import { useMarket } from '../context/MarketContext';
import { ItemStatus } from '../types';

export const Listings: React.FC = () => {
    const { opportunities, selectedRegion } = useMarket();

    const listedItems = opportunities.filter(o => o.status === ItemStatus.LISTED && o.region === selectedRegion);

    return (
        <div className="space-y-4">
            {listedItems.length === 0 && (
                <div className="text-center py-20 text-slate-500">
                    <Package className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p>No active listings in {selectedRegion}. Scan and list items to see them here.</p>
                </div>
            )}
            {listedItems.map(item => (
                <div key={item.id} className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <img src={item.imageUrl} className="w-16 h-16 rounded bg-slate-900 object-cover" />
                        <div>
                            <h4 className="font-semibold">{item.name}</h4>
                            <div className="flex items-center gap-2 text-sm text-slate-400 mb-2">
                                <span>Listed on {item.targetPlatform}</span>
                                <span className="w-1 h-1 bg-slate-600 rounded-full"></span>
                                <span className="text-emerald-400">Live</span>
                                <span className="text-slate-600">({item.region})</span>
                            </div>
                            {item.description && <p className="text-xs text-slate-500 max-w-lg line-clamp-1">{item.description}</p>}
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-bold font-mono">{item.currency}{item.sellPrice}</p>
                        <p className="text-xs text-slate-500">Target ROI: {Math.round((item.estimatedProfit / item.buyPrice) * 100)}%</p>
                    </div>
                </div>
            ))}
        </div>
    );
};
