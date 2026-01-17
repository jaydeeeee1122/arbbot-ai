import React, { useState, useEffect } from 'react';
import { Bot, X, Loader2, Tags } from 'lucide-react';
import { Opportunity, ListingDraft } from '../types';
import { useMarket } from '../context/MarketContext';

interface ListingGeneratorModalProps {
    item: Opportunity | null;
    isOpen: boolean;
    onClose: () => void;
}

export const ListingGeneratorModal: React.FC<ListingGeneratorModalProps> = ({ item, isOpen, onClose }) => {
    const { listDraftItem, publishListing } = useMarket();

    const [isGenerating, setIsGenerating] = useState(false);
    const [draft, setDraft] = useState<ListingDraft | null>(null);

    useEffect(() => {
        if (isOpen && item) {
            generateDraft();
        } else {
            setDraft(null); // Reset on close
        }
    }, [isOpen, item]);

    const generateDraft = async () => {
        if (!item) return;
        setIsGenerating(true);
        const newDraft = await listDraftItem(item);
        setDraft(newDraft);
        setIsGenerating(false);
    };

    const handlePublish = () => {
        if (!item || !draft) return;
        publishListing(item, draft);
        onClose();
    };

    if (!isOpen || !item) return null;

    return (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
                <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                    <h3 className="text-xl font-bold flex items-center gap-2">
                        <Bot className="w-6 h-6 text-emerald-500" />
                        AI Auto-Listing Generator ({item.region})
                    </h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {isGenerating ? (
                        <div className="py-20 flex flex-col items-center text-slate-400">
                            <Loader2 className="w-12 h-12 animate-spin text-emerald-500 mb-4" />
                            <p>Analyzing market & writing converting copy...</p>
                        </div>
                    ) : draft ? (
                        <>
                            <div>
                                <label className="block text-xs uppercase text-slate-500 font-semibold mb-2">Listing Title</label>
                                <input
                                    type="text"
                                    value={draft.title}
                                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs uppercase text-slate-500 font-semibold mb-2">Buy Price</label>
                                    <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 text-slate-400 font-mono">
                                        {item.currency}{item.buyPrice}
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs uppercase text-emerald-500 font-semibold mb-2">Target Selling Price</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 font-mono font-bold">{item.currency}</span>
                                        <input
                                            type="number"
                                            value={draft.price}
                                            onChange={(e) => setDraft({ ...draft, price: parseFloat(e.target.value) })}
                                            className="w-full bg-slate-800 border border-emerald-500/50 rounded-lg pl-8 pr-3 py-3 text-emerald-400 font-bold font-mono focus:ring-2 focus:ring-emerald-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs uppercase text-slate-500 font-semibold mb-2">Description</label>
                                <textarea
                                    rows={6}
                                    value={draft.description}
                                    onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                                    className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-300 focus:ring-2 focus:ring-emerald-500 text-sm leading-relaxed"
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-xs uppercase text-slate-500 font-semibold mb-2">Duration</label>
                                    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-300 text-sm">{draft.duration}</div>
                                </div>
                                <div>
                                    <label className="block text-xs uppercase text-slate-500 font-semibold mb-2">Shipping</label>
                                    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-300 text-sm">{draft.shippingProfile}</div>
                                </div>
                                <div>
                                    <label className="block text-xs uppercase text-slate-500 font-semibold mb-2">Return Policy</label>
                                    <div className="bg-slate-800 border border-slate-700 rounded-lg p-3 text-slate-300 text-sm">{draft.returnPolicy}</div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs uppercase text-slate-500 font-semibold mb-2">Tags</label>
                                <div className="flex flex-wrap gap-2">
                                    {draft.tags.map((tag, i) => (
                                        <span key={i} className="bg-emerald-500/10 text-emerald-400 text-xs px-2 py-1 rounded border border-emerald-500/20">#{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-10 text-rose-400">
                            Failed to generate draft. Please try again.
                        </div>
                    )}
                </div>

                <div className="p-6 border-t border-slate-800 bg-slate-900/50 flex justify-end gap-3 rounded-b-2xl">
                    <button onClick={onClose} className="px-4 py-2 hover:bg-slate-800 rounded-lg transition-colors font-medium">
                        Cancel
                    </button>
                    <button
                        onClick={handlePublish}
                        disabled={!draft}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_20px_rgba(16,185,129,0.5)] transition-all"
                    >
                        <Tags className="w-4 h-4" />
                        Publish Listing Live
                    </button>
                </div>
            </div>
        </div>
    );
};
