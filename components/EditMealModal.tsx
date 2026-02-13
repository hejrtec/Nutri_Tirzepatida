
import React, { useState, useEffect, useMemo } from 'react';
import { LogEntry, FoodItem, FoodClassification } from '../types';
import { searchFoodInTaco } from '../services/geminiService';

interface EditMealModalProps {
  entry: LogEntry | null;
  isOpen: boolean;
  onSave: (updatedEntry: LogEntry) => void;
  onClose: () => void;
}

const EditMealModal: React.FC<EditMealModalProps> = ({ entry, isOpen, onSave, onClose }) => {
  const [items, setItems] = useState<FoodItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (entry && isOpen) {
      setItems(JSON.parse(JSON.stringify(entry.items)));
      setSearchQuery('');
    }
  }, [entry, isOpen]);

  const totals = useMemo(() => {
    return items.reduce((acc, item) => ({
      calories: acc.calories + (Number(item.calories) || 0),
      protein: acc.protein + (Number(item.nutrients.protein) || 0),
      fats: acc.fats + (Number(item.nutrients.fats) || 0),
      carbs: acc.carbs + (Number(item.nutrients.carbs) || 0),
      weight: acc.weight + (Number(item.nutrients.weightG) || 0),
    }), { calories: 0, protein: 0, fats: 0, carbs: 0, weight: 0 });
  }, [items]);

  if (!isOpen || !entry) return null;

  const handleUpdateItem = (index: number, field: string, value: any) => {
    const newItems = [...items];
    const item = { ...newItems[index] };

    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      (item as any)[parent] = { ...(item as any)[parent], [child]: Number(value) || 0 };
    } else {
      (item as any)[field] = field === 'name' ? value : (Number(value) || 0);
    }

    newItems[index] = item;
    setItems(newItems);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const result = await searchFoodInTaco(searchQuery);
      // Ao encontrar, acrescenta à lista de itens atuais
      setItems([...items, result]);
      setSearchQuery('');
    } catch (err) {
      alert("Erro ao buscar alimento na TACO. Tente descrever de forma diferente.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      alert("A refeição deve ter pelo menos um alimento.");
      return;
    }

    // Cria a entrada atualizada com os novos itens e totais recalculados
    const updatedEntry: LogEntry = {
      ...entry,
      items: items,
      totalCalories: totals.calories,
      totalProteinG: totals.protein,
      totalFatG: totals.fats,
      totalCarbsG: totals.carbs,
      totalWeightG: totals.weight
    };
    
    // onSave chama persistEntries no App.tsx, atualizando o histórico e o resumo diário
    onSave(updatedEntry);
  };

  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl flex flex-col animate-in zoom-in-95 duration-200 max-h-[90vh]">
        <div className="p-8 pb-4">
          <h2 className="text-2xl font-black text-slate-900 leading-tight">Ajustar Refeição</h2>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Busca e Soma Automática via Tabela TACO</p>
        </div>
        
        {/* Barra de Busca - "Acrescentar novo alimento" */}
        <div className="px-8 mb-4">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="text"
              placeholder="Acrescentar novo alimento (ex: Frango grelhado)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 p-4 pr-12 rounded-2xl border border-slate-200 text-sm font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              disabled={isSearching}
            />
            <button
              type="submit"
              disabled={isSearching || !searchQuery.trim()}
              className="absolute right-2 top-2 bottom-2 bg-emerald-600 text-white p-2 px-4 rounded-xl shadow-md hover:bg-emerald-700 disabled:opacity-50 transition-all flex items-center justify-center"
              aria-label="Acrescentar alimento"
            >
              {isSearching ? (
                <svg className="animate-spin h-4 w-4 text-white" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                </svg>
              )}
            </button>
          </form>
        </div>

        <form onSubmit={handleSubmit} className="flex-grow flex flex-col overflow-hidden">
          <div className="flex-grow overflow-y-auto px-8 space-y-4 pb-6">
            <div className="flex items-center justify-between ml-1">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Itens da Refeição</h3>
              <span className="text-[10px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-bold">{items.length} itens</span>
            </div>
            
            {items.map((item, idx) => (
              <div key={idx} className="bg-white p-4 rounded-3xl border border-slate-100 relative group shadow-sm transition-all hover:border-emerald-100">
                <button 
                  type="button"
                  onClick={() => handleRemoveItem(idx)}
                  className="absolute -top-2 -right-2 bg-rose-500 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>

                <div className="grid grid-cols-1 gap-3">
                  <div className="flex justify-between items-center">
                    <input
                      type="text"
                      placeholder="Nome do alimento"
                      value={item.name}
                      onChange={(e) => handleUpdateItem(idx, 'name', e.target.value)}
                      className="flex-grow bg-transparent text-sm font-black text-slate-800 outline-none border-b border-transparent focus:border-emerald-200"
                    />
                    <span className="text-[9px] font-bold text-slate-300 ml-2 uppercase tracking-tighter">{item.estimatedPortion}</span>
                  </div>
                  
                  <div className="grid grid-cols-5 gap-1.5">
                    <div className="flex flex-col">
                      <label className="text-[7px] font-black text-slate-400 uppercase mb-0.5 ml-1">Kcal</label>
                      <input
                        type="number"
                        value={item.calories}
                        onChange={(e) => handleUpdateItem(idx, 'calories', e.target.value)}
                        className="w-full bg-slate-50 p-2 rounded-xl text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-emerald-300"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[7px] font-black text-slate-400 uppercase mb-0.5 ml-1">C(g)</label>
                      <input
                        type="number"
                        value={item.nutrients.carbs}
                        onChange={(e) => handleUpdateItem(idx, 'nutrients.carbs', e.target.value)}
                        className="w-full bg-slate-50 p-2 rounded-xl text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-emerald-300"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[7px] font-black text-slate-400 uppercase mb-0.5 ml-1">P(g)</label>
                      <input
                        type="number"
                        value={item.nutrients.protein}
                        onChange={(e) => handleUpdateItem(idx, 'nutrients.protein', e.target.value)}
                        className="w-full bg-slate-50 p-2 rounded-xl text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-emerald-300"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[7px] font-black text-slate-400 uppercase mb-0.5 ml-1">G(g)</label>
                      <input
                        type="number"
                        value={item.nutrients.fats}
                        onChange={(e) => handleUpdateItem(idx, 'nutrients.fats', e.target.value)}
                        className="w-full bg-slate-50 p-2 rounded-xl text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-emerald-300"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-[7px] font-black text-slate-400 uppercase mb-0.5 ml-1">Peso(g)</label>
                      <input
                        type="number"
                        value={item.nutrients.weightG}
                        onChange={(e) => handleUpdateItem(idx, 'nutrients.weightG', e.target.value)}
                        className="w-full bg-slate-50 p-2 rounded-xl text-xs font-bold text-slate-800 outline-none focus:ring-1 focus:ring-emerald-300"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="p-8 bg-slate-50 border-t border-slate-100 rounded-b-[40px]">
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Total da Refeição</span>
                <span className="text-3xl font-black text-slate-900">{Math.round(totals.calories)} <span className="text-sm font-bold text-slate-300">kcal</span></span>
              </div>
              <div className="text-right flex flex-col">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Macros Totais</span>
                <div className="grid grid-cols-3 gap-2 text-[10px] font-black mt-1 text-slate-700">
                  <div className="flex flex-col items-center">
                    <span className="text-emerald-600">C</span>
                    <span>{Math.round(totals.carbs)}g</span>
                  </div>
                  <div className="flex flex-col items-center border-x border-slate-200 px-2">
                    <span className="text-blue-600">P</span>
                    <span>{Math.round(totals.protein)}g</span>
                  </div>
                  <div className="flex flex-col items-center">
                    <span className="text-amber-600">G</span>
                    <span>{Math.round(totals.fats)}g</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-4 text-slate-400 font-bold hover:bg-white rounded-2xl transition-all"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-[2] bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-slate-800 transition-all active:scale-95"
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMealModal;
