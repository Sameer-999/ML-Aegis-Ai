import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Shield, 
  Settings, 
  Terminal, 
  Play, 
  Square, 
  RefreshCw,
  ChevronRight,
  AlertCircle,
  History,
  BarChart3,
  Cpu
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { cn } from '@/src/lib/utils';
import { getTradingAdvice } from '@/src/lib/gemini';

// --- Types ---
interface MarketData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface Trade {
  id: string;
  time: number;
  action: 'BUY' | 'SELL';
  symbol: string;
  volume: number;
  openPrice: number;
  closePrice?: number;
  sl: number;
  tp: number;
  status: 'OPEN' | 'CLOSED';
  profit: number;
}

interface AgentState {
  isRunning: boolean;
  balance: number;
  equity: number;
  activeTrades: Trade[];
  history: Trade[];
  marketData: MarketData[];
  logs: string[];
}

// --- Components ---

const StatCard = ({ title, value, icon: Icon, trend, color }: any) => (
  <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
    <div className="flex justify-between items-start mb-2">
      <span className="text-zinc-400 text-sm font-medium">{title}</span>
      <div className={cn("p-2 rounded-lg bg-opacity-10", color)}>
        <Icon className={cn("w-4 h-4", color.replace('bg-', 'text-'))} />
      </div>
    </div>
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-bold text-white">{value}</span>
      {trend && (
        <span className={cn("text-xs font-medium", trend > 0 ? "text-emerald-400" : "text-rose-400")}>
          {trend > 0 ? '+' : ''}{trend}%
        </span>
      )}
    </div>
  </div>
);

