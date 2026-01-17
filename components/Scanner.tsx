
import React from 'react';
import { Search, PlayCircle, Loader2, ArrowRight, Bot, Activity, CreditCard, Tags, BarChart3, CheckCircle2 } from 'lucide-react';
import { useMarket } from '../context/MarketContext';
import { ItemStatus, Opportunity } from '../types';

interface ScannerProps {
    onSell?: (item: Opportunity) => void;
}

export const Scanner: React.FC<ScannerProps> = ({ onSell }) => {
    const {
        opportunities,
        isScanning,
        scanCategory,
        selectedRegion,
        setSelectedRegion,
        setScanCategory,
        scanForOpportunities,
        analyzeItem,
        buyItem,
        // listDraftItem, // Removed as it's used in Modal now
        // publishListing // Removed as it's used in Modal now
    } = useMarket();

    // Search / Filter Logic
    const filteredItems = opportunities.filter(o => {
        const matchesRegion = o.region === selectedRegion;
        const matchesStatus = o.status === ItemStatus.FOUND || o.status === ItemStatus.ANALYZING;
        const matchesSearch = !scanCategory ||
            o.name.toLowerCase().includes(scanCategory.toLowerCase()) ||
            o.description?.toLowerCase().includes(scanCategory.toLowerCase()) ||
            o.category?.toLowerCase().includes(scanCategory.toLowerCase());
        return matchesRegion && matchesStatus && matchesSearch;
    });

    return (
        <div className="space-y-6">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
                    <input
                        type="text"
                        value={scanCategory}
                        onChange={(e) => setScanCategory(e.target.value)}
                        placeholder={'Enter category to scan in ' + selectedRegion + ' market...'}
                        className="w-full bg-slate-900 border border-slate-700 rounded-lg py-3 pl-10 pr-4 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                </div>
                <button
                    onClick={() => scanForOpportunities()}
                    disabled={isScanning}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isScanning ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlayCircle className="w-5 h-5" />}
                    {isScanning ? 'Scanning...' : 'Start Bot Scan'}
                </button>
                <select
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value as any)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-bold"
                >
                    <option value="US">🇺🇸 US Market</option>
                    <option value="UK">🇬🇧 UK Market</option>
                </select>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {filteredItems.length === 0 && !isScanning && (
                    <div className="text-center py-20 text-slate-500">
                        <Search className="w-16 h-16 mx-auto mb-4 opacity-20" />
                        <p>No opportunities found for "{scanCategory}" in {selectedRegion}.</p>
                        {scanCategory && <p className="text-sm mt-2">Try clearing the search query.</p>}
                    </div>
                )}

                {filteredItems.map((item) => (
                    <div key={item.id} className="bg-slate-800/50 border border-slate-700 rounded-xl p-6 hover:border-emerald-500/50 transition-all group">
                        <div className="flex gap-6">
                            <img src={item.imageUrl} alt={item.name} className="w-32 h-32 rounded-lg object-cover bg-slate-900" />
                            <div className="flex-1">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="text-xl font-semibold text-white group-hover:text-emerald-400 transition-colors">{item.name}</h3>
                                    <span className="bg-emerald-500/10 text-emerald-400 text-xs font-bold px-2 py-1 rounded border border-emerald-500/20">
                                        {item.confidenceScore}% CONFIDENCE
                                    </span>
                                </div>
                                <div className="flex items-center gap-6 text-sm mb-4">
                                    <div className="flex items-center gap-2 text-slate-400">
                                        <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">{item.sourcePlatform}</span>
                                        <ArrowRight className="w-4 h-4" />
                                        <span className="px-2 py-0.5 rounded bg-orange-500/10 text-orange-400 border border-orange-500/20">{item.targetPlatform}</span>
                                    </div>
                                    <div className="text-slate-400">SKU: <span className="font-mono text-slate-300">{item.sku}</span></div>
                                    <div className="text-slate-400">Region: <span className="text-slate-300 font-bold">{item.region}</span></div>
                                </div>

                                <div className="grid grid-cols-3 gap-4 mb-4">
                                    <div className="bg-slate-900 rounded p-3 text-center">
                                        <span className="block text-xs text-slate-500 uppercase">Buy Price</span>
                                        <span className="text-lg font-mono text-slate-200">{item.currency}{item.buyPrice}</span>
                                    </div>
                                    <div className="bg-slate-900 rounded p-3 text-center">
                                        <span className="block text-xs text-slate-500 uppercase">Est. Sell</span>
                                        <span className="text-lg font-mono text-slate-200">{item.currency}{item.sellPrice}</span>
                                    </div>
                                    <div className="bg-emerald-900/20 rounded p-3 text-center border border-emerald-500/20">
                                        <span className="block text-xs text-emerald-500 uppercase">Profit</span>
                                        <span className="text-lg font-bold font-mono text-emerald-400">+{item.currency}{item.estimatedProfit.toFixed(2)}</span>
                                    </div>
                                </div>

                                {/* Aggregator Data Visualization */}
                                {item.aggregatorData && (
                                    <div className="mb-4 bg-slate-900/50 rounded-lg p-3 border border-slate-700">
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="flex items-center gap-2">
                                                <BarChart3 className="w-4 h-4 text-slate-400" />
                                                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
                                                    Market Intelligence ({item.aggregatorData.source})
                                                </span>
                                            </div>
                                            <span className="text-xs text-slate-500">Updated: Just now</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-400">
                                            <span>Lowest Comp:</span>
                                            <span className="text-white font-mono">{item.currency}{item.aggregatorData.lowestPrice}</span>
                                            <span className="w-px h-3 bg-slate-700 mx-1"></span>
                                            <span>Market Avg:</span>
                                            <span className="text-white font-mono">{item.currency}{item.aggregatorData.averagePrice}</span>
                                        </div>
                                        {item.buyPrice < item.aggregatorData.lowestPrice && (
                                            <div className="mt-2 text-xs text-emerald-400 flex items-center gap-1">
                                                <CheckCircle2 className="w-3 h-3" />
                                                <span>Buy Price is {item.currency}{(item.aggregatorData.lowestPrice - item.buyPrice).toFixed(2)} below lowest competitor.</span>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {item.analysis && (
                                    <div className="mb-4 p-4 bg-slate-900/50 rounded-lg text-sm text-slate-300 border-l-2 border-emerald-500">
                                        <p className="flex gap-2"><Bot className="w-4 h-4 mt-0.5 text-emerald-500" /> {item.analysis}</p>
                                    </div>
                                )}

                                <div className="flex gap-3 mt-4">
                                    <button
                                        onClick={() => analyzeItem(item)}
                                        disabled={item.status === ItemStatus.ANALYZING || !!item.analysis}
                                        className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-2 rounded-lg font-medium transition-colors text-sm flex items-center justify-center gap-2"
                                    >
                                        {item.status === ItemStatus.ANALYZING ? <Loader2 className="w-4 h-4 animate-spin" /> : <Activity className="w-4 h-4" />}
                                        {item.analysis ? 'Analyzed' : 'Analyze'}
                                    </button>
                                    <button
                                        onClick={() => buyItem(item)}
                                        className="flex-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border border-blue-600/50 py-2 rounded-lg font-medium transition-colors text-sm flex items-center justify-center gap-2"
                                    >
                                        <CreditCard className="w-4 h-4" />
                                        Buy Now
                                    </button>
                                    {item.aggregatorData?.url && (
                                        <a
                                            href={item.aggregatorData.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex-1 bg-slate-700 hover:bg-slate-600 text-slate-200 py-2 rounded-lg font-medium transition-colors text-sm flex items-center justify-center gap-2"
                                        >
                                            <ArrowRight className="w-4 h-4" />
                                            View Source
                                        </a>
                                    )}
                                    <button
                                        onClick={() => onSell && onSell(item)}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2 rounded-lg font-medium transition-colors text-sm flex items-center justify-center gap-2"
                                    >
                                        <Tags className="w-4 h-4" />
                                        Sell Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
