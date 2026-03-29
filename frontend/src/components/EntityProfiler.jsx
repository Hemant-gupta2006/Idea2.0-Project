import { useEffect, useState } from 'react';
import axios from 'axios';

export default function EntityProfiler({ nodeId, onClose, apiBase }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let intervalId;
    const fetchStats = async () => {
      try {
        const res = await axios.get(`${apiBase}/node/${nodeId}/stats`);
        setStats(res.data);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch node stats", err);
        setLoading(false);
      }
    };

    if (nodeId) {
      setLoading(true);
      fetchStats();
      intervalId = setInterval(fetchStats, 2000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [nodeId, apiBase]);

  if (!nodeId) return null;

  return (
    <div className="absolute top-4 right-4 z-50 w-80 bg-surface-variant/80 backdrop-blur-3xl rounded-[1.5rem] border-[0.5px] border-outline-variant/30 shadow-[0_20px_60px_rgba(0,0,0,0.6)] flex flex-col overflow-hidden animate-slide-in-right">
      {/* Header */}
      <div className="relative p-5 bg-gradient-to-b from-surface to-transparent border-b border-outline-variant/20 flex items-start justify-between">
        <div>
          <div className="text-[0.6rem] font-bold tracking-widest uppercase text-primary-fixed flex items-center gap-2 mb-1">
            <div className="w-1.5 h-1.5 rounded-full bg-primary-fixed shadow-[0_0_8px_rgba(0,251,251,0.8)] animate-pulse"></div>
            Entity Profiler
          </div>
          <h3 className="text-2xl font-bold text-on-surface">Node {nodeId}</h3>
        </div>
        <button 
          onClick={onClose}
          className="text-on-surface-variant hover:text-error transition-colors p-1"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="p-5 flex flex-col gap-4">
        {loading && !stats ? (
          <div className="text-sm text-on-surface-variant animate-pulse flex items-center gap-2">
            <DataSpinIcon /> Scanning Network...
          </div>
        ) : stats ? (
          <>
            <div className="grid grid-cols-2 gap-3">
              <StatBox label="Total Inflow" value={`$${stats.totalInflow}`} valueColor="text-primary-fixed" />
              <StatBox label="Total Outflow" value={`$${stats.totalOutflow}`} valueColor="text-secondary-fixed" />
              <StatBox label="Net Position" value={`$${Math.abs(stats.netPosition)}`} suffix={stats.netPosition >= 0 ? ' CR' : ' DR'} />
              <StatBox label="Connections" value={stats.degree} />
            </div>

            {stats.alerts.length > 0 && (
              <div className="mt-2 bg-error-container/20 border border-error/30 rounded-xl p-4">
                <h4 className="text-[0.6rem] font-bold tracking-widest uppercase text-error mb-2 flex items-center gap-1.5">
                  <WarningIcon />
                  Active Threats
                </h4>
                <div className="flex flex-col gap-2">
                  {stats.alerts.map((a, i) => (
                    <div key={i} className="text-xs text-on-surface bg-error/10 p-2 rounded-md">
                      <strong className="block text-error">{a.type}</strong>
                      <span className="text-on-surface-variant">{a.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="text-sm text-on-surface-variant">Entity data unavailable.</div>
        )}
      </div>

      {/* Luminous bottom edge */}
      <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-primary-fixed/50 to-transparent"></div>
    </div>
  );
}

function StatBox({ label, value, valueColor = "text-on-surface", suffix = "" }) {
  return (
    <div className="bg-surface/50 rounded-xl p-3 border border-outline-variant/10">
      <div className="text-[0.6rem] uppercase tracking-wider text-on-surface-variant mb-1">{label}</div>
      <div className={`text-lg font-bold ${valueColor}`}>
        {value}
        {suffix && <span className="text-xs text-on-surface-variant ml-1">{suffix}</span>}
      </div>
    </div>
  );
}

function DataSpinIcon() {
  return (
    <svg className="w-4 h-4 animate-spin text-primary-fixed" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
  );
}

function WarningIcon() {
  return (
    <svg className="w-3 h-3 text-error" fill="currentColor" viewBox="0 0 20 20">
      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
    </svg>
  );
}
