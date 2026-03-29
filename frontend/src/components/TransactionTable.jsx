import { ShieldCheck, ShieldAlert, ArrowRight, Download } from 'lucide-react';
import { useState } from 'react';

export default function TransactionTable({ transactions }) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      const headers = ['Timestamp', 'From', 'To', 'Amount', 'Status'];
      const csvRows = [headers.join(',')];
      
      transactions.forEach(tx => {
        const time = new Date(tx.time).toISOString();
        const status = tx.isFraud ? 'Anomaly' : 'Verified';
        csvRows.push(`${time},${tx.from},${tx.to},${tx.amount},${status}`);
      });
      
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.setAttribute('href', url);
      a.setAttribute('download', `aegis_ledger_${new Date().toISOString().slice(0,10)}.csv`);
      a.click();
      window.URL.revokeObjectURL(url);
      setIsExporting(false);
    }, 800);
  };

  if (!transactions || transactions.length === 0) {
    return (
      <div className="py-12 text-center text-on-surface-variant font-mono text-sm tracking-widest uppercase opacity-70">
        // Ledger Empty : No Data Streaming
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Table Action Bar */}
      <div className="flex justify-end px-2 sm:absolute sm:top-5 sm:right-6 mb-2 sm:mb-0 z-10">
        <button 
          onClick={handleExport}
          disabled={isExporting}
          className="flex items-center gap-2 bg-on-surface/10 hover:bg-primary-fixed/20 text-on-surface text-[10px] font-bold tracking-widest uppercase px-4 py-2 rounded-lg border border-outline-variant/30 transition-all hover:border-primary-fixed hover:shadow-[0_0_15px_rgba(0,251,251,0.2)] disabled:opacity-50"
        >
          {isExporting ? (
            <div className="w-3 h-3 rounded-full border-2 border-primary-fixed border-t-transparent animate-spin"></div>
          ) : (
            <Download size={14} className="text-primary-dim" />
          )}
          {isExporting ? 'Decrypting...' : 'Export CSV'}
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 px-6 mb-2 text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mt-4 sm:mt-0">
        <div>Timestamp</div>
        <div>Routing Pathway</div>
        <div className="text-right">Transfer Volume</div>
        <div className="text-center">Integrity Status</div>
      </div>
      
      <div className="flex flex-col gap-[8px]">
        {transactions.map((tx, i) => (
          <div key={i} className="group relative grid grid-cols-4 gap-4 items-center px-6 py-4 bg-surface-lowest/50 rounded-xl transition-all duration-300 hover:bg-surface-bright/80 hover:shadow-[0_4px_20px_rgba(0,0,0,0.5)] cursor-default">
            
            {/* Left Accent Bar on Hover */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-0 bg-primary-fixed rounded-full opacity-0 group-hover:opacity-100 group-hover:h-3/4 transition-all duration-300 shadow-[0_0_8px_rgba(0,251,251,0.8)]"></div>
            
            <div className="text-xs text-on-surface-variant font-mono tabular-nums">
              {new Date(tx.time).toISOString().replace('T', ' ').substring(0, 19)}
            </div>
            
            <div className="flex items-center gap-2">
              <span className="bg-surface-high/70 text-on-surface px-2.5 py-1 rounded text-xs font-mono font-medium">{tx.from}</span>
              <ArrowRight size={14} className="text-primary-dim/60" />
              <span className="bg-surface-high/70 text-on-surface px-2.5 py-1 rounded text-xs font-mono font-medium">{tx.to}</span>
            </div>
            
            <div className="text-primary-fixed tabular-nums font-mono text-right text-base font-bold tracking-tight drop-shadow-[0_0_8px_rgba(0,251,251,0.3)]">
              ${tx.amount.toLocaleString()}
            </div>
            
            <div className="flex justify-center">
              {tx.isFraud ? (
                <span className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase bg-secondary-container/10 text-secondary-container">
                  <ShieldAlert size={14} className="drop-shadow-[0_0_4px_rgba(254,0,254,0.6)]" />
                  Anomaly
                </span>
              ) : (
                <span className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold tracking-widest uppercase bg-primary-container/10 text-primary-container">
                  <ShieldCheck size={14} className="drop-shadow-[0_0_4px_rgba(0,251,251,0.6)]" />
                  Verified
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

