
import React from 'react';
import { LogEntry } from '../types';

interface HistoryViewProps {
  entries: LogEntry[];
  onBack: () => void;
  onClear: () => void;
  onDeleteEntry: (id: string) => void;
  onEditEntry: (entry: LogEntry) => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ entries, onBack, onClear, onDeleteEntry, onEditEntry }) => {
  const totalCalories = entries.reduce((sum, entry) => sum + entry.totalCalories, 0);

  const getTypeIcon = (type: LogEntry['type']) => {
    switch(type) {
      case 'IMAGE':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
          </svg>
        );
      case 'AUDIO':
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m8 0h-8m4-29a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
      default:
        return (
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
          </svg>
        );
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="flex items-center justify-between mb-4">
        <button 
          onClick={onBack} 
          className="text-slate-500 flex items-center text-sm font-bold p-3 hover:bg-slate-100 rounded-xl transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          Voltar
        </button>
        <button 
          onClick={onClear} 
          className="bg-rose-50 text-rose-500 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl transition-all hover:bg-rose-100"
        >
          Limpar Dia
        </button>
      </div>

      <div className="bg-emerald-700 text-white p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
        <div className="relative z-10">
          <h2 className="text-emerald-100 text-[10px] font-black uppercase tracking-[0.2em] mb-2">Relatório do Período</h2>
          <div className="text-6xl font-black mb-1">{Math.round(totalCalories)}</div>
          <div className="text-emerald-200 text-sm font-medium">Calorias totais acumuladas</div>
        </div>
        <div className="absolute -bottom-10 -right-10 opacity-10">
           <svg xmlns="http://www.w3.org/2000/svg" className="h-64 w-64" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-slate-900 font-black px-2 text-lg">Histórico de Refeições</h3>
        {entries.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl border border-dashed border-slate-200">
            <p className="text-slate-400 text-sm italic">Nenhuma refeição registrada para esta data.</p>
          </div>
        ) : (
          entries.map((entry) => (
            <div 
              key={entry.id} 
              className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 flex items-center justify-between group transition-all hover:shadow-md"
            >
              <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-2xl ${
                  entry.type === 'IMAGE' ? 'bg-blue-50 text-blue-600' : 
                  entry.type === 'AUDIO' ? 'bg-emerald-50 text-emerald-600' : 
                  'bg-amber-50 text-amber-600'
                }`}>
                  {getTypeIcon(entry.type)}
                </div>
                <div>
                  <div className="font-bold text-slate-800 text-sm truncate max-w-[100px] sm:max-w-[150px]">
                    {entry.items[0]?.name}{entry.items.length > 1 ? ` + ${entry.items.length - 1}` : ''}
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium">
                    {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="text-right mr-3">
                  <div className="text-slate-900 font-black leading-none">{Math.round(entry.totalCalories)}</div>
                  <div className="text-[10px] text-slate-400 uppercase font-black">kcal</div>
                </div>
                
                <button 
                  onClick={() => onEditEntry(entry)}
                  className="p-3 text-slate-300 hover:text-emerald-600 hover:bg-emerald-50 rounded-2xl transition-all active:scale-95"
                  aria-label="Editar"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                </button>

                <button 
                  onClick={() => onDeleteEntry(entry.id)}
                  className="p-3 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-2xl transition-all active:scale-95"
                  aria-label="Excluir"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-4v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryView;
