
import React, { useState } from 'react';
import { WishlistItem } from '../types';

interface WishlistScreenProps {
  wishlist: WishlistItem[];
  onAdd: (name: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
  onStartPlanning: () => void;
  onViewSaved: () => void;
  onViewDocuments: () => void;
}

const WishlistScreen: React.FC<WishlistScreenProps> = ({
  wishlist,
  onAdd,
  onToggle,
  onDelete,
  onBack,
  onStartPlanning,
  onViewSaved,
  onViewDocuments
}) => {
  const [inputValue, setInputValue] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setIsAdding(true);
      await onAdd(inputValue.trim());
      setInputValue('');
      setIsAdding(false);
    }
  };

  const wishItems = wishlist.filter(i => i.status === 'wish');
  const visitedItems = wishlist.filter(i => i.status === 'visited');

  return (
    <div className="relative flex h-full min-h-screen w-full flex-col max-w-md mx-auto bg-white shadow-2xl animate-fade-in overflow-y-auto no-scrollbar pb-32">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-6 py-6 border-b-2 border-black flex items-center justify-between">
        <button
          onClick={onBack}
          className="size-10 flex items-center justify-center border border-black bg-white hover:bg-black hover:text-white transition-all duration-300"
        >
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </button>
        <h1 className="font-display font-black text-xl uppercase tracking-tighter">Wishlist</h1>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 p-6">
        {/* World Map Module */}
        <div className="relative w-full aspect-[21/9] mb-12 bg-black overflow-hidden group">
          <img
            src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=800&auto=format&fit=crop"
            alt="World Map"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[2s]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent"></div>

          <div className="absolute inset-0 flex flex-col justify-end p-6">
            <div className="flex justify-between items-end">
              <div>
                <p className="font-mono text-[8px] uppercase tracking-[0.4em] text-white/60 mb-1">Global Coverage</p>
                <h3 className="text-white font-display text-2xl font-bold uppercase tracking-tight leading-none drop-shadow-md">
                  World Overview
                </h3>
              </div>
              <div className="text-right">
                <p className="text-white text-3xl font-display font-black leading-none drop-shadow-md">{visitedItems.length}<span className="text-white/40">/{wishlist.length}</span></p>
                <p className="font-mono text-[8px] uppercase tracking-widest text-white/60">Reached</p>
              </div>
            </div>
          </div>

          {/* Animated Map Markers simulation */}
          {wishlist.slice(0, 5).map((item, idx) => (
            <div
              key={item.id}
              className="absolute size-1.5 bg-white rounded-full animate-pulse shadow-[0_0_10px_white]"
              style={{
                top: `${20 + (idx * 15) % 50}%`,
                left: `${15 + (idx * 20) % 70}%`,
                animationDelay: `${idx * 0.5}s`
              }}
            ></div>
          ))}
        </div>

        <div className="mb-12">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.4em] text-black/30">The Checklist</span>
            <h2 className="font-serif text-5xl font-bold uppercase leading-[0.85] tracking-tight">Visions &<br />Discovery</h2>
          </div>
          <div className="h-[2px] w-12 bg-black mt-6"></div>
        </div>

        {/* Add Section */}
        <form onSubmit={handleSubmit} className="mb-12">
          <label className="font-mono text-[9px] uppercase tracking-[0.2em] text-gray-400 mb-2 block">New Destination</label>
          <div className="flex gap-4">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="e.g. Kyoto, Japan"
              disabled={isAdding}
              className="flex-1 border-0 border-b-2 border-black/10 focus:border-black focus:ring-0 p-0 py-2 font-serif text-xl italic placeholder:text-gray-100 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isAdding}
              className={`size-10 bg-black text-white flex items-center justify-center transition-transform active:scale-90 ${isAdding ? 'animate-pulse' : ''}`}
            >
              <span className="material-symbols-outlined">{isAdding ? 'hourglass_empty' : 'add'}</span>
            </button>
          </div>
        </form>

        {/* Wish Section */}
        <section className="mb-16">
          <div className="flex justify-between items-end mb-6 border-b border-black/5 pb-2">
            <h3 className="font-display font-black text-xs uppercase tracking-widest">Awaiting Explorer ({wishItems.length})</h3>
            <span className="font-mono text-[9px] uppercase text-black/20">Pending</span>
          </div>
          {wishItems.length === 0 ? (
            <p className="text-[10px] font-mono text-gray-300 uppercase tracking-widest italic py-4">No visions listed yet...</p>
          ) : (
            <div className="flex flex-col">
              {wishItems.map((item, idx) => (
                <div key={item.id} className="group flex items-center justify-between py-5 border-b border-black/5 animate-fade-in-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="flex items-center gap-6 flex-1" onClick={() => onToggle(item.id)}>
                    <div className="relative">
                      <div className="size-10 flex items-center justify-center border border-black/10 group-hover:border-black transition-all">
                        <span className="text-2xl transition-all">{item.emoji || '🏳️'}</span>
                      </div>
                      <div className="absolute -top-1 -right-1 size-3 bg-black border border-white opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    </div>
                    <div className="flex flex-col">
                      <span className="font-serif text-2xl font-bold uppercase transition-all group-hover:translate-x-1 group-hover:italic">{item.name}</span>
                      <span className="font-mono text-[8px] uppercase tracking-widest text-black/30">{item.countryCode || 'WORLD'} // ADDED {new Date(item.addedAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <button onClick={() => onToggle(item.id)} className="text-gray-200 hover:text-black transition-colors" title="Mark Visited">
                      <span className="material-symbols-outlined">check_circle</span>
                    </button>
                    <button onClick={() => onDelete(item.id)} className="text-gray-200 hover:text-red-500 transition-colors">
                      <span className="material-symbols-outlined text-[20px]">delete_sweep</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Visited Section */}
        <section>
          <div className="flex justify-between items-end mb-6 border-b border-black/5 pb-2">
            <h3 className="font-display font-black text-xs uppercase tracking-widest text-gray-400">Captured Moments ({visitedItems.length})</h3>
            <span className="font-mono text-[9px] uppercase text-gray-300">Visited</span>
          </div>
          {visitedItems.length === 0 ? (
            <div className="py-12 flex flex-col items-center opacity-10">
              <span className="material-symbols-outlined text-6xl">travel_explore</span>
              <p className="text-[10px] font-mono uppercase tracking-widest mt-4">The journey begins with a single step</p>
            </div>
          ) : (
            <div className="flex flex-col opacity-40 grayscale">
              {visitedItems.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between py-4 border-b border-black/5 animate-fade-in-up" style={{ animationDelay: `${idx * 0.05}s` }}>
                  <div className="flex items-center gap-6 flex-1 line-through" onClick={() => onToggle(item.id)}>
                    <span className="text-xl">{item.emoji || '🏳️'}</span>
                    <div className="flex flex-col">
                      <span className="font-serif text-xl font-light uppercase">{item.name}</span>
                      <span className="font-mono text-[8px] uppercase tracking-widest">Achieved Milestone</span>
                    </div>
                  </div>
                  <button onClick={() => onDelete(item.id)} className="text-gray-300 hover:text-black transition-colors">
                    <span className="material-symbols-outlined text-[20px]">delete_sweep</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Unified Footer Nav */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-md border-t-2 border-black bg-white/95 backdrop-blur-md pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        <div className="flex justify-around items-center h-20 px-2">
          <button onClick={onBack} className="flex flex-1 flex-col items-center justify-center gap-1 text-gray-300 hover:text-black transition-colors">
            <span className="material-symbols-outlined text-[26px]">home</span>
            <span className="text-[8px] font-black uppercase tracking-widest">Dash</span>
          </button>
          <button onClick={onStartPlanning} className="flex flex-1 flex-col items-center justify-center gap-1 text-gray-300 hover:text-black transition-colors">
            <span className="material-symbols-outlined text-[26px]">map_search</span>
            <span className="text-[8px] font-black uppercase tracking-widest">Plan</span>
          </button>
          <button className="flex flex-1 flex-col items-center justify-center gap-1 text-black">
            <span className="material-symbols-outlined text-[26px] fill-1">fact_check</span>
            <span className="text-[8px] font-black uppercase tracking-widest">Wish</span>
          </button>
          <button onClick={onViewSaved} className="flex flex-1 flex-col items-center justify-center gap-1 text-gray-300 hover:text-black transition-colors">
            <span className="material-symbols-outlined text-[26px]">bookmarks</span>
            <span className="text-[8px] font-black uppercase tracking-widest">Saved</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default WishlistScreen;
