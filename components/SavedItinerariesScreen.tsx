
import React from 'react';
import { Itinerary } from '../types';

interface SavedItinerariesScreenProps {
  savedItineraries: Itinerary[];
  onOpen: (item: Itinerary) => void;
  onDelete: (id: string) => void;
  onBack: () => void;
  onStartPlanning: () => void;
  onViewDocuments: () => void;
}

const SavedItinerariesScreen: React.FC<SavedItinerariesScreenProps> = ({
  savedItineraries,
  onOpen,
  onDelete,
  onBack,
  onStartPlanning,
  onViewDocuments
}) => {
  return (
    <div className="relative flex h-full min-h-screen w-full flex-col max-w-md mx-auto bg-white shadow-2xl animate-fade-in overflow-y-auto no-scrollbar pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-6 py-6 border-b-2 border-black flex items-center justify-between">
        <button 
          onClick={onBack}
          className="size-10 flex items-center justify-center border border-black bg-white hover:bg-black hover:text-white transition-all duration-300"
        >
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </button>
        <h1 className="font-display font-black text-xl uppercase tracking-tighter">Bookmarks</h1>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 p-6 flex flex-col gap-8">
        {savedItineraries.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center pt-20 text-center">
            <div className="h-[2px] w-12 bg-black/10 mb-8"></div>
            <h3 className="font-serif text-3xl font-bold italic mb-2">Empty Collections</h3>
            <p className="text-gray-400 text-xs lowercase max-w-[180px]">Your saved explorations will be listed here.</p>
          </div>
        ) : (
          savedItineraries.map((itinerary, idx) => (
            <div 
              key={itinerary.id}
              className="group border border-black/5 p-6 hover:border-black transition-all duration-500 animate-fade-in-up"
              style={{ animationDelay: `${idx * 0.1}s` }}
              onClick={() => onOpen(itinerary)}
            >
              <div className="flex justify-between items-start mb-6">
                <div className="flex flex-col">
                  <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-gray-300 mb-1">
                    {itinerary.duration} Day Sequence
                  </span>
                  <h2 className="font-serif text-4xl font-bold leading-tight group-hover:italic transition-all uppercase">
                    {itinerary.destination}
                  </h2>
                </div>
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(itinerary.id);
                  }}
                  className="size-8 flex items-center justify-center text-gray-200 hover:text-black transition-colors"
                >
                  <span className="material-symbols-outlined text-xl">close</span>
                </button>
              </div>

              <div className="flex flex-col gap-4">
                <p className="text-xs font-medium lowercase text-gray-400 line-clamp-2">"{itinerary.title}"</p>
                <div className="flex items-center justify-between pt-4 border-t border-black/5">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest">Entry: {itinerary.days[0]?.date}</span>
                  </div>
                  <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">east</span>
                </div>
              </div>
            </div>
          ))
        )}
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-md border-t border-black/5 bg-white/95 backdrop-blur-md pb-safe">
        <div className="flex justify-around items-center h-16 px-2">
          <button onClick={onBack} className="flex flex-1 flex-col items-center justify-center gap-1 text-gray-400 hover:text-black">
            <span className="material-symbols-outlined text-[24px]">home</span>
          </button>
          <button onClick={onStartPlanning} className="flex flex-1 flex-col items-center justify-center gap-1 text-gray-400 hover:text-black">
            <span className="material-symbols-outlined text-[24px]">map_search</span>
          </button>
          <button className="flex flex-1 flex-col items-center justify-center gap-1 text-black">
            <span className="material-symbols-outlined text-[24px] fill-1">bookmarks</span>
          </button>
          <button onClick={onViewDocuments} className="flex flex-1 flex-col items-center justify-center gap-1 text-gray-400 hover:text-black">
            <span className="material-symbols-outlined text-[24px]">description</span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default SavedItinerariesScreen;
