import React, { useState, useEffect } from 'react';
import { AppState, TravelDetails, Itinerary, TravelDocument, TripBox, WishlistItem } from './types';
import { generateTravelItinerary, getCountryInfo } from './aiService';
import { adService } from './src/services/adService';
import { iapService } from './src/services/iapService';
import useSubscriptionStore from './src/store/subscriptionStore';
import { PremiumModal } from './src/components/PremiumModal';
import { generateId } from './src/utils/id';
import { LIMITS } from './src/config/constants';
import HomeScreen from './components/HomeScreen';
import InputScreen from './components/InputScreen';
import LoadingScreen from './components/LoadingScreen';
import ReadyScreen from './components/ReadyScreen';
import ItineraryScreen from './components/ItineraryScreen';
import SavedItinerariesScreen from './components/SavedItinerariesScreen';
import DocumentsScreen from './components/DocumentsScreen';
import WishlistScreen from './components/WishlistScreen';
import SettingsScreen from './components/SettingsScreen';
import ChatOverlay from './components/ChatOverlay';
import { LanguageProvider, useLanguage } from './src/contexts/LanguageContext';

const checkStorageQuota = (): boolean => {
  try {
    const data = JSON.stringify({
      saved: localStorage.getItem('travel_ai_saved'),
      boxes: localStorage.getItem('travel_ai_boxes'),
      docs: localStorage.getItem('travel_ai_docs'),
      wishlist: localStorage.getItem('travel_ai_wishlist')
    });
    const sizeMB = new Blob([data]).size / (1024 * 1024);
    if (sizeMB > LIMITS.MAX_STORAGE_MB) {
      alert(`Storage is nearly full (${sizeMB.toFixed(1)}MB). Consider deleting old trips.`);
      return false;
    }
    if (sizeMB > LIMITS.STORAGE_WARNING_MB) {
      console.warn(`Storage usage: ${sizeMB.toFixed(1)}MB`);
    }
    return true;
  } catch {
    return true;
  }
};