export default function App() {
  const [state, setState] = useState<AgentState>({
    isRunning: false,
    balance: 10000,
    equity: 10000,
    activeTrades: [],
    history: [],
    marketData: [],
    logs: ["System initialized. Waiting for connection..."]
  });

  const [activeTab, setActiveTab] = useState<'dashboard' | 'logs' | 'settings'>('dashboard');

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/status');
        const data = await res.json();
        setState(prev => ({
          ...prev,
          balance: data.balance,
          equity: data.equity,
          activeTrades: data.activeTrades,
          history: data.history,
          marketData: data.marketData
        }));
      } catch (err) {
        console.error("Failed to fetch status", err);
      }
    };
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const addLog = (msg: string) => {
    setState(prev => ({
      ...prev,
      logs: [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.logs].slice(0, 100)
    }));
  };

  const toggleAgent = () => {
    setState(prev => ({ ...prev, isRunning: !prev.isRunning }));
    addLog(state.isRunning ? "Agent stopped." : "Agent started. Analyzing market patterns...");
  };

  // Simulated Trading Loop
  useEffect(() => {
    if (!state.isRunning) return;

    const tradingLogic = async () => {
      // 1. Get AI Advice
      addLog("Analyzing current market state with Gemini...");
      const advice = await getTradingAdvice(state.marketData.slice(-10), state.history.slice(-5));
      
      if (advice.action !== 'HOLD' && advice.confidence > 0.7) {
        addLog(`AI Signal: ${advice.action} at ${state.marketData[state.marketData.length - 1].close} (${advice.reason})`);
        
        // 2. Execute Trade (Mock)
        const res = await fetch('/api/trade', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: advice.action,
            symbol: "EURUSD",
            volume: 0.1,
            price: state.marketData[state.marketData.length - 1].close,
            sl: advice.stopLoss,
            tp: advice.takeProfit
          })
        });
        const newTrade = await res.json();
        setState(prev => ({
          ...prev,
          activeTrades: [...prev.activeTrades, newTrade]
        }));
        addLog(`Trade executed: ${advice.action} 0.1 lots EURUSD`);
      } else {
        addLog(`No clear signal. Confidence: ${Math.round(advice.confidence * 100)}%`);
      }
    };

    const interval = setInterval(tradingLogic, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, [state.isRunning, state.marketData]);

  const winRate = useMemo(() => {
    if (state.history.length === 0) return 0;
    const wins = state.history.filter(t => t.profit > 0).length;
    return Math.round((wins / state.history.length) * 100);
  }, [state.history]);

  return (
    <div className="min-h-screen bg-black text-zinc-300 font-sans selection:bg-emerald-500/30">
      {/* Sidebar */}
      <div className="fixed left-0 top-0 bottom-0 w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col">
        <div className="p-6 border-b border-zinc-800 flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Shield className="text-black w-5 h-5" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">AEGIS AI</span>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'dashboard' ? "bg-zinc-900 text-white" : "hover:bg-zinc-900/50"
            )}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="font-medium">Dashboard</span>
          </button>
          <button 
            onClick={() => setActiveTab('logs')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'logs' ? "bg-zinc-900 text-white" : "hover:bg-zinc-900/50"
            )}
          >
            <Terminal className="w-5 h-5" />
            <span className="font-medium">Live Logs</span>
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all",
              activeTab === 'settings' ? "bg-zinc-900 text-white" : "hover:bg-zinc-900/50"
            )}
          >
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </button>
        </nav>

        <div className="p-4 border-t border-zinc-800">
          <div className="bg-zinc-900/50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Agent Status</span>
              <div className={cn("w-2 h-2 rounded-full animate-pulse", state.isRunning ? "bg-emerald-500" : "bg-rose-500")} />
            </div>
            <button 
              onClick={toggleAgent}
              className={cn(
                "w-full py-2 rounded-lg font-bold flex items-center justify-center gap-2 transition-all",
                state.isRunning 
                  ? "bg-rose-500/10 text-rose-500 hover:bg-rose-500/20" 
                  : "bg-emerald-500 text-black hover:bg-emerald-400"
              )}
            >
              {state.isRunning ? <Square className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
              {state.isRunning ? "Stop Agent" : "Start Agent"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="pl-64 flex flex-col min-h-screen">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 bg-black/50 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-8">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-500" />
              <span className="text-sm font-medium text-zinc-400">Market: <span className="text-white">EURUSD</span></span>
            </div>
            <div className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-blue-500" />
              <span className="text-sm font-medium text-zinc-400">Model: <span className="text-white">Gemini 3 Flash</span></span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-xs text-zinc-500 font-medium">Account Balance</div>
              <div className="text-sm font-bold text-white">${state.balance.toLocaleString()}</div>
            </div>
            <button className="p-2 hover:bg-zinc-900 rounded-lg transition-colors">
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="p-8 flex-1 overflow-auto">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Balance" value={`$${state.balance.toFixed(2)}`} icon={TrendingUp} color="bg-emerald-500" trend={2.4} />
                <StatCard title="Equity" value={`$${state.equity.toFixed(2)}`} icon={Activity} color="bg-blue-500" />
                <StatCard title="Win Rate" value={`${winRate}%`} icon={TrendingUp} color="bg-purple-500" />
                <StatCard title="Active Trades" value={state.activeTrades.length} icon={ChevronRight} color="bg-orange-500" />
              </div>

              {/* Chart Section */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-white">Market Analysis</h3>
                    <div className="flex gap-2">
                      {['1M', '5M', '15M', '1H'].map(tf => (
                        <button key={tf} className="px-3 py-1 text-xs font-bold rounded-md bg-zinc-900 hover:bg-zinc-800 transition-colors">
                          {tf}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={state.marketData}>
                        <defs>
                          <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                        <XAxis 
                          dataKey="time" 
                          tickFormatter={(t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          stroke="#52525b"
                          fontSize={12}
                        />
                        <YAxis 
                          domain={['auto', 'auto']} 
                          stroke="#52525b"
                          fontSize={12}
                          tickFormatter={(v) => v.toFixed(4)}
                        />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px' }}
                          itemStyle={{ color: '#10b981' }}
                        />
                        <Area type="monotone" dataKey="close" stroke="#10b981" fillOpacity={1} fill="url(#colorPrice)" strokeWidth={2} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6">
                  <h3 className="text-lg font-bold text-white mb-6">Active Positions</h3>
                  <div className="space-y-4">
                    {state.activeTrades.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
                        <Activity className="w-12 h-12 mb-4 opacity-20" />
                        <p className="text-sm">No active positions</p>
                      </div>
                    ) : (
                      state.activeTrades.map(trade => (
                        <div key={trade.id} className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-xl">
                          <div className="flex justify-between items-center mb-2">
                            <div className="flex items-center gap-2">
                              <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold", trade.action === 'BUY' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500")}>
                                {trade.action}
                              </span>
                              <span className="text-sm font-bold text-white">{trade.symbol}</span>
                            </div>
                            <span className={cn("text-sm font-bold", trade.profit >= 0 ? "text-emerald-400" : "text-rose-400")}>
                              {trade.profit >= 0 ? '+' : ''}${trade.profit.toFixed(2)}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[10px] text-zinc-500 font-medium">
                            <div>Open: {trade.openPrice.toFixed(4)}</div>
                            <div>Vol: {trade.volume}</div>
                            <div>SL: {trade.sl.toFixed(4)}</div>
                            <div>TP: {trade.tp.toFixed(4)}</div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* History Table */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-zinc-800 flex items-center justify-between">
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <History className="w-5 h-5 text-zinc-500" />
                    Trade History
                  </h3>
                  <button className="text-xs font-bold text-emerald-500 hover:text-emerald-400">Export CSV</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-zinc-900/50 text-zinc-500 text-xs uppercase tracking-wider">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Time</th>
                        <th className="px-6 py-4 font-semibold">Symbol</th>
                        <th className="px-6 py-4 font-semibold">Action</th>
                        <th className="px-6 py-4 font-semibold">Open</th>
                        <th className="px-6 py-4 font-semibold">Close</th>
                        <th className="px-6 py-4 font-semibold">Profit</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {state.history.map(trade => (
                        <tr key={trade.id} className="hover:bg-zinc-900/30 transition-colors">
                          <td className="px-6 py-4 text-sm">{new Date(trade.time).toLocaleTimeString()}</td>
                          <td className="px-6 py-4 text-sm font-bold text-white">{trade.symbol}</td>
                          <td className="px-6 py-4">
                            <span className={cn("px-2 py-0.5 rounded text-[10px] font-bold", trade.action === 'BUY' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500")}>
                              {trade.action}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">{trade.openPrice.toFixed(4)}</td>
                          <td className="px-6 py-4 text-sm">{trade.closePrice?.toFixed(4)}</td>
                          <td className={cn("px-6 py-4 text-sm font-bold", trade.profit >= 0 ? "text-emerald-400" : "text-rose-400")}>
                            {trade.profit >= 0 ? '+' : ''}${trade.profit.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 h-[calc(100vh-12rem)] flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white">System Logs</h3>
                <button 
                  onClick={() => setState(prev => ({ ...prev, logs: [] }))}
                  className="text-xs font-bold text-zinc-500 hover:text-white"
                >
                  Clear Logs
                </button>
              </div>
              <div className="flex-1 overflow-auto font-mono text-sm space-y-1 scrollbar-hide">
                {state.logs.map((log, i) => (
                  <div key={i} className={cn(
                    "py-1 px-2 rounded",
                    log.includes('Signal') ? "text-emerald-400 bg-emerald-400/5" : 
                    log.includes('Error') ? "text-rose-400 bg-rose-400/5" : "text-zinc-400"
                  )}>
                    {log}
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl space-y-8">
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-8">
                <h3 className="text-xl font-bold text-white mb-6">Agent Configuration</h3>
                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-400">Risk per Trade (%)</label>
                      <input type="number" defaultValue="1" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-zinc-400">Max Drawdown (%)</label>
                      <input type="number" defaultValue="10" className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-zinc-400">Trading Strategy</label>
                    <select className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50">
                      <option>Reinforcement Learning (PPO)</option>
                      <option>Trend Following (EMA Cross)</option>
                      <option>Mean Reversion (RSI)</option>
                    </select>
                  </div>
                  <div className="pt-4">
                    <button className="w-full bg-emerald-500 text-black font-bold py-4 rounded-xl hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20">
                      Save Configuration
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-blue-500" />
                  </div>
                  <h3 className="text-xl font-bold text-white">MT5 Bridge Setup</h3>
                </div>
                <p className="text-zinc-400 text-sm mb-6 leading-relaxed">
                  To connect this agent to your live MT5 terminal, download the bridge script and run it on your Windows machine where MT5 is installed.
                </p>
                <div className="bg-zinc-900 rounded-xl p-4 font-mono text-xs text-zinc-500 mb-6">
                  pip install MetaTrader5 requests pandas
                </div>
                <button className="w-full bg-zinc-800 text-white font-bold py-4 rounded-xl hover:bg-zinc-700 transition-all">
                  Download Bridge Script (Python)
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
