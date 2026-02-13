import React from 'react';
import { useLanguage } from '../src/contexts/LanguageContext';

interface HomeScreenProps {
  onStartPlanning: () => void;
  onViewSaved: () => void;
  onViewDocuments: () => void;
  onViewWishlist: () => void;
  onSettings: () => void;
}

const destinations = [
  { name: 'Kyoto', vibe: 'Zen Architecture', img: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop' },
  { name: 'Reykjavik', vibe: 'Arctic Rawness', img: 'https://images.unsplash.com/photo-1476610182048-b716b8518aae?q=80&w=600&auto=format&fit=crop' },
  { name: 'Berlin', vibe: 'Brutalist Culture', img: 'https://images.unsplash.com/photo-1599946347341-6cd48217716f?q=80&w=600&auto=format&fit=crop' },
  { name: 'Atacama', vibe: 'Celestial Desert', img: 'https://images.unsplash.com/photo-1504829857797-ddff29c27947?q=80&w=600&auto=format&fit=crop' }
];

const HomeScreen: React.FC<HomeScreenProps> = ({ onStartPlanning, onViewSaved, onViewDocuments, onViewWishlist, onSettings }) => {
  const { t } = useLanguage();

  return (
    <div className="relative flex h-full min-h-screen w-full flex-col max-w-md mx-auto bg-[#fafafa] overflow-x-hidden animate-fade-in pb-32">
      <div className="fixed inset-0 pointer-events-none bg-watermark z-0"></div>
      <div className="fixed inset-0 pointer-events-none bg-gradient-to-b from-black/[0.02] to-transparent z-0"></div>

      <section className="relative w-full aspect-[4/5] overflow-hidden z-10 border-b-2 border-black bg-white flex flex-col justify-end">
        {/* Tactical Watermark Background */}
        <div className="absolute top-0 right-[-20%] text-[15rem] font-black leading-none text-black/5 rotate-90 origin-top-right select-none pointer-events-none whitespace-nowrap">
          TRAV.AI
        </div>
        
        {/* Subtle Noise Texture */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-40 mix-blend-overlay"></div>

        {/* Header - Fixed SafeArea Issue */}
        <div className="absolute top-0 left-0 w-full p-6 pt-14 flex justify-between items-start text-black z-20">
          <div className="size-10 rounded-full bg-white border-2 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="material-symbols-outlined text-black text-xl font-black">deployed_code</span>
          </div>
          <button
            onClick={onSettings}
            className="size-10 rounded-full bg-white border-2 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]"
          >
            <span className="material-symbols-outlined text-sm">menu</span>
          </button>
        </div>

        <div className="w-full px-8 pb-12 z-20">
          <div className="inline-block bg-black text-white px-2 py-1 font-mono text-[9px] uppercase tracking-[0.2em] font-bold mb-4">
            {t('home_system_ready')}
          </div>
          <h2 className="font-serif text-[4.5rem] font-bold leading-[0.8] tracking-tighter text-black mb-6">
            {t('home_title_1')}<br />
            <span className="italic font-light opacity-40">{t('home_title_2')}</span>
          </h2>

          <button
            onClick={onStartPlanning}
            className="group relative w-full h-20 bg-black text-white overflow-hidden transition-all active:scale-95 shadow-[8px_8px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px]"
          >
            <div className="absolute inset-0 bg-white translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out"></div>
            <div className="relative flex items-center justify-between px-8 h-full">
              <span className="font-display font-black uppercase tracking-[0.3em] text-[10px] group-hover:text-black transition-colors">{t('home_init_protocol')}</span>
              <span className="material-symbols-outlined group-hover:text-black transition-colors rotate-0 group-hover:rotate-45 duration-300">arrow_forward</span>
            </div>
          </button>
        </div>
      </section>

      <section className="px-6 py-12 z-10">
        <div className="flex items-center justify-between mb-8">
          <h3 className="font-display font-black uppercase text-[9px] tracking-[0.3em] text-black/20">{t('home_command_center')}</h3>
          <div className="h-[1px] flex-1 bg-black/10 mx-4"></div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={onViewWishlist}
            className="col-span-2 aspect-[21/9] bg-white border border-black/5 p-6 flex items-center justify-between group hover:border-black transition-all shadow-sm"
          >
            <div className="flex flex-col items-start text-left">
              <p className="font-mono text-[8px] uppercase tracking-widest text-black/20 mb-1">{t('home_global_checklist')}</p>
              <h4 className="font-serif text-3xl font-bold italic leading-none group-hover:translate-x-1 transition-all">{t('home_wishlist')}</h4>
            </div>
            <div className="size-14 border border-black/5 flex items-center justify-center group-hover:bg-black group-hover:border-black transition-all">
              <span className="material-symbols-outlined text-black text-2xl group-hover:text-white">travel_explore</span>
            </div>
          </button>

          <button
            onClick={onViewSaved}
            className="aspect-square bg-white border border-black/5 p-6 flex flex-col justify-between items-start text-left group hover:border-black transition-all shadow-sm"
          >
            <span className="material-symbols-outlined text-3xl text-black transition-transform group-hover:scale-110">bookmarks</span>
            <div>
              <p className="font-mono text-[8px] uppercase tracking-widest text-black/20 mb-1">{t('home_archive')}</p>
              <h4 className="font-display font-black text-xs uppercase tracking-widest">{t('home_saved')}</h4>
            </div>
          </button>

          <button
            onClick={onViewDocuments}
            className="aspect-square bg-black p-6 flex flex-col justify-between items-start text-left group hover:opacity-90 transition-all shadow-xl"
          >
            <span className="material-symbols-outlined text-3xl text-white">inventory_2</span>
            <div>
              <p className="font-mono text-[8px] uppercase tracking-widest text-white/40 mb-1">{t('home_vault')}</p>
              <h4 className="font-display font-black text-xs uppercase tracking-widest text-white">{t('home_documents')}</h4>
            </div>
          </button>
        </div>
      </section>

      {/* Global Hubs Removed */}
      
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 z-50 w-full max-w-md border-t-2 border-black bg-white/95 backdrop-blur-md pb-safe shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center h-20 px-2">
          <button className="flex flex-1 flex-col items-center justify-center gap-1 text-black">
            <span className="material-symbols-outlined text-[28px] fill-1">home</span>
            <span className="text-[7px] font-black uppercase tracking-widest">{t('nav_home')}</span>
          </button>
          <button onClick={onStartPlanning} className="flex flex-1 flex-col items-center justify-center gap-1 text-black/20 hover:text-black transition-colors">
            <span className="material-symbols-outlined text-[28px]">explore</span>
            <span className="text-[7px] font-black uppercase tracking-widest">{t('nav_plan')}</span>
          </button>
          <button onClick={onViewWishlist} className="flex flex-1 flex-col items-center justify-center gap-1 text-black/20 hover:text-black transition-colors">
            <span className="material-symbols-outlined text-[28px]">fact_check</span>
            <span className="text-[7px] font-black uppercase tracking-widest">{t('nav_wish')}</span>
          </button>
          <button onClick={onViewSaved} className="flex flex-1 flex-col items-center justify-center gap-1 text-black/20 hover:text-black transition-colors">
            <span className="material-symbols-outlined text-[28px]">bookmarks</span>
            <span className="text-[7px] font-black uppercase tracking-widest">{t('nav_saved')}</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default HomeScreen;