// Internal App Component (to use useLanguage)
const InnerApp: React.FC = () => {
  const { language } = useLanguage(); // Get current language for AI context
  const [appState, setAppState] = useState<AppState>(AppState.HOME);
  const [details, setDetails] = useState<TravelDetails | null>(null);
  const [itinerary, setItinerary] = useState<Itinerary | null>(null);
  const [savedItineraries, setSavedItineraries] = useState<Itinerary[]>([]);
  const [tripBoxes, setTripBoxes] = useState<TripBox[]>([]);
  const [documents, setDocuments] = useState<TravelDocument[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const { 
    isPremium, 
    checkPremiumStatus, 
    canGenerate, 
    incrementGeneration, 
    getRemainingGenerations,
    showPaywall, 
    setShowPaywall 
  } = useSubscriptionStore();

  useEffect(() => {
    const initializeServices = async () => {
      try {
        await adService.initialize();
        await iapService.initialize();
        await checkPremiumStatus();
        console.log('[App] Services initialized');
      } catch (error) {
        console.error('[App] Service initialization failed:', error);
      }
    };
    initializeServices();
  }, []);

  useEffect(() => {
    try {
      const storedItineraries = localStorage.getItem('travel_ai_saved');
      if (storedItineraries) setSavedItineraries(JSON.parse(storedItineraries));

      const storedBoxes = localStorage.getItem('travel_ai_boxes');
      if (storedBoxes) setTripBoxes(JSON.parse(storedBoxes));

      const storedDocs = localStorage.getItem('travel_ai_docs');
      if (storedDocs) setDocuments(JSON.parse(storedDocs));

      const storedWish = localStorage.getItem('travel_ai_wishlist');
      if (storedWish) setWishlist(JSON.parse(storedWish));
    } catch (e) {
      console.warn("Storage hydration failed", e);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('travel_ai_saved', JSON.stringify(savedItineraries));
  }, [savedItineraries]);

  useEffect(() => {
    localStorage.setItem('travel_ai_boxes', JSON.stringify(tripBoxes));
    localStorage.setItem('travel_ai_docs', JSON.stringify(documents));
    localStorage.setItem('travel_ai_wishlist', JSON.stringify(wishlist));
  }, [tripBoxes, documents, wishlist]);

  const handleGenerate = async (formData: TravelDetails) => {
    if (!canGenerate()) {
      setShowPaywall(true);
      return;
    }
    
    setDetails(formData);
    setAppState(AppState.GENERATING);
    setError(null);
    try {
      // 🔥 Pass language to AI
      const result = await generateTravelItinerary(formData, language);
      setItinerary(result);
      incrementGeneration();
      setAppState(AppState.READY);
    } catch (err: any) {
      setError(err.message || 'Failed to generate itinerary.');
      setAppState(AppState.ERROR);
    }
  };

  const handleUpdateItinerary = (updated: Itinerary) => {
    setItinerary(updated);
    setSavedItineraries(prev => {
      const exists = prev.some(i => i.id === updated.id);
      if (exists) {
        return prev.map(item => item.id === updated.id ? updated : item);
      }
      return prev;
    });
  };

  const handleSave = (item: Itinerary) => {
    setSavedItineraries(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) {
        return prev.map(i => i.id === item.id ? item : i);
      }
      return [item, ...prev];
    });
  };

  const handleOpenSaved = (item: Itinerary) => {
    setItinerary(item);
    setAppState(AppState.VIEWING);
  };

  const handleAddToWishlist = async (name: string) => {
    const info = await getCountryInfo(name);
    const newItem: WishlistItem = {
      id: generateId(),
      name,
      status: 'wish',
      addedAt: Date.now(),
      emoji: info.emoji,
      countryCode: info.countryCode
    };
    setWishlist(prev => [newItem, ...prev]);
  };

  const handleToggleWishlist = (id: string) => {
    setWishlist(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, status: item.status === 'wish' ? 'visited' : 'wish' };
      }
      return item;
    }));
  };

  const handleDeleteWishlist = (id: string) => {
    setWishlist(prev => prev.filter(item => item.id !== id));
  };

  const handleCreateBox = (box: TripBox) => {
    setTripBoxes(prev => [box, ...prev]);
  };

  const handleDeleteBox = (id: string) => {
    setTripBoxes(prev => prev.filter(b => b.id !== id));
    setDocuments(prev => prev.filter(d => d.boxId !== id));
  };

  const handleUploadDocument = (doc: TravelDocument) => {
    if (!checkStorageQuota()) return;
    setDocuments(prev => [doc, ...prev]);
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  const handleClearData = () => {
    localStorage.clear();
    setSavedItineraries([]);
    setTripBoxes([]);
    setDocuments([]);
    setWishlist([]);
    setItinerary(null);
    setDetails(null);
    setAppState(AppState.HOME);
    alert('Application data has been reset.');
  };

  return (
    <div className="min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white">
      {appState === AppState.HOME && (
        <HomeScreen
          onStartPlanning={() => setAppState(AppState.PLANNING)}
          onViewSaved={() => setAppState(AppState.SAVED_LIST)}
          onViewDocuments={() => setAppState(AppState.DOCUMENTS)}
          onViewWishlist={() => setAppState(AppState.WISHLIST)}
          onSettings={() => setAppState(AppState.SETTINGS)}
        />
      )}

      {appState === AppState.PLANNING && (
        <InputScreen
          onGenerate={handleGenerate}
          onBack={() => setAppState(AppState.HOME)}
        />
      )}

      {(appState === AppState.GENERATING || appState === AppState.ERROR) && (
        <LoadingScreen error={error} onCancel={() => setAppState(AppState.HOME)} />
      )}

      {appState === AppState.READY && itinerary && (
        <ReadyScreen itinerary={itinerary} onView={() => setAppState(AppState.VIEWING)} />
      )}

      {appState === AppState.VIEWING && itinerary && (
        <ItineraryScreen
          itinerary={itinerary}
          onRestart={() => setAppState(AppState.HOME)}
          onSave={handleSave}
          onUpdateItinerary={handleUpdateItinerary}
          onViewSaved={() => setAppState(AppState.SAVED_LIST)}
          onStartPlanning={() => setAppState(AppState.PLANNING)}
          onViewDocuments={() => setAppState(AppState.DOCUMENTS)}
          isSaved={!!savedItineraries.find(i => i.id === itinerary.id)}
        />
      )}

      {appState === AppState.SAVED_LIST && (
        <SavedItinerariesScreen
          savedItineraries={savedItineraries}
          onOpen={handleOpenSaved}
          onDelete={id => setSavedItineraries(prev => prev.filter(i => i.id !== id))}
          onBack={() => setAppState(AppState.HOME)}
          onStartPlanning={() => setAppState(AppState.PLANNING)}
          onViewDocuments={() => setAppState(AppState.DOCUMENTS)}
        />
      )}

      {appState === AppState.DOCUMENTS && (
        <DocumentsScreen
          tripBoxes={tripBoxes}
          documents={documents}
          onCreateBox={handleCreateBox}
          onDeleteBox={handleDeleteBox}
          onUpload={handleUploadDocument}
          onDeleteDoc={handleDeleteDocument}
          onBack={() => setAppState(AppState.HOME)}
          onStartPlanning={() => setAppState(AppState.PLANNING)}
          onViewSaved={() => setAppState(AppState.SAVED_LIST)}
        />
      )}

      {appState === AppState.WISHLIST && (
        <WishlistScreen
          wishlist={wishlist}
          onAdd={handleAddToWishlist}
          onToggle={handleToggleWishlist}
          onDelete={handleDeleteWishlist}
          onBack={() => setAppState(AppState.HOME)}
          onStartPlanning={() => setAppState(AppState.PLANNING)}
          onViewSaved={() => setAppState(AppState.SAVED_LIST)}
          onViewDocuments={() => setAppState(AppState.DOCUMENTS)}
        />
      )}
      {appState === AppState.SETTINGS && (
        <SettingsScreen
          onBack={() => setAppState(AppState.HOME)}
          onClearData={handleClearData}
        />
      )}
      
      <PremiumModal 
        isOpen={showPaywall} 
        onClose={() => setShowPaywall(false)} 
        trigger="limit_reached"
      />
      
      {!isPremium && appState === AppState.HOME && (
        <div className="fixed bottom-4 left-4 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg text-sm">
          <span className="text-gray-600">Free: </span>
          <span className={`font-semibold ${getRemainingGenerations() === 0 ? 'text-red-500' : 'text-green-600'}`}>
            {getRemainingGenerations()}
          </span>
          <span className="text-gray-600">/{isPremium ? '∞' : '3'} generations</span>
          <button 
            onClick={() => setShowPaywall(true)}
            className="ml-2 text-blue-600 font-medium hover:underline"
          >
            Upgrade
          </button>
        </div>
      )}
      
      {(appState === AppState.PLANNING || appState === AppState.VIEWING || appState === AppState.READY) && (
        <ChatOverlay locationContext={itinerary?.destination || details?.departure || 'Unknown Location'} />
      )}
    </div>
  );
};

// Error Boundary Component
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean, error: Error | null}> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 20, color: 'red' }}>
          <h1>Something went wrong.</h1>
          <pre>{this.state.error?.toString()}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

// Wrap with Provider & ErrorBoundary
const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <InnerApp />
      </LanguageProvider>
    </ErrorBoundary>
  );
};

export default App;
