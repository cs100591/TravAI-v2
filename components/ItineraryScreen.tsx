import React, { useState } from 'react';
import { Itinerary, Activity, DayPlan, Comment } from '../types';
import { hydrateActivity, generateMissionReport } from '../aiService';
import { useLanguage } from '../src/contexts/LanguageContext';
import useSubscriptionStore from '../src/store/subscriptionStore';
import { generateId } from '../src/utils/id';

interface ItineraryScreenProps {
  itinerary: Itinerary;
  onRestart: () => void;
  onSave: (item: Itinerary) => void;
  onUpdateItinerary: (item: Itinerary) => void;
  onViewSaved: () => void;
  onStartPlanning: () => void;
  onViewDocuments: () => void;
  isSaved: boolean;
}

const sortActivities = (activities: Activity[]) => {
  return [...activities].sort((a, b) => {
    const timeA = a.time.includes(':') ? a.time.padStart(5, '0') : a.time;
    const timeB = b.time.includes(':') ? b.time.padStart(5, '0') : b.time;
    return timeA.localeCompare(timeB);
  });
};

const ItineraryScreen: React.FC<ItineraryScreenProps> = ({
  itinerary,
  onRestart,
  onSave,
  onUpdateItinerary,
  onViewSaved,
  onStartPlanning,
  onViewDocuments,
  isSaved
}) => {
  const { t, language } = useLanguage();
  const { canUseJournal, setShowPaywall } = useSubscriptionStore(); // 🔥 Use store
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [justSaved, setJustSaved] = useState(false);
  const [isHydrating, setIsHydrating] = useState<string | null>(null);
  const [missionReport, setMissionReport] = useState<string | null>(null);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);

  const activeDay = itinerary.days[activeDayIndex] || itinerary.days[0];

  const handleCheckIn = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fakeUrl = URL.createObjectURL(e.target.files[0]);
      
      const updatedDays = [...itinerary.days];
      const updatedActivities = [...activeDay.activities];
      
      updatedActivities[idx] = { 
        ...updatedActivities[idx], 
        status: 'completed',
        evidence: [fakeUrl] 
      };
      
      updatedDays[activeDayIndex] = { ...activeDay, activities: updatedActivities };
      onUpdateItinerary({ ...itinerary, days: updatedDays });
    }
  };

  const handleEndMission = async () => {
    // 🔥 Check limits
    if (!canUseJournal()) {
      setShowPaywall(true, 'journal');
      return;
    }

    setIsGeneratingReport(true);
    try {
      const report = await generateMissionReport(itinerary, language);
      setMissionReport(JSON.stringify(report));
    } catch (e) {
      alert("Failed to generate journal.");
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const handleSaveClick = () => {
    onSave(itinerary);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  };

  const handleShare = async () => {
    const shareData = {
      title: itinerary.title || 'Travel Plan',
      text: `Check out my travel plan for ${itinerary.destination}!`,
      url: window.location.href,
    };

    if (navigator.share && (navigator as any).canShare?.(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (err: any) {
        if (err.name !== 'AbortError') console.warn('Sharing encountered an issue:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied to clipboard!');
      } catch (e) {
        console.error('Clipboard fallback failed', e);
      }
    }
  };

  const exportToPDF = () => {
    window.print();
  };

  const deleteActivity = (idx: number) => {
    const updatedDays = [...itinerary.days];
    updatedDays[activeDayIndex] = {
      ...activeDay,
      activities: activeDay.activities.filter((_, i) => i !== idx)
    };
    onUpdateItinerary({ ...itinerary, days: updatedDays });
  };

  const addActivity = () => {
    const newActivity: Activity = {
      time: '12:00',
      title: 'New Activity',
      description: 'Tap ✨ to auto-fill details',
      type: 'attraction',
      address: ''
    };
    const updatedDays = [...itinerary.days];
    const newActivities = sortActivities([...activeDay.activities, newActivity]);
    updatedDays[activeDayIndex] = {
      ...activeDay,
      activities: newActivities
    };
    onUpdateItinerary({ ...itinerary, days: updatedDays });
  };

  const updateActivityField = (idx: number, field: keyof Activity, value: string) => {
    const updatedDays = [...itinerary.days];
    let updatedActivities = [...activeDay.activities];
    updatedActivities[idx] = { ...updatedActivities[idx], [field]: value };

    if (field === 'time') {
      updatedActivities = sortActivities(updatedActivities);
    }

    updatedDays[activeDayIndex] = { ...activeDay, activities: updatedActivities };
    onUpdateItinerary({ ...itinerary, days: updatedDays });
  };

  const handleHydrate = async (idx: number) => {
    const activity = activeDay.activities[idx];
    if (!activity.title || activity.title === 'New Activity') return;

    setIsHydrating(activity.title);
    try {
      const metadata = await hydrateActivity(activity.title, itinerary.destination, language);
      const updatedDays = [...itinerary.days];
      let updatedActivities = [...activeDay.activities];
      updatedActivities[idx] = { ...updatedActivities[idx], ...metadata };
      updatedActivities = sortActivities(updatedActivities);

      updatedDays[activeDayIndex] = { ...activeDay, activities: updatedActivities };
      onUpdateItinerary({ ...itinerary, days: updatedDays });
    } catch (e) {
      console.error("Hydration failed", e);
    } finally {
      setIsHydrating(null);
    }
  };

  if (!activeDay) return null;

  if (missionReport) {
    const reportData = typeof missionReport === 'string' ? JSON.parse(missionReport) : missionReport; 

    return (
      <div className="bg-[#f0f0f0] text-black h-screen w-full flex flex-col overflow-hidden fixed inset-0 z-[100]">
        <div className="bg-white px-6 py-4 border-b border-black/10 flex justify-between items-center shadow-sm z-10">
          <h2 className="font-display font-black text-sm uppercase tracking-widest">{t('report_title')}</h2>
          <button onClick={() => setMissionReport(null)}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 pb-20">
          <div className="max-w-md mx-auto bg-white shadow-xl p-8 min-h-[600px] relative">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')] opacity-50 pointer-events-none"></div>
            
            <div className="text-center mb-12 border-b-2 border-black pb-8">
              <span className="font-mono text-[9px] uppercase tracking-[0.4em] text-gray-400">{t('report_official')}</span>
              <h1 className="font-serif text-5xl font-bold mt-4 mb-2 leading-none">{reportData.tripTitle || itinerary.destination}</h1>
              <p className="font-serif italic text-gray-500">{reportData.summary}</p>
            </div>

            <div className="flex flex-col gap-12 relative">
              <div className="absolute left-[15px] top-4 bottom-0 w-[1px] bg-black/10"></div>

              {itinerary.days.map((day, idx) => {
                const dayLog = reportData.days?.find((d: any) => d.day === day.dayNumber);
                const photos = day.activities.flatMap(a => a.evidence || []);

                return (
                  <div key={day.dayNumber} className="relative pl-10">
                    <div className="absolute left-0 top-1 size-8 bg-black text-white rounded-full flex items-center justify-center font-bold font-display text-xs border-4 border-white shadow-sm z-10">
                      {day.dayNumber}
                    </div>
                    
                    <div className="flex flex-col gap-4">
                      <div>
                        <h3 className="font-display font-black text-xs uppercase tracking-widest text-gray-400 mb-1">{day.date}</h3>
                        <p className="font-serif text-lg leading-relaxed">{dayLog?.caption}</p>
                      </div>

                      {photos.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 mt-2 rotate-1">
                          {photos.map((src, pIdx) => (
                            <div key={pIdx} className="bg-white p-2 pb-8 shadow-md border border-black/5 transform hover:rotate-0 transition-all duration-500">
                              <img src={src} className="w-full aspect-square object-cover grayscale hover:grayscale-0 transition-all duration-700" alt="Evidence" />
                              <p className="text-center font-mono text-[8px] mt-2 uppercase tracking-widest text-gray-300">Fig. {idx + 1}.{pIdx + 1}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-4 border border-dashed border-black/10 text-center">
                          <span className="font-mono text-[9px] uppercase text-gray-400">{t('report_no_evidence')}</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-16 pt-8 border-t border-black flex justify-between items-end">
              <div className="flex flex-col">
                <span className="font-display font-black text-2xl uppercase tracking-tighter">TRAV.AI</span>
                <span className="font-mono text-[8px]">Anti-Tourist Protocol</span>
              </div>
              <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://trav.ai" className="size-12 mix-blend-multiply opacity-50" alt="QR" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 shadow-2xl">
          <button 
            onClick={() => alert("Screenshot this to share!")}
            className="h-14 px-8 bg-black text-white font-display font-black uppercase tracking-widest flex items-center gap-3 rounded-full hover:scale-105 transition-all"
          >
            <span className="material-symbols-outlined text-sm">ios_share</span>
            {t('report_share')}
          </button>
        </div>
      </div>
    );
  }

  // Simplified DocumentView for brevity, assume similar translation logic needed if used
  const DocumentView = () => <div />;

  return (
    <div className={`relative flex h-full min-h-screen w-full flex-col max-w-md mx-auto shadow-2xl animate-fade-in ${isPreviewMode ? 'bg-white max-w-none pb-20' : 'bg-white pb-24 overflow-x-hidden'}`}>

      {!isPreviewMode && <div className="fixed inset-0 bg-watermark pointer-events-none z-0 opacity-40"></div>}

      {!isPreviewMode && (
        <>
          {selectedActivity && !isEditing && (
            <div
              className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 backdrop-blur-sm animate-fade-in no-print"
              onClick={() => setSelectedActivity(null)}
            >
              <div
                className="w-full max-w-md bg-white border-t-2 border-black p-8 pb-12 animate-fade-in-up"
                onClick={e => e.stopPropagation()}
              >
                <div className="flex justify-between items-start mb-8">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-black/30">{selectedActivity.time} • {selectedActivity.type}</span>
                    <h3 className="font-serif text-4xl font-bold leading-none">{selectedActivity.title}</h3>
                  </div>
                  <button onClick={() => setSelectedActivity(null)} className="size-10 flex items-center justify-center border border-black hover:bg-black hover:text-white transition-all">
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
                
                {selectedActivity.status === 'completed' && selectedActivity.evidence && (
                  <div className="mb-6">
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-green-600 font-bold mb-2 block">{t('itinerary_logged')}</span>
                    <img src={selectedActivity.evidence[0]} className="w-full h-32 object-cover border border-black grayscale hover:grayscale-0 transition-all" alt="Evidence" />
                  </div>
                )}

                <div className="flex flex-col gap-8">
                  <p className="text-gray-500 leading-relaxed italic">"{selectedActivity.description}"</p>
                  
                  {selectedActivity.tips && (
                    <div className="bg-yellow-50 p-4 border-l-2 border-black">
                      <p className="font-display font-black text-xs uppercase tracking-widest text-orange-800 mb-1">{t('itinerary_local_intel')}</p>
                      <p className="text-xs font-medium text-black/80">{selectedActivity.tips}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-2 border-black pt-safe no-print relative">
            <div className="flex items-center px-6 py-4 justify-between relative z-10">
              <button onClick={onRestart} className="text-black hover:opacity-50 transition-opacity">
                <span className="material-symbols-outlined text-2xl">close</span>
              </button>
              <div className="flex flex-col items-center">
                <h2 className="font-display font-black text-xl tracking-tighter uppercase">{itinerary.destination}</h2>
                <div className="flex gap-4 mt-1">
                  <button onClick={() => setIsEditing(!isEditing)} className="text-[9px] font-mono font-black uppercase tracking-widest border-b border-black leading-none">
                    {isEditing ? t('itinerary_done') : t('itinerary_edit')}
                  </button>
                  <button onClick={() => setIsShareOpen(true)} className="text-[9px] font-mono font-black uppercase tracking-widest border-b border-black leading-none">
                    {t('itinerary_export')}
                  </button>
                </div>
              </div>
              <button onClick={handleSaveClick} className={`transition-all duration-300 ${(isSaved && !isEditing) || justSaved ? 'text-black' : 'text-gray-200 hover:text-black'}`}>
                <span className={`material-symbols-outlined text-2xl ${((isSaved && !isEditing) || justSaved) ? 'fill-1' : ''}`}>
                  {((isSaved && !isEditing) || justSaved) ? 'bookmark_added' : 'bookmark'}
                </span>
              </button>
            </div>

            <div className="flex gap-10 px-6 pb-3 overflow-x-auto no-scrollbar snap-x items-center relative z-10">
              {itinerary.days.map((day, idx) => (
                <button key={idx} onClick={() => setActiveDayIndex(idx)} className={`relative shrink-0 snap-start transition-all ${activeDayIndex === idx ? 'text-black opacity-100 scale-110 font-bold' : 'text-gray-300 opacity-60'}`}>
                  <span className="font-serif text-xl italic leading-none">0{day.dayNumber}</span>
                  {day.comments && day.comments.length > 0 && (
                    <div className="absolute -top-1 -right-2 size-1.5 bg-black rounded-full"></div>
                  )}
                </button>
              ))}
              <button onClick={() => setIsCommentsOpen(true)} className="ml-auto text-gray-200 hover:text-black">
                <span className="material-symbols-outlined text-xl">group</span>
              </button>
            </div>
          </header>

          <main className="flex-1 px-6 pt-10 no-scrollbar relative z-10 pb-32">
            <div className="mb-12">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-black/30">{t('itinerary_phase')}</span>
                <p className="text-[10px] font-mono uppercase tracking-widest text-black/30">{activeDay.date}</p>
              </div>
              <h1 className="font-serif text-5xl leading-[0.85] font-bold mb-4">{activeDay.theme}</h1>
              <div className="h-[2px] w-12 bg-black"></div>
            </div>

            <div className="flex flex-col relative">
              {activeDay.activities.map((activity, idx) => (
                <div
                  key={`${activity.time}-${idx}`}
                  className={`relative pl-0 pb-12 animate-fade-in-up group ${isEditing ? 'border-l-2 border-black/10 pl-6' : 'cursor-pointer'}`}
                  style={{ animationDelay: `${idx * 0.1}s` }}
                  onClick={() => !isEditing && setSelectedActivity(activity)}
                >
                  <div className="flex items-start justify-between mb-4 border-b border-black/5 pb-2 group-hover:border-black transition-colors">
                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <input
                          type="time"
                          className="font-display text-[11px] font-black uppercase tracking-widest border border-black/10 px-2 py-1 bg-white rounded-none"
                          value={activity.time}
                          onChange={(e) => updateActivityField(idx, 'time', e.target.value)}
                        />
                      </div>
                    ) : (
                      <span className="font-display text-xs font-black uppercase tracking-widest">{activity.time}</span>
                    )}

                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-black/20 group-hover:text-black transition-colors">
                        {activity.type}
                      </span>
                      {isEditing && (
                        <button onClick={(e) => { e.stopPropagation(); deleteActivity(idx); }} className="text-red-400 hover:text-red-600 transition-colors">
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col">
                    <div className="flex items-start gap-4 mb-3">
                      <div className="pt-1">
                        <span className="material-symbols-outlined text-[20px] text-black transition-transform group-hover:scale-110">
                          {activity.icon || 'circle'}
                        </span>
                      </div>
                      {isEditing ? (
                        <div className="flex-1 flex items-center gap-2">
                          <input
                            className="flex-1 font-serif text-2xl font-bold border-b border-black/10 bg-transparent"
                            value={activity.title}
                            onChange={(e) => updateActivityField(idx, 'title', e.target.value)}
                          />
                          <button onClick={() => handleHydrate(idx)} className="size-8 flex items-center justify-center border border-black">
                            <span className="material-symbols-outlined text-sm">auto_awesome</span>
                          </button>
                        </div>
                      ) : (
                        <h3 className="font-serif text-3xl leading-none group-hover:italic transition-all">{activity.title}</h3>
                      )}
                    </div>

                    <p className="text-sm text-gray-500 font-medium leading-relaxed lowercase mb-2 pl-9 line-clamp-2">
                      {activity.description}
                    </p>

                    {activity.tips && !isEditing && (
                      <div className="ml-9 mt-2 mb-4 flex items-start gap-2">
                        <span className="material-symbols-outlined text-xs text-orange-600 mt-0.5">warning</span>
                        <p className="text-[10px] font-bold text-orange-800 uppercase tracking-tight">
                          {t('itinerary_local_intel')}: <span className="normal-case font-medium text-black/80">{activity.tips}</span>
                        </p>
                      </div>
                    )}

                    {!isEditing && (
                      <div className="ml-9 mt-2 flex justify-end" onClick={e => e.stopPropagation()}>
                        {activity.status === 'completed' ? (
                          <div className="flex items-center gap-2 text-green-600 border border-green-600 px-3 py-1 bg-green-50">
                            <span className="material-symbols-outlined text-sm">check_circle</span>
                            <span className="text-[9px] font-black uppercase tracking-widest">{t('itinerary_logged')}</span>
                          </div>
                        ) : (
                          <label className="flex items-center gap-2 px-4 py-2 border border-black/20 hover:border-black cursor-pointer transition-all active:scale-95 bg-white shadow-sm">
                            <span className="material-symbols-outlined text-sm">add_a_photo</span>
                            <span className="text-[9px] font-black uppercase tracking-widest">{t('itinerary_log_evidence')}</span>
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleCheckIn(idx, e)} />
                          </label>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              <div className="mt-12 mb-12 border-t-2 border-dashed border-black/10 pt-8 text-center pb-safe">
                <p className="text-[10px] font-mono uppercase text-gray-400 mb-4">{t('itinerary_mission_complete_q')}</p>
                <button 
                  onClick={handleEndMission}
                  disabled={isGeneratingReport}
                  className="w-full h-16 bg-red-600 text-white font-display font-black uppercase tracking-widest hover:bg-red-700 transition-all flex items-center justify-center gap-3 shadow-lg"
                >
                  {isGeneratingReport ? (
                    <span className="animate-pulse">{t('itinerary_compiling')}</span>
                  ) : (
                    <>
                      <span className="material-symbols-outlined">flag</span>
                      {t('itinerary_end_mission')}
                    </>
                  )}
                </button>
              </div>
            </div>
          </main>

          <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-md border-t-2 border-black bg-white/95 backdrop-blur-md pb-safe no-print">
            <div className="flex justify-around items-center h-16 px-2">
              <button onClick={onRestart} className="flex flex-1 flex-col items-center justify-center gap-1 text-black/20 hover:text-black transition-colors">
                <span className="material-symbols-outlined text-[24px]">home</span>
                <span className="text-[7px] font-black uppercase tracking-widest">{t('nav_home')}</span>
              </button>
              <button onClick={onStartPlanning} className="flex flex-1 flex-col items-center justify-center gap-1 text-black/20 hover:text-black transition-colors">
                <span className="material-symbols-outlined text-[24px]">map_search</span>
                <span className="text-[7px] font-black uppercase tracking-widest">{t('nav_plan')}</span>
              </button>
              <button onClick={onViewSaved} className="flex flex-1 flex-col items-center justify-center gap-1 text-black/20 hover:text-black transition-colors">
                <span className="material-symbols-outlined text-[24px]">bookmarks</span>
                <span className="text-[7px] font-black uppercase tracking-widest">{t('nav_saved')}</span>
              </button>
              <button onClick={onViewDocuments} className="flex flex-1 flex-col items-center justify-center gap-1 text-black/20 hover:text-black transition-colors">
                <span className="material-symbols-outlined text-[24px]">description</span>
                <span className="text-[9px] font-black uppercase tracking-widest">{t('nav_saved')}</span>
              </button>
            </div>
          </nav>
        </>
      )}
    </div>
  );
};

export default ItineraryScreen;
