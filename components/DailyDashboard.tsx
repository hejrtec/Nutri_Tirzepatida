
import React from 'react';
import { LogEntry } from '../types';

interface DailyDashboardProps {
  entries: LogEntry[];
  onViewHistory: () => void;
}

const DailyDashboard: React.FC<DailyDashboardProps> = ({ entries, onViewHistory }) => {
  const totals = entries.reduce((acc, entry) => ({
    calories: acc.calories + entry.totalCalories,
    protein: acc.protein + entry.totalProteinG,
    fats: acc.fats + entry.totalFatG,
    weight: acc.weight + entry.totalWeightG,
  }), { calories: 0, protein: 0, fats: 0, weight: 0 });

  return (
    <div className="bg-white p-6 rounded-[32px] shadow-sm border border-slate-100 mb-8 relative overflow-hidden">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-1">Resumo do Período</h3>
          <div className="flex items-baseline space-x-1">
            <span className="text-4xl font-black text-slate-900">{Math.round(totals.calories)}</span>
            <span className="text-slate-400 font-bold text-sm">kcal</span>
          </div>
        </div>
        <button 
          onClick={onViewHistory}
          className="bg-emerald-50 text-emerald-700 px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-100 transition-colors"
        >
          Histórico
        </button>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
          <div className="text-[9px] text-slate-400 font-black uppercase mb-1">Proteínas</div>
          <div className="text-lg font-black text-slate-800">{Math.round(totals.protein)}<span className="text-[10px] font-medium ml-0.5">g</span></div>
        </div>
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
          <div className="text-[9px] text-slate-400 font-black uppercase mb-1">Gorduras</div>
          <div className="text-lg font-black text-slate-800">{Math.round(totals.fats)}<span className="text-[10px] font-medium ml-0.5">g</span></div>
        </div>
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100/50">
          <div className="text-[9px] text-slate-400 font-black uppercase mb-1">Peso Total</div>
          <div className="text-lg font-black text-slate-800">{Math.round(totals.weight)}<span className="text-[10px] font-medium ml-0.5">g</span></div>
        </div>
      </div>
    </div>
  );
};

export default DailyDashboard;