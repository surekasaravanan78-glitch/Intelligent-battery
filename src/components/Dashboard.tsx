import React, { useState, useEffect } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, ScatterChart, Scatter, ZAxis, Cell
} from 'recharts';
import { Battery, Thermometer, Zap, Activity, AlertTriangle, ShieldCheck } from 'lucide-react';
import { BatteryReading } from '../types';
import { generateMockData } from '../utils/anomalyDetection';
import { motion, AnimatePresence } from 'motion/react';

export default function Dashboard() {
  const [data, setData] = useState<BatteryReading[]>([]);
  const [isLive, setIsLive] = useState(true);

  useEffect(() => {
    setData(generateMockData(50));
  }, []);

  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      setData(prev => {
        const last = prev[prev.length - 1];
        const lastTime = new Date();
        
        // Generate next point
        let voltage = 3.7 + (Math.random() - 0.5) * 0.2;
        let current = 2.0 + (Math.random() - 0.5) * 1.0;
        let temperature = 25 + (Math.random() - 0.5) * 5;

        let isAnomaly = false;
        if (Math.random() < 0.03) {
           isAnomaly = true;
           temperature += 20;
        }

        const next: BatteryReading = {
          timestamp: lastTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          voltage: parseFloat(voltage.toFixed(2)),
          current: parseFloat(current.toFixed(2)),
          temperature: parseFloat(temperature.toFixed(2)),
          isAnomaly,
          anomalyScore: isAnomaly ? 0.9 : 0.1,
          anomalyType: isAnomaly ? 'Z-Score' : undefined
        };

        return [...prev.slice(1), next];
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [isLive]);

  const latest = data[data.length - 1] || { voltage: 0, current: 0, temperature: 0, isAnomaly: false };
  const anomalies = data.filter(d => d.isAnomaly);

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          title="Voltage" 
          value={`${latest.voltage}V`} 
          icon={<Zap className="text-yellow-500" />} 
          status={latest.voltage > 4.2 || latest.voltage < 3.0 ? 'danger' : 'normal'}
        />
        <StatCard 
          title="Current" 
          value={`${latest.current}A`} 
          icon={<Activity className="text-blue-500" />} 
          status={Math.abs(latest.current) > 10 ? 'warning' : 'normal'}
        />
        <StatCard 
          title="Temperature" 
          value={`${latest.temperature}°C`} 
          icon={<Thermometer className="text-red-500" />} 
          status={latest.temperature > 45 ? 'danger' : 'normal'}
        />
        <StatCard 
          title="System Status" 
          value={latest.isAnomaly ? 'Anomaly Detected' : 'Healthy'} 
          icon={latest.isAnomaly ? <AlertTriangle className="text-red-600" /> : <ShieldCheck className="text-green-500" />} 
          status={latest.isAnomaly ? 'danger' : 'success'}
        />
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            Parameter Monitoring
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="timestamp" hide />
                <YAxis />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Line type="monotone" dataKey="voltage" stroke="#eab308" strokeWidth={2} dot={false} name="Voltage (V)" />
                <Line type="monotone" dataKey="current" stroke="#3b82f6" strokeWidth={2} dot={false} name="Current (A)" />
                <Line type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={2} dot={false} name="Temp (°C)" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            Anomaly Detection (Isolation Forest)
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" dataKey="voltage" name="Voltage" unit="V" domain={[2.5, 5]} />
                <YAxis type="number" dataKey="temperature" name="Temp" unit="°C" domain={[10, 70]} />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Readings" data={data}>
                  {data.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.isAnomaly ? '#ef4444' : '#6366f1'} 
                      r={entry.isAnomaly ? 6 : 4}
                    />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Recent Anomalies</h3>
          <button 
            onClick={() => setIsLive(!isLive)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${isLive ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}
          >
            {isLive ? 'Pause Live Stream' : 'Resume Live Stream'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-slate-500 text-sm border-b border-slate-100">
                <th className="pb-3 font-medium">Timestamp</th>
                <th className="pb-3 font-medium">Type</th>
                <th className="pb-3 font-medium">Parameters (V/A/T)</th>
                <th className="pb-3 font-medium">Severity</th>
                <th className="pb-3 font-medium">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              <AnimatePresence>
                {anomalies.slice(-5).reverse().map((anomaly, i) => (
                  <motion.tr 
                    key={anomaly.timestamp + i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="text-sm"
                  >
                    <td className="py-4 font-mono">{anomaly.timestamp}</td>
                    <td className="py-4">
                      <span className="px-2 py-1 bg-red-50 text-red-600 rounded-md text-xs font-bold">
                        {anomaly.anomalyType || 'Critical Fault'}
                      </span>
                    </td>
                    <td className="py-4">
                      {anomaly.voltage}V / {anomaly.current}A / {anomaly.temperature}°C
                    </td>
                    <td className="py-4">
                      <div className="w-24 bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-red-500 h-full" 
                          style={{ width: `${anomaly.anomalyScore * 100}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-4">
                      <button className="text-indigo-600 hover:underline font-medium">Details</button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {anomalies.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400">
                    No anomalies detected in current session.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, status }: { title: string, value: string, icon: React.ReactNode, status: 'normal' | 'warning' | 'danger' | 'success' }) {
  const statusColors = {
    normal: 'bg-slate-50 border-slate-100',
    warning: 'bg-amber-50 border-amber-100',
    danger: 'bg-red-50 border-red-100',
    success: 'bg-green-50 border-green-100'
  };

  return (
    <div className={`p-4 rounded-2xl border transition-all ${statusColors[status]}`}>
      <div className="flex items-center gap-3 mb-2">
        <div className="p-2 bg-white rounded-xl shadow-sm">
          {icon}
        </div>
        <span className="text-sm font-medium text-slate-600">{title}</span>
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
    </div>
  );
}
