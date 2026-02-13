
import React, { useState, useEffect } from 'react';

interface NameModalProps {
  currentName: string;
  isOpen: boolean;
  onSave: (name: string) => void;
  onClose: () => void;
  isInitial?: boolean;
}

const NameModal: React.FC<NameModalProps> = ({ currentName, isOpen, onSave, onClose, isInitial }) => {
  const [name, setName] = useState(currentName);

  useEffect(() => {
    setName(currentName);
  }, [currentName]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onSave(name.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-sm rounded-[32px] shadow-2xl p-8 animate-in zoom-in-95 duration-300">
        <h2 className="text-2xl font-black text-slate-900 mb-2">
          {isInitial ? 'Bem-vindo!' : 'Ajustar Nome'}
        </h2>
        <p className="text-slate-500 text-sm mb-6 leading-relaxed">
          {isInitial 
            ? 'Para começar sua jornada com o Nutri Hélio Junior, como gostaria de ser chamado?' 
            : 'Como devemos chamar você agora?'}
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome ou apelido"
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 outline-none transition-all font-bold text-slate-800"
          />
          <div className="flex space-x-3">
            {!isInitial && (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all"
              >
                Cancelar
              </button>
            )}
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 bg-emerald-600 text-white font-black py-4 rounded-2xl shadow-lg hover:bg-emerald-700 transition-all disabled:opacity-50"
            >
              Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NameModal;
