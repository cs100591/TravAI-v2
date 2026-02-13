import React from 'react';
import { Itinerary } from '../types';
import { useLanguage } from '../src/contexts/LanguageContext';

interface ReadyScreenProps {
  itinerary: Itinerary;
  onView: () => void;
}

const ReadyScreen: React.FC<ReadyScreenProps> = ({ itinerary, onView }) => {
  const { t } = useLanguage();

  return (
    <div className="bg-white font-display text-black h-screen w-full overflow-hidden flex flex-col justify-between animate-fade-in max-w-md mx-auto shadow-2xl">
      <header className="flex justify-between items-center px-6 py-8 w-full z-20">
        <div className="size-10 rounded-full border border-black/5 flex items-center justify-center">
          <span className="material-symbols-outlined text-primary text-[20px] font-black">deployed_code</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center relative w-full">
        <div className="relative flex flex-col items-center justify-center text-center max-w-[280px]">
          <div className="h-[2px] w-12 bg-black mb-8"></div>
          <p className="text-[10px] font-mono text-black uppercase tracking-[0.3em] mb-4">{t('ready_complete')}</p>
          <h2 className="text-[3.5rem] leading-[0.85] font-bold tracking-tighter uppercase mb-8">
            {t('ready_vision')}<br/>
            <span className="font-serif italic font-light lowercase text-gray-400">{t('ready_is_clear')}</span>
          </h2>
          <p className="text-xs text-gray-400 font-medium lowercase">
            {(t('ready_desc') as string).replace('{dest}', itinerary.destination)}
          </p>
        </div>
      </main>

      <footer className="w-full px-6 pb-12 pt-6 z-20">
        <button 
          onClick={onView}
          className="group w-full flex items-center justify-center gap-4 bg-black h-20 text-white transition-all hover:bg-gray-900 shadow-xl"
        >
          <span className="text-xs font-bold tracking-[0.3em] uppercase">{t('ready_access')}</span>
          <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">lock_open</span>
        </button>
      </footer>
    </div>
  );
};

export default ReadyScreen;
