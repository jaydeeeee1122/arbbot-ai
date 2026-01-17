import React from 'react';
import { Truck, PackageCheck, CheckCircle2 } from 'lucide-react';
import { useMarket } from '../context/MarketContext';

export const Shipping: React.FC = () => {
    const { orders, opportunities, generateLabel } = useMarket();

    return (
        <div className="space-y-6">
            {orders.length === 0 && (
                <div className="text-center py-20 text-slate-500">
                    <Truck className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p>No pending orders. Good job clearing the queue!</p>
                </div>
            )}
            {orders.map(order => {
                const opp = opportunities.find(o => o.id === order.opportunityId);
                if (!opp) return null;

                return (
                    <div key={order.id} className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex gap-4">
                                <div className="p-3 bg-amber-500/20 rounded-lg h-fit">
                                    <PackageCheck className="w-6 h-6 text-amber-500" />
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold">Order #{order.id}</h4>
                                    <p className="text-slate-400 text-sm">Item: {opp?.name} ({opp.region})</p>
                                </div>
                            </div>
                            <div className={`px-3 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${order.status === 'IN_TRANSIT' ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700'
                                }`}>
                                {order.status.replace('_', ' ')}
                            </div>
                        </div>

                        <div className="bg-slate-900/50 rounded-lg p-4 mb-6 grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-xs text-slate-500 uppercase block mb-1">Ship To</span>
                                <p className="font-medium">{order.customerName}</p>
                                <p className="text-sm text-slate-400">{order.customerAddress}</p>
                            </div>
                            <div>
                                <span className="text-xs text-slate-500 uppercase block mb-1">Details</span>
                                <p className="font-mono text-slate-200">Cost: {opp.currency}{order.shippingCost.toFixed(2)}</p>
                                {order.trackingNumber && (
                                    <p className="text-sm text-emerald-400 mt-1 flex items-center gap-1">
                                        <Truck className="w-3 h-3" /> {order.trackingNumber}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="flex justify-end gap-3">
                            <button className="px-4 py-2 rounded-lg border border-slate-600 hover:bg-slate-800 text-sm transition-colors">
                                View Details
                            </button>
                            {order.status === 'PENDING' && (
                                <button
                                    onClick={() => generateLabel(order.id)}
                                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors shadow-lg shadow-emerald-900/20"
                                >
                                    Generate Label & Pay
                                </button>
                            )}
                            {order.status === 'LABEL_GENERATED' && (
                                <button className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors flex items-center gap-2">
                                    <Truck className="w-4 h-4" /> Print Label
                                </button>
                            )}
                            {order.status === 'IN_TRANSIT' && (
                                <button className="px-4 py-2 rounded-lg bg-slate-700 text-slate-400 text-sm font-medium cursor-default flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4" /> Shipped
                                </button>
                            )}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};
