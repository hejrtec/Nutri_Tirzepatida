
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import AnalysisView from './components/AnalysisView';
import DailyDashboard from './components/DailyDashboard';
import ManualEntryForm from './components/ManualEntryForm';
import HistoryView from './components/HistoryView';
import NameModal from './components/NameModal';
import EditMealModal from './components/EditMealModal';
import ConfirmDialog from './components/ConfirmDialog';
import { analyzePlate, analyzeTextFood, analyzeAudioFood } from './services/geminiService';
import { AnalysisResult, AppStatus, LogEntry } from './types';

const STORAGE_KEY = 'nutri_helio_logs_v2';
const USER_NAME_KEY = 'nutri_helio_user_name';

const generateId = () => {
  try {
    return crypto.randomUUID();
  } catch {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
};

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>('IDLE');
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  
  const getLocalDateString = (date = new Date()) => {
    return date.toLocaleDateString('en-CA'); // en-CA reliably returns YYYY-MM-DD
  };

  const [selectedDate, setSelectedDate] = useState(getLocalDateString());
  const [allEntries, setAllEntries] = useState<LogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Modals/Dialogs State
  const [userName, setUserName] = useState('');
  const [isNameModalOpen, setIsNameModalOpen] = useState(false);
  const [isInitialPrompt, setIsInitialPrompt] = useState(false);
  
  const [editingEntry, setEditingEntry] = useState<LogEntry | null>(null);
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);
  const [isClearDayPending, setIsClearDayPending] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setAllEntries(JSON.parse(saved));
      } catch (e) {
        setAllEntries([]);
      }
    }
    const storedName = localStorage.getItem(USER_NAME_KEY);
    if (storedName) {
      setUserName(storedName);
    } else {
      setIsNameModalOpen(true);
      setIsInitialPrompt(true);
    }
  }, []);

  const filteredEntries = allEntries.filter(e => e.dateStr === selectedDate);

  const persistEntries = (entries: LogEntry[]) => {
    setAllEntries(entries);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  };

  const saveToLog = (result: AnalysisResult, type: LogEntry['type']) => {
    const newEntry: LogEntry = {
      ...result,
      id: generateId(),
      timestamp: Date.now(),
      dateStr: getLocalDateString(),
      type
    };
    persistEntries([newEntry, ...allEntries]);
  };

  const confirmDelete = () => {
    if (entryToDelete) {
      persistEntries(allEntries.filter(e => e.id !== entryToDelete));
      setEntryToDelete(null);
    }
  };

  const confirmClearDay = () => {
    persistEntries(allEntries.filter(e => e.dateStr !== selectedDate));
    setIsClearDayPending(false);
  };

  const saveEditedEntry = (updated: LogEntry) => {
    persistEntries(allEntries.map(e => e.id === updated.id ? updated : e));
    setEditingEntry(null);
  };

  const handleAnalysis = async (method: () => Promise<AnalysisResult>, type: LogEntry['type']) => {
    setStatus('ANALYZING');
    setLoading(true);
    setError('');
    try {
      const result = await method();
      setCurrentResult(result);
      saveToLog(result, type);
      setStatus('SUCCESS');
    } catch (err) {
      setError('A análise falhou. Tente novamente.');
      setStatus('ERROR');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveName = (newName: string) => {
    setUserName(newName);
    localStorage.setItem(USER_NAME_KEY, newName);
    setIsNameModalOpen(false);
    setIsInitialPrompt(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Header userName={userName} onEditName={() => setIsNameModalOpen(true)} />
      
      <NameModal 
        currentName={userName}
        isOpen={isNameModalOpen}
        onSave={handleSaveName}
        onClose={() => setIsNameModalOpen(false)}
        isInitial={isInitialPrompt}
      />

      <EditMealModal 
        entry={editingEntry}
        isOpen={!!editingEntry}
        onSave={saveEditedEntry}
        onClose={() => setEditingEntry(null)}
      />

      <ConfirmDialog 
        isOpen={!!entryToDelete}
        title="Excluir Refeição?"
        message="Esta ação não pode ser desfeita. Deseja realmente remover este registro?"
        confirmLabel="Excluir"
        isDestructive={true}
        onConfirm={confirmDelete}
        onCancel={() => setEntryToDelete(null)}
      />

      <ConfirmDialog 
        isOpen={isClearDayPending}
        title="Limpar Dia?"
        message={`Deseja realmente apagar todos os registros do dia ${selectedDate}?`}
        confirmLabel="Limpar Tudo"
        isDestructive={true}
        onConfirm={confirmClearDay}
        onCancel={() => setIsClearDayPending(false)}
      />

      <main className="flex-grow max-w-lg mx-auto w-full px-4 pt-6 pb-12">
        {status === 'IDLE' && (
          <div className="animate-in fade-in duration-500">
            <div className="mb-6 flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Ver data</span>
              <input 
                type="date" 
                value={selectedDate} 
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-sm font-bold text-slate-800 outline-none cursor-pointer"
              />
            </div>

            <DailyDashboard 
              entries={filteredEntries} 
              onViewHistory={() => setStatus('HISTORY')} 
            />
            
            <div className="mb-6">
              <h2 className="text-xl font-black text-slate-900 mb-4 px-1">Novo Registro</h2>
              <ImageUploader onImageSelected={(b64) => {
                setImageUrl(`data:image/jpeg;base64,${b64}`);
                handleAnalysis(() => analyzePlate(b64), 'IMAGE');
              }} isLoading={loading} />
            </div>

            <ManualEntryForm 
              onSubmit={(t) => { setImageUrl(''); handleAnalysis(() => analyzeTextFood(t), 'TEXT'); }}
              onAudioSubmit={(b64) => { setImageUrl(''); handleAnalysis(() => analyzeAudioFood(b64), 'AUDIO'); }}
              isLoading={loading}
            />
          </div>
        )}

        {status === 'ANALYZING' && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
            <div className="w-20 h-20 border-4 border-emerald-50 border-t-emerald-600 rounded-full animate-spin mb-6"></div>
            <h3 className="text-xl font-black text-slate-900">IA Hélio Junior</h3>
            <p className="text-slate-400 text-sm mt-2 max-w-xs px-4 font-medium italic">
              "Consultando TACO e Guia Alimentar para você..."
            </p>
          </div>
        )}

        {status === 'SUCCESS' && currentResult && (
          <AnalysisView result={currentResult} onReset={() => setStatus('IDLE')} imageUrl={imageUrl} />
        )}

        {status === 'HISTORY' && (
          <HistoryView 
            entries={filteredEntries} 
            onBack={() => setStatus('IDLE')} 
            onDeleteEntry={(id) => setEntryToDelete(id)}
            onEditEntry={(entry) => setEditingEntry(entry)}
            onClear={() => setIsClearDayPending(true)} 
          />
        )}

        {status === 'ERROR' && (
          <div className="text-center p-8 bg-white rounded-[40px] border border-rose-100 shadow-xl">
            <h3 className="text-lg font-black text-slate-900 mb-2">Ops! Falha na análise</h3>
            <p className="text-slate-400 text-sm mb-6 font-medium">{error}</p>
            <button onClick={() => setStatus('IDLE')} className="w-full bg-slate-900 text-white font-black py-4 rounded-2xl">Voltar</button>
          </div>
        )}
      </main>

      <footer className="py-8 text-center text-slate-300 text-[10px] space-y-1">
        <p className="font-black text-slate-400 tracking-[0.2em] uppercase">Nutri Hélio Junior</p>
        <p>TACO & Guia Alimentar MS 2014 &copy; 2024</p>
      </footer>
    </div>
  );
};

export default App;
