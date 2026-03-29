import { ShieldCheck, TriangleAlert } from 'lucide-react';

export default function AlertPanel({ alerts }) {
  if (!alerts || alerts.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-on-surface-variant opacity-60 py-12">
        <ShieldCheck size={48} className="mb-4 text-primary-dim/50" />
        <p className="font-bold tracking-widest text-primary-dim uppercase text-sm">Systems Nominal</p>
        <p className="text-xs mt-2 uppercase tracking-wide">No anomalies detected in data stream</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {alerts.map((alert) => (
        <div key={alert.id} className="group flex flex-col gap-3 relative overflow-hidden transition-colors hover:bg-surface-bright p-5 rounded-2xl bg-secondary-container/10 border-[0.5px] border-outline-variant/20 shadow-[0_10px_30px_rgba(254,0,254,0.05)]">
          
          <div className="absolute top-0 left-0 w-1 h-full bg-secondary-container shadow-[0_0_10px_rgba(254,0,254,0.8)] opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

          <div className="flex items-start justify-between gap-4 relative z-10 w-full">
            <div className="flex items-center gap-3">
              <TriangleAlert className="text-secondary-container drop-shadow-[0_0_8px_rgba(254,0,254,0.5)]" size={20} />
              <h3 className="font-bold text-secondary-container tracking-widest text-sm uppercase">
                Critical Anomaly <span className="text-on-surface ml-2 opacity-80">// {alert.type}</span>
              </h3>
            </div>
            <div className="text-[10px] text-on-surface-variant font-mono tracking-widest uppercase relative top-1">
              [ {new Date(alert.time).toLocaleTimeString()} ]
            </div>
          </div>
          
          <p className="text-on-surface text-sm relative z-10 font-medium leading-relaxed">
            {alert.message}
          </p>
          
          <div className="bg-surface-lowest/50 rounded-xl p-4 relative z-10 border border-outline-variant/10">
            <ul className="text-on-surface-variant text-xs list-disc pl-5 space-y-2 font-mono tracking-tight">
              {alert.reasons.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      ))}
    </div>
  );
}

