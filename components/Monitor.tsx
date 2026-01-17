import React, { useState } from 'react';
import { Eye, Plus, RefreshCw } from 'lucide-react';
import { useMarket } from '../context/MarketContext';
import { getCurrencySymbol } from '../services/geminiService';

export const Monitor: React.FC = () => {
    const {
        watchlist,
        selectedRegion,
        isCheckingPrices,
        addToWatchlist,
        refreshWatchlist,
        autoBuyItem
    } = useMarket();

    const [newItemName, setNewItemName] = useState('');
    const [newItemPrice, setNewItemPrice] = useState('');

    const handleAdd = () => {
        if (!newItemName || !newItemPrice) return;
        addToWatchlist(newItemName, parseFloat(newItemPrice));
        setNewItemName('');
        setNewItemPrice('');
    };

    return (
        <div className="space-y-6">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <Eye className="w-5 h-5 text-emerald-500" />
                    Add New Item to Watch ({selectedRegion})
                </h3>
                <div className="flex gap-4">
                    <input
                        type="text"
                        placeholder="Product Name / URL"
                        value={newItemName}
                        onChange={(e) => setNewItemName(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-mono">
                            {getCurrencySymbol(selectedRegion)}
                        </span>
                        <input
                            type="number"
                            placeholder="Max Buy Price"
                            value={newItemPrice}
                            onChange={(e) => setNewItemPrice(e.target.value)}
                            className="w-40 bg-slate-900 border border-slate-700 rounded-lg pl-8 pr-4 py-2 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>
                    <button
                        onClick={handleAdd}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Add
                    </button>
                </div>
            </div>

            <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold">Watchlist ({watchlist.length})</h3>
                <button
                    onClick={refreshWatchlist}
                    disabled={isCheckingPrices}
                    className="text-emerald-400 hover:text-emerald-300 text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                >
                    <RefreshCw className={`w-4 h-4 ${isCheckingPrices ? 'animate-spin' : ''}`} />
                    {isCheckingPrices ? 'Scanning Live Prices...' : 'Check Now'}
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {watchlist.map(item => (
                    <div key={item.id} className={`bg-slate-800/50 border rounded-xl p-4 flex items-center justify-between transition-colors ${item.status === 'ALERT' ? 'border-emerald-500 bg-emerald-900/10' : 'border-slate-700'}`}>
                        <div>
                            <h4 className="font-semibold text-lg flex items-center gap-2">
                                {item.productName}
                                <span className="text-xs bg-slate-900 px-2 py-0.5 rounded text-slate-400 border border-slate-700">{item.region}</span>
                            </h4>
                            <div className="flex gap-4 text-sm text-slate-400 mt-1">
                                <span>Target: <span className="text-slate-200">{item.currency}{item.targetPrice}</span></span>
                                <span>Current: <span className={`${item.currentPrice <= item.targetPrice ? 'text-emerald-400 font-bold' : 'text-slate-200'}`}>{item.currency}{item.currentPrice.toFixed(2)}</span></span>
                                <span>Platform: {item.platform}</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            {item.status === 'ALERT' && (
                                <button
                                    onClick={() => autoBuyItem(item)}
                                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-bold animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]"
                                >
                                    AUTO-BUY NOW
                                </button>
                            )}
                            {item.status === 'PURCHASED' && (
                                <span className="text-emerald-500 font-bold px-4 py-2 border border-emerald-500/20 rounded-lg bg-emerald-500/10">PURCHASED</span>
                            )}
                            {item.status === 'WATCHING' && (
                                <span className="text-slate-500 text-sm">Watching...</span>
                            )}
                        </div>
                    </div>
                ))}
                {watchlist.length === 0 && <p className="text-slate-500 text-center py-10">No items being monitored.</p>}
            </div>
        </div>
    );
};
