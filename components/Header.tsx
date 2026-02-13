
import React from 'react';

interface HeaderProps {
  userName: string;
  onEditName: () => void;
}

const Header: React.FC<HeaderProps> = ({ userName, onEditName }) => {
  return (
    <header className="bg-emerald-700 text-white shadow-lg sticky top-0 z-50">
      <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="bg-white p-1.5 rounded-lg shadow-inner">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-emerald-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight leading-none">Nutri Hélio Junior</h1>
            {userName && (
              <button 
                onClick={onEditName}
                className="text-[10px] font-bold text-emerald-100 flex items-center hover:text-white transition-colors uppercase tracking-wider mt-0.5"
              >
                <span>Olá, {userName}</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5 ml-1 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
              </button>
            )}
          </div>
        </div>
        <div className="text-[10px] font-bold uppercase tracking-widest text-emerald-100 hidden sm:block">
          Protocolo Nutricional IA
        </div>
      </div>
    </header>
  );
};

export default Header;
