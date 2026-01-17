import React from 'react';
import { ShieldCheck, Server, Wifi, Cpu, Loader2, PlayCircle } from 'lucide-react';
import { useMarket } from '../context/MarketContext';

export const Settings: React.FC = () => {
    const { healthStatus, isTestingHealth, runDiagnostics } = useMarket();

    return (
        <div className="space-y-6">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-500" />
                    System Diagnostics
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 flex flex-col items-center text-center">
                        <Server className={`w-8 h-8 mb-2 ${healthStatus?.status === 'ONLINE' ? 'text-emerald-500' : 'text-slate-500'}`} />
                        <span className="text-sm text-slate-400 uppercase font-semibold">API Connection</span>
                        <span className={`text-lg font-bold mt-1 ${healthStatus?.status === 'ONLINE' ? 'text-emerald-400' : healthStatus?.status === 'OFFLINE' ? 'text-rose-400' : 'text-white'}`}>
                            {healthStatus?.status || 'Unknown'}
                        </span>
                    </div>
                    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 flex flex-col items-center text-center">
                        <Wifi className={`w-8 h-8 mb-2 ${healthStatus?.latency && healthStatus.latency < 500 ? 'text-emerald-500' : 'text-slate-500'}`} />
                        <span className="text-sm text-slate-400 uppercase font-semibold">Latency</span>
                        <span className="text-lg font-bold mt-1 text-white">
                            {healthStatus?.latency ? `${healthStatus.latency}ms` : '-'}
                        </span>
                    </div>
                    <div className="bg-slate-900 p-4 rounded-lg border border-slate-700 flex flex-col items-center text-center">
                        <Cpu className="w-8 h-8 mb-2 text-blue-500" />
                        <span className="text-sm text-slate-400 uppercase font-semibold">Model</span>
                        <span className="text-lg font-bold mt-1 text-white">
                            Gemini 1.5 Flash
                        </span>
                    </div>
                </div>

                <div className="bg-slate-900/50 rounded-lg p-4 mb-6 font-mono text-sm text-slate-300 border border-slate-800 h-32 overflow-y-auto">
                    <p className="text-emerald-500">$ system check --init</p>
                    {isTestingHealth && <p className="text-yellow-500 animate-pulse">{'>'} Pinging Gemini Neural Network...</p>}
                    {healthStatus && (
                        <>
                            <p>{'>'} Response received.</p>
                            <p className={healthStatus.status === 'ONLINE' ? 'text-emerald-400' : 'text-rose-400'}>
                                {'>'} {healthStatus.message}
                            </p>
                        </>
                    )}
                </div>

                <button
                    onClick={runDiagnostics}
                    disabled={isTestingHealth}
                    className="w-full bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                    {isTestingHealth ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlayCircle className="w-5 h-5" />}
                    {isTestingHealth ? 'Running Diagnostics...' : 'Run System Diagnostics'}
                </button>
            </div>
        </div>
    );
};
