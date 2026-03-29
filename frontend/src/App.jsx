import { useEffect, useState } from 'react';
import axios from 'axios';
import GraphView from './components/GraphView';
import TransactionTable from './components/TransactionTable';
import AlertPanel from './components/AlertPanel';
import AddTransactionForm from './components/AddTransactionForm';
import EntityProfiler from './components/EntityProfiler';

const API_BASE = 'http://localhost:3001';

export default function App() {
  const [data, setData] = useState({ nodes: [], links: [], transactions: [], alerts: [] });
  const [selectedNodeId, setSelectedNodeId] = useState(null);
  const [kpis, setKpis] = useState({ totalTransactions: 0, fraudCount: 0, fraudRate: '0.0%' });
  
  const fetchData = async () => {
    try {
      const res = await axios.get(`${API_BASE}/data`);
      setData(res.data);
      const resKpi = await axios.get(`${API_BASE}/kpi`);
      setKpis(resKpi.data);
    } catch (err) {
      console.error("Failed to fetch data:", err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-background text-on-surface p-6 flex flex-col gap-8 selection:bg-primary-dim/30 font-inter">
      {/* HEADER */}
      <header className="flex flex-col items-center mb-2 mt-4 relative">
        <h1 className="text-[3.5rem] font-bold tracking-tight uppercase bg-clip-text text-transparent bg-gradient-to-br from-primary to-primary-dim drop-shadow-[0_0_40px_rgba(0,221,221,0.2)]">
          AegisGraph
        </h1>
        <p className="text-on-surface-variant font-medium tracking-wide text-xs uppercase mt-2 text-center max-w-3xl">
          Real-Time Graphic Network Analysis // Sentinel System Online
        </p>

        {/* TOP LEVEL KPIs */}
        <div className="flex items-center justify-center gap-6 mt-6 w-full max-w-2xl">
          <div className="bg-surface/60 backdrop-blur-md rounded-xl px-4 py-2 flex items-center gap-3 border border-outline-variant/20 shadow-[0_4px_20px_rgba(0,0,0,0.3)] min-w-[140px]">
            <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></div>
            <div>
              <div className="text-[0.55rem] uppercase tracking-widest text-on-surface-variant">Total Tx</div>
              <div className="text-lg font-bold text-on-surface leading-tight">{kpis.totalTransactions}</div>
            </div>
          </div>
          
          <div className="bg-surface/60 backdrop-blur-md rounded-xl px-4 py-2 flex items-center gap-3 border border-outline-variant/20 shadow-[0_4px_20px_rgba(0,0,0,0.3)] min-w-[140px]">
             <div className="w-1.5 h-1.5 rounded-full bg-error mb-auto mt-[0.6rem]"></div>
            <div>
              <div className="text-[0.55rem] uppercase tracking-widest text-error">Fraud Detections</div>
              <div className="text-lg font-bold text-error leading-tight">{kpis.fraudCount}</div>
            </div>
          </div>

          <div className="bg-surface/60 backdrop-blur-md rounded-xl px-4 py-2 flex items-center gap-3 border border-outline-variant/20 shadow-[0_4px_20px_rgba(0,0,0,0.3)] min-w-[140px]">
             <div className="text-primary-fixed font-bold text-xl ml-1">{kpis.fraudRate}</div>
            <div>
              <div className="text-[0.55rem] uppercase tracking-widest text-on-surface-variant">Threat Rate</div>
            </div>
          </div>
        </div>
      </header>

      {/* TOP SECTION: MAIN WORKSPACE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[650px] relative z-10 w-full max-w-screen-2xl mx-auto">
        
        {/* LEFT: GRAPH WORKSPACE */}
        <div className="lg:col-span-2 relative bg-surface rounded-[1.5rem] overflow-hidden shadow-[0_10px_40px_rgba(0,0,0,0.5)] flex flex-col group transition-all duration-300">
          <div className="absolute top-6 left-6 z-10 font-bold text-[0.7rem] uppercase tracking-widest text-primary-fixed bg-surface-lowest/70 backdrop-blur-xl px-4 py-2 rounded-full border-[0.5px] border-outline-variant/30 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary-fixed shadow-[0_0_8px_rgba(0,251,251,0.8)] animate-pulse"></div>
            Network Topology
          </div>
          <div className="flex-1 w-full h-full relative" style={{ cursor: 'grab' }}>
            <GraphView data={{ nodes: data.nodes, links: data.links }} onNodeClick={setSelectedNodeId} />
          </div>
          {/* Entity Profiler Overlay */}
          <EntityProfiler nodeId={selectedNodeId} onClose={() => setSelectedNodeId(null)} apiBase={API_BASE} />
          {/* subtle glow overlap */}
          <div className="absolute inset-0 pointer-events-none rounded-[1.5rem] shadow-[inset_0_0_120px_rgba(0,221,221,0.03)]" />
        </div>

        {/* RIGHT: COMMAND & CONTROL MODULES */}
        <div className="flex flex-col gap-6 h-[650px]">
          {/* Add Form */}
          <div className="bg-surface-variant/60 backdrop-blur-[24px] rounded-[1.5rem] p-6 shadow-[0_16px_40px_rgba(0,0,0,0.5)] shrink-0 transition-colors hover:bg-surface-variant/[0.8] relative overflow-hidden group">
            {/* Soft luminous top edge */}
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-primary-fixed/30 to-transparent"></div>
            <h2 className="text-sm font-bold tracking-widest uppercase mb-5 text-on-surface flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-on-surface"></span> Data Insertion
            </h2>
            <AddTransactionForm onAdd={fetchData} apiBase={API_BASE} />
          </div>

          {/* Alerts Panel */}
          <div className="bg-surface rounded-[1.5rem] p-6 flex-1 flex flex-col overflow-hidden relative shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
            <h2 className="text-sm font-bold tracking-widest uppercase mb-5 text-secondary-container flex items-center gap-2 shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary-container shadow-[0_0_8px_rgba(254,0,254,0.6)] animate-pulse"></span> Intelligence Alerts
            </h2>
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
               <AlertPanel alerts={data.alerts} />
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM SECTION: LEDGER */}
      <div className="bg-surface rounded-[1.5rem] p-6 w-full max-w-screen-2xl mx-auto overflow-x-auto relative mb-12 shadow-[0_16px_40px_rgba(0,0,0,0.5)]">
        <h2 className="text-sm font-bold tracking-widest uppercase mb-6 text-on-surface flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-on-surface"></span> Global Transaction Ledger
        </h2>
        <TransactionTable transactions={data.transactions} />
      </div>

      {/* Ambient background glow */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vh] bg-surface-tint opacity-[0.02] blur-[150px] pointer-events-none z-[-1]"></div>
    </div>
  );
}
