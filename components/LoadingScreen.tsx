import React, { useEffect, useState } from 'react';
import { useLanguage } from '../src/contexts/LanguageContext';

interface LoadingScreenProps {
  error: string | null;
  onCancel: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ error, onCancel }) => {
  const { t } = useLanguage();
  const [statusIndex, setStatusIndex] = useState(0);
  
  // Use t() to get array
  const statusMessages = t('loading_messages') as unknown as string[];

  useEffect(() => {
    if (error) return;
    const interval = setInterval(() => {
      setStatusIndex(prev => (prev + 1) % statusMessages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [error, statusMessages.length]);

  return (
    <div className="bg-white font-display text-black h-screen w-full flex flex-col justify-between overflow-hidden relative max-w-md mx-auto shadow-2xl">
      <header className="flex justify-between items-center px-6 py-8 w-full z-20">
        <div className="size-10 rounded-full border border-black/5 flex items-center justify-center">
          <span className="material-symbols-outlined text-primary text-[20px] font-black animate-spin-slow">deployed_code</span>
        </div>
        <div className="flex gap-1">
          <span className={`block w-1 h-1 rounded-full ${error ? 'bg-black' : 'bg-black/20'}`}></span>
          <span className={`block w-1 h-1 rounded-full ${error ? 'bg-black' : 'bg-black/20'}`}></span>
          <span className={`block w-1 h-1 rounded-full bg-black`}></span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center relative w-full px-10">
        <div className="relative flex items-center justify-center scale-75 md:scale-100">
          <div className="absolute w-[320px] h-[320px] rounded-full border border-black/5"></div>
          {!error && (
            <div className="absolute w-[320px] h-[320px] rounded-full border border-transparent border-t-black animate-spin-slow"></div>
          )}

          <div className="relative z-10 flex flex-col items-center justify-center text-center max-w-[260px]">
            <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest mb-4">
              {error ? 'Process Halted' : 'Generation in progress'}
            </p>

            <h2 className={`text-4xl font-bold leading-none tracking-tight uppercase ${error ? 'text-red-500' : 'text-black'}`}>
              {error ? 'Error Encountered' : statusMessages[statusIndex]}
            </h2>
            
            {error && <p className="text-xs mt-6 text-gray-500 lowercase leading-relaxed">{error}</p>}
          </div>
        </div>
      </main>

      <footer className="w-full px-6 pb-12 pt-6 z-20 flex flex-col items-center gap-8">
        {!error && (
          <div className="w-full max-w-[200px] flex flex-col gap-2 opacity-100">
            <div className="flex justify-between text-[8px] uppercase font-bold tracking-[0.2em] text-gray-400">
              <span>Sync Status</span>
              <span>{Math.min(99, Math.floor((statusIndex + 1) * 20))}%</span>
            </div>
            <div className="h-[2px] w-full bg-black/5 rounded-none overflow-hidden">
              <div className="h-full bg-black transition-all duration-700" style={{ width: `${Math.min(100, (statusIndex + 1) * 20)}%` }}></div>
            </div>
          </div>
        )}

        <button 
          onClick={onCancel}
          className="group flex items-center justify-center gap-2 rounded-none h-12 px-8 bg-transparent hover:bg-black hover:text-white border border-black transition-all duration-300 text-black text-[10px] font-bold tracking-widest uppercase"
        >
          <span>{error ? 'Back to home' : 'Abort session'}</span>
        </button>
      </footer>
    </div>
  );
};

export default LoadingScreen;
