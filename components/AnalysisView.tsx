
import React from 'react';
import { AnalysisResult, FoodClassification } from '../types';

interface AnalysisViewProps {
  result: AnalysisResult;
  onReset: () => void;
  imageUrl?: string;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result, onReset, imageUrl }) => {
  const getClassificationColor = (classification: string) => {
    switch (classification) {
      case FoodClassification.IN_NATURA: return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case FoodClassification.PROCESSED: return 'bg-amber-100 text-amber-800 border-amber-200';
      case FoodClassification.ULTRA_PROCESSED: return 'bg-rose-100 text-rose-800 border-rose-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 pb-24 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-[32px] shadow-sm overflow-hidden">
        {imageUrl && (
          <div className="h-48 w-full overflow-hidden">
            <img src={imageUrl} alt="Refeição" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="p-6">
          <div className="flex justify-between items-end mb-6">
             <div>
              <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Total da Refeição</span>
              <div className="text-4xl font-black text-slate-900">{result.totalCalories} <span className="text-lg font-bold text-slate-300">kcal</span></div>
            </div>
            <div className="text-right">
              <div className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">Nota {result.healthRating}/10</div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 py-4 border-t border-slate-50">
            <div className="text-center">
              <div className="text-[8px] font-black text-slate-400 uppercase">Peso</div>
              <div className="text-sm font-bold text-slate-800">{result.totalWeightG}g</div>
            </div>
            <div className="text-center">
              <div className="text-[8px] font-black text-slate-400 uppercase">Prot</div>
              <div className="text-sm font-bold text-slate-800">{result.totalProteinG}g</div>
            </div>
            <div className="text-center">
              <div className="text-[8px] font-black text-slate-400 uppercase">Carb</div>
              <div className="text-sm font-bold text-slate-800">{result.totalCarbsG}g</div>
            </div>
            <div className="text-center">
              <div className="text-[8px] font-black text-slate-400 uppercase">Gord</div>
              <div className="text-sm font-bold text-slate-800">{result.totalFatG}g</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-emerald-700 text-white p-6 rounded-[24px] shadow-lg">
        <h3 className="text-sm font-black uppercase tracking-widest mb-2">Guia Alimentar</h3>
        <p className="text-emerald-50 text-xs leading-relaxed italic">"{result.guiaAlimentarGuidance}"</p>
      </div>

      <div className="space-y-3">
        {result.items.map((item, idx) => (
          <div key={idx} className="bg-white p-4 rounded-2xl border border-slate-100">
            <div className="flex justify-between items-start mb-2">
              <div>
                <div className="font-black text-slate-800 text-sm">{item.name}</div>
                <div className="text-[10px] text-slate-400">{item.estimatedPortion} ({item.nutrients.weightG}g)</div>
              </div>
              <div className="text-emerald-600 font-black text-sm">{item.calories} <span className="text-[10px]">kcal</span></div>
            </div>
            <div className="flex items-center space-x-4 mb-2">
              <div className={`text-[9px] px-2 py-0.5 rounded-full border font-bold uppercase tracking-wider ${getClassificationColor(item.classification)}`}>
                {item.classification.split(' ')[0]}
              </div>
            </div>
            <div className="flex space-x-4 text-[9px] font-bold text-slate-400">
              <span>P: {item.nutrients.protein}g</span>
              <span>C: {item.nutrients.carbs}g</span>
              <span>G: {item.nutrients.fats}g</span>
            </div>
          </div>
        ))}
      </div>

      <button onClick={onReset} className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center space-x-2">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" /></svg>
        <span>Nova Refeição</span>
      </button>
    </div>
  );
};

export default AnalysisView;