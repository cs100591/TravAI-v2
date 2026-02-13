
import React, { useState, useRef } from 'react';
import { TripBox, TravelDocument } from '../types';
import { generateId } from '../src/utils/id';

interface DocumentsScreenProps {
  tripBoxes: TripBox[];
  documents: TravelDocument[];
  onCreateBox: (box: TripBox) => void;
  onDeleteBox: (id: string) => void;
  onUpload: (doc: TravelDocument) => void;
  onDeleteDoc: (id: string) => void;
  onBack: () => void;
  onStartPlanning: () => void;
  onViewSaved: () => void;
}

const DocumentsScreen: React.FC<DocumentsScreenProps> = ({
  tripBoxes,
  documents,
  onCreateBox,
  onDeleteBox,
  onUpload,
  onDeleteDoc,
  onBack,
  onStartPlanning,
  onViewSaved
}) => {
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const [isAddingBox, setIsAddingBox] = useState(false);
  const [newBoxLocation, setNewBoxLocation] = useState('');
  const [newBoxDate, setNewBoxDate] = useState('');
  const [selectedTypeForUpload, setSelectedTypeForUpload] = useState<'hotel' | 'flight' | 'visa' | 'other' | null>(null);
  const [previewDoc, setPreviewDoc] = useState<TravelDocument | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeBox = tripBoxes.find(b => b.id === selectedBoxId);
  const boxDocs = documents.filter(d => d.boxId === selectedBoxId);

  const handleCreateBoxSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBoxLocation || !newBoxDate) return;
    const newBox: TripBox = {
      id: generateId(),
      location: newBoxLocation,
      travelDate: newBoxDate,
      createdAt: Date.now()
    };
    onCreateBox(newBox);
    setIsAddingBox(false);
    setNewBoxLocation('');
    setNewBoxDate('');
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedBoxId || !selectedTypeForUpload) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const newDoc: TravelDocument = {
        id: generateId(),
        boxId: selectedBoxId,
        name: file.name,
        type: selectedTypeForUpload,
        dateAdded: Date.now(),
        fileData: reader.result as string,
        mimeType: file.type
      };
      onUpload(newDoc);
      setSelectedTypeForUpload(null);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const getIcon = (type: string) => {
    switch(type) {
      case 'hotel': return 'bed';
      case 'flight': return 'flight';
      case 'visa': return 'assignment_ind';
      default: return 'description';
    }
  };

  // Document Preview Modal Component
  const renderPreview = () => {
    if (!previewDoc) return null;
    const isImage = previewDoc.mimeType?.startsWith('image/');
    const isPDF = previewDoc.mimeType === 'application/pdf';

    return (
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md animate-fade-in p-6" onClick={() => setPreviewDoc(null)}>
        <div className="relative w-full max-w-sm bg-white p-8 flex flex-col items-center animate-fade-in-up" onClick={e => e.stopPropagation()}>
          <button onClick={() => setPreviewDoc(null)} className="absolute top-4 right-4 text-black hover:opacity-50 transition-opacity">
            <span className="material-symbols-outlined">close</span>
          </button>
          
          <div className="mb-8 flex flex-col items-center text-center">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-black/30 mb-2">{previewDoc.type}</span>
            <h3 className="font-display font-black text-xs uppercase tracking-widest break-all px-4">{previewDoc.name}</h3>
          </div>

          <div className="w-full aspect-square bg-gray-50 flex items-center justify-center mb-8 overflow-hidden border border-black/5">
            {isImage ? (
              <img src={previewDoc.fileData} alt={previewDoc.name} className="max-w-full max-h-full object-contain" />
            ) : isPDF ? (
              <div className="flex flex-col items-center text-red-500">
                <span className="material-symbols-outlined text-6xl">picture_as_pdf</span>
                <p className="font-mono text-[10px] uppercase mt-4 tracking-widest text-black/40">PDF Document</p>
              </div>
            ) : (
              <div className="flex flex-col items-center text-black/20">
                <span className="material-symbols-outlined text-6xl">description</span>
                <p className="font-mono text-[10px] uppercase mt-4 tracking-widest text-black/40">Generic File</p>
              </div>
            )}
          </div>

          <div className="w-full flex flex-col gap-3">
            <a 
              href={previewDoc.fileData} 
              download={previewDoc.name}
              className="w-full h-14 bg-black text-white flex items-center justify-center gap-2 font-display font-black text-[10px] uppercase tracking-widest hover:bg-gray-900 transition-all"
            >
              <span className="material-symbols-outlined text-sm">download</span>
              Download
            </a>
            {isPDF && (
              <button 
                onClick={() => {
                  const win = window.open();
                  if (win) win.document.write(`<iframe src="${previewDoc.fileData}" frameborder="0" style="border:0; top:0px; left:0px; bottom:0px; right:0px; width:100%; height:100%;" allowfullscreen></iframe>`);
                }}
                className="w-full h-14 border border-black flex items-center justify-center gap-2 font-display font-black text-[10px] uppercase tracking-widest hover:bg-black hover:text-white transition-all"
              >
                <span className="material-symbols-outlined text-sm">open_in_new</span>
                View Full
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  // 1. DETAIL VIEW: Documents within a Trip Box
  if (selectedBoxId && activeBox) {
    return (
      <div className="relative flex h-full min-h-screen w-full flex-col max-w-md mx-auto bg-white shadow-2xl animate-fade-in overflow-y-auto no-scrollbar pb-32">
        {renderPreview()}
        
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-6 py-6 border-b-2 border-black flex items-center justify-between">
          <button onClick={() => { setSelectedBoxId(null); setSelectedTypeForUpload(null); }} className="size-10 flex items-center justify-center border border-black hover:bg-black hover:text-white transition-all">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="flex flex-col items-center">
            <h1 className="font-display font-black text-lg uppercase tracking-tight">{activeBox.location}</h1>
            <p className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">{activeBox.travelDate}</p>
          </div>
          <div className="w-10"></div>
        </header>

        <main className="p-6 flex flex-col gap-8">
          {/* Type Selection for Upload */}
          <div className="flex flex-col gap-4">
            <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400">Select Document Type to Upload</h3>
            <div className="grid grid-cols-4 gap-2">
              {[
                { type: 'flight', icon: 'flight', label: 'Flight' },
                { type: 'hotel', icon: 'bed', label: 'Hotel' },
                { type: 'visa', icon: 'assignment_ind', label: 'Visa' },
                { type: 'other', icon: 'description', label: 'Other' }
              ].map(item => (
                <button 
                  key={item.type}
                  onClick={() => {
                    setSelectedTypeForUpload(item.type as any);
                    setTimeout(() => fileInputRef.current?.click(), 10);
                  }}
                  className={`flex flex-col items-center justify-center p-3 border ${selectedTypeForUpload === item.type ? 'border-black bg-black text-white' : 'border-gray-100 hover:border-black'} transition-all`}
                >
                  <span className="material-symbols-outlined text-xl mb-1">{item.icon}</span>
                  <span className="text-[8px] font-bold uppercase tracking-tighter">{item.label}</span>
                </button>
              ))}
            </div>
            <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} accept="image/*,application/pdf" />
          </div>

          {/* Docs List */}
          <div className="flex flex-col gap-3">
            <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-gray-400">Box Contents ({boxDocs.length})</h3>
            {boxDocs.length === 0 ? (
              <div className="py-10 text-center border border-dashed border-gray-100 opacity-30">
                <p className="text-[10px] uppercase font-mono">No documents yet</p>
              </div>
            ) : (
              boxDocs.map(doc => (
                <div 
                  key={doc.id} 
                  onClick={() => setPreviewDoc(doc)}
                  className="flex items-center gap-4 p-4 border border-black/5 group hover:border-black transition-all cursor-pointer"
                >
                  <div className="size-10 flex items-center justify-center bg-black/5">
                    <span className="material-symbols-outlined text-lg">{getIcon(doc.type)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold uppercase truncate">{doc.name}</p>
                    <p className="text-[8px] font-mono text-gray-400 uppercase tracking-widest">{doc.type}</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); onDeleteDoc(doc.id); }} className="text-gray-300 hover:text-black">
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              ))
            )}
          </div>
        </main>
      </div>
    );
  }

  // 2. MAIN VIEW: Trip Box List
  return (
    <div className="relative flex h-full min-h-screen w-full flex-col max-w-md mx-auto bg-white shadow-2xl animate-fade-in overflow-y-auto no-scrollbar pb-32">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-6 py-6 border-b-2 border-black flex items-center justify-between">
        <button onClick={onBack} className="size-10 flex items-center justify-center border border-black bg-white hover:bg-black hover:text-white transition-all">
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </button>
        <h1 className="font-display font-black text-xl uppercase tracking-tighter">Vault</h1>
        <button onClick={() => setIsAddingBox(true)} className="size-10 flex items-center justify-center bg-black text-white hover:scale-105 transition-all">
          <span className="material-symbols-outlined">add</span>
        </button>
      </header>

      <main className="flex-1 p-6 flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <h2 className="font-serif text-4xl font-bold uppercase leading-none">Trip Boxes</h2>
          <p className="text-gray-400 text-xs lowercase leading-relaxed">Group your documents by destination and travel dates.</p>
        </div>

        {isAddingBox && (
          <form onSubmit={handleCreateBoxSubmit} className="border-2 border-black p-6 flex flex-col gap-4 animate-fade-in">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-display font-bold uppercase text-[10px] tracking-widest">New Trip Box</h3>
              <button type="button" onClick={() => setIsAddingBox(false)} className="material-symbols-outlined text-sm">close</button>
            </div>
            <input 
              required type="text" placeholder="Destination (e.g. Paris)" 
              value={newBoxLocation} onChange={e => setNewBoxLocation(e.target.value)}
              className="w-full border-0 border-b border-black/10 focus:border-black focus:ring-0 p-0 py-2 font-display text-lg uppercase tracking-tighter"
            />
            <input 
              required type="date" 
              value={newBoxDate} onChange={e => setNewBoxDate(e.target.value)}
              className="w-full border-0 border-b border-black/10 focus:border-black focus:ring-0 p-0 py-2 font-display text-lg"
            />
            <button type="submit" className="w-full bg-black text-white p-3 font-display font-bold uppercase text-[10px] tracking-widest">Create Box</button>
          </form>
        )}

        <div className="grid grid-cols-1 gap-4">
          {tripBoxes.length === 0 && !isAddingBox ? (
            <div className="py-16 text-center opacity-20 flex flex-col items-center">
              <span className="material-symbols-outlined text-6xl">workspaces</span>
              <p className="text-[10px] uppercase font-mono mt-4">Create your first trip box</p>
            </div>
          ) : (
            tripBoxes.map((box, idx) => {
              const count = documents.filter(d => d.boxId === box.id).length;
              return (
                <div key={box.id} onClick={() => setSelectedBoxId(box.id)} className="group relative cursor-pointer border border-black/5 p-6 hover:border-black transition-all animate-fade-in-up" style={{ animationDelay: `${idx * 0.1}s` }}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex flex-col">
                      <span className="text-[8px] font-mono text-gray-400 uppercase tracking-widest mb-1">{box.travelDate}</span>
                      <h3 className="font-serif text-3xl font-bold uppercase leading-none">{box.location}</h3>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); onDeleteBox(box.id); }} className="text-gray-200 hover:text-black transition-colors">
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-black/5">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-black/50">{count} Documents</span>
                    <span className="material-symbols-outlined text-sm group-hover:translate-x-1 transition-transform">east</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>

      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-md border-t border-black/5 bg-white/95 backdrop-blur-md pb-safe">
        <div className="flex justify-around items-center h-16 px-2">
          <button onClick={onBack} className="flex flex-1 flex-col items-center justify-center gap-1 text-gray-400 hover:text-black">
            <span className="material-symbols-outlined text-[24px]">home</span>
          </button>
          <button onClick={onStartPlanning} className="flex flex-1 flex-col items-center justify-center gap-1 text-gray-400 hover:text-black">
            <span className="material-symbols-outlined text-[24px]">map_search</span>
          </button>
          <button onClick={onViewSaved} className="flex flex-1 flex-col items-center justify-center gap-1 text-gray-400 hover:text-black">
            <span className="material-symbols-outlined text-[24px]">bookmarks</span>
          </button>
          <button className="flex flex-1 flex-col items-center justify-center gap-1 text-black">
            <span className="material-symbols-outlined text-[24px] fill-1">description</span>
            <span className="h-1 w-1 rounded-full bg-black mt-1"></span>
          </button>
        </div>
      </nav>
    </div>
  );
};

export default DocumentsScreen;
