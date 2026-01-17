import React from 'react';
import { Check, Crown, Zap, Shield, Bot, Rocket } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CONFIG } from '../config';

export const SubscriptionPage = () => {
    const { user, upgradeToPro, openAuthModal } = useAuth();
    const isPro = user?.tier === CONFIG.TIERS.PRO;

    return (
        <div className="space-y-8 pb-10">
            <div className="text-center py-10">
                <h2 className="text-4xl font-bold bg-gradient-to-r from-emerald-400 to-blue-500 bg-clip-text text-transparent mb-4">
                    Scale Your Profits with ArbBot PRO
                </h2>
                <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                    Unlock 24/7 automated market scanning, real-time advanced arbitrage, and guaranteed access to high-margin opportunities.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
                {/* FREE TIER */}
                <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-8 relative flex flex-col">
                    <div className="mb-6">
                        <h3 className="text-xl font-bold text-white mb-2">Starter</h3>
                        <div className="flex items-baseline gap-1">
                            <span className="text-3xl font-bold font-mono">$0</span>
                            <span className="text-slate-500">/month</span>
                        </div>
                        <p className="text-slate-400 mt-4 text-sm">Perfect for testing the waters and learning manual arbitrage.</p>
                    </div>

                    <div className="space-y-4 flex-1 mb-8">
                        <FeatureItem text="5 Manual Scans per day" />
                        <FeatureItem text="Basic Market Data (Simulated)" />
                        <FeatureItem text="Manual Watchlist (10 items)" />
                        <FeatureItem text="Standard Profit Margins" />
                        <FeatureItem text="Community Support" />
                    </div>

                    <button className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-xl font-bold transition-colors cursor-default">
                        Current Plan
                    </button>
                </div>

                {/* PRO TIER */}
                <div className="bg-slate-900 border border-emerald-500 rounded-2xl p-8 relative flex flex-col shadow-2xl shadow-emerald-900/20 transform md:-translate-y-4">
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-emerald-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide flex items-center gap-2">
                        <Crown className="w-3 h-3" /> Most Popular
                    </div>

                    <div className="mb-6">
                        <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                            ArbBot PRO <Zap className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                        </h3>
                        <div className="flex items-baseline gap-1">
                            <span className="text-5xl font-bold font-mono text-emerald-400">$49</span>
                            <span className="text-slate-400">/month</span>
                        </div>
                        <p className="text-slate-400 mt-4 text-sm">Automate your income. Designed for serious sellers targeting £100+ daily profit.</p>
                    </div>

                    <div className="space-y-4 flex-1 mb-8">
                        <FeatureItem text="Unlimited 24/7 Auto-Scanning" highlighted />
                        <FeatureItem text="Real-Time Price Updates & Alerts" highlighted />
                        <FeatureItem text="Auto-Buy & Auto-List Logic" highlighted />
                        <FeatureItem text="High-Margin Filters (>30% ROI)" highlighted />
                        <FeatureItem text="Priority Shipping Advice AI" />
                        <FeatureItem text="Dedicated Account Manager" />
                    </div>

                    <button
                        onClick={() => {
                            if (!user) {
                                openAuthModal();
                            } else {
                                upgradeToPro();
                            }
                        }}
                        disabled={isPro}
                        className={`w-full py-4 rounded-xl font-bold transition-all transform active:scale-95 flex items-center justify-center gap-2 ${isPro
                            ? 'bg-emerald-900/50 text-emerald-500 border border-emerald-500/50 cursor-default'
                            : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40'
                            }`}
                    >
                        {isPro ? (
                            <>
                                <Check className="w-5 h-5" /> Active Plan
                            </>
                        ) : (
                            <>
                                <Rocket className="w-4 h-4" /> Upgrade to PRO
                            </>
                        )}
                    </button>
                    {!isPro && <p className="text-center text-xs text-slate-500 mt-3">7-day money-back guarantee. Cancel anytime.</p>}
                </div>
            </div>

            {/* TRUST SECTION */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-16 text-center">
                <div className="p-4">
                    <Shield className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                    <h4 className="font-bold text-white">Secure Payments</h4>
                    <p className="text-sm text-slate-400">Encrypted transactions via Stripe.</p>
                </div>
                <div className="p-4">
                    <Bot className="w-8 h-8 mx-auto text-blue-500 mb-2" />
                    <h4 className="font-bold text-white">Advanced AI</h4>
                    <p className="text-sm text-slate-400">Powered by Google Gemini 1.5.</p>
                </div>
                <div className="p-4">
                    <Zap className="w-8 h-8 mx-auto text-yellow-400 mb-2" />
                    <h4 className="font-bold text-white">Fast Execution</h4>
                    <p className="text-sm text-slate-400">Low-latency market analysis.</p>
                </div>
            </div>
        </div>
    );
};

const FeatureItem = ({ text, highlighted = false }: { text: string, highlighted?: boolean }) => (
    <div className="flex items-center gap-3">
        <div className={`rounded-full p-1 ${highlighted ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-400'}`}>
            <Check className="w-3 h-3" />
        </div>
        <span className={highlighted ? 'text-white font-medium' : 'text-slate-300 text-sm'}>{text}</span>
    </div>
);
