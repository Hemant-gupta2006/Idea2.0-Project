import { useState } from 'react';
import axios from 'axios';
import { SendHorizontal } from 'lucide-react';

export default function AddTransactionForm({ onAdd, apiBase }) {
  const [formData, setFormData] = useState({ from: '', to: '', amount: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.from || !formData.to || !formData.amount) return;
    
    setLoading(true);
    try {
      await axios.post(`${apiBase}/transaction`, formData);
      setFormData({ from: '', to: '', amount: '' });
      await onAdd();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 font-inter">
      <div className="flex gap-4">
        <div className="flex-1 relative group">
          <input 
            type="text" 
            placeholder="ORIGIN" 
            className="w-full bg-surface-lowest border border-outline-variant/30 rounded-xl px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-fixed/50 focus:shadow-[0_0_8px_rgba(0,251,251,0.2)] transition-all uppercase tracking-widest font-mono"
            value={formData.from}
            onChange={(e) => setFormData({...formData, from: e.target.value.toUpperCase()})}
            maxLength={5}
            required
          />
        </div>
        <div className="flex-1 relative group">
          <input 
            type="text" 
            placeholder="TARGET" 
            className="w-full bg-surface-lowest border border-outline-variant/30 rounded-xl px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-fixed/50 focus:shadow-[0_0_8px_rgba(0,251,251,0.2)] transition-all uppercase tracking-widest font-mono"
            value={formData.to}
            onChange={(e) => setFormData({...formData, to: e.target.value.toUpperCase()})}
            maxLength={5}
            required
          />
        </div>
      </div>
      
      <div className="relative group">
        <input 
          type="number" 
          placeholder="TRANSFER VOLUME ($)" 
          className="w-full bg-surface-lowest border border-outline-variant/30 rounded-xl px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:outline-none focus:border-primary-fixed/50 focus:shadow-[0_0_8px_rgba(0,251,251,0.2)] transition-all font-mono tracking-widest uppercase"
          value={formData.amount}
          onChange={(e) => setFormData({...formData, amount: e.target.value})}
          required
        />
      </div>
      
      <button 
        type="submit" 
        disabled={loading}
        className="w-full bg-gradient-to-br from-primary to-primary-dim rounded-[1.5rem] py-3.5 mt-2 transition-all flex items-center justify-center gap-3 text-[#002020] font-bold text-sm tracking-widest uppercase shadow-[0_0_15px_rgba(0,221,221,0.15)] hover:shadow-[0_0_30px_rgba(0,221,221,0.4)] disabled:opacity-50"
      >
        <SendHorizontal size={18} />
        {loading ? 'Processing...' : 'Execute Transfer'}
      </button>
    </form>
  )
}

