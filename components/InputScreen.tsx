import React, { useState } from 'react';
import { TravelDetails, TripStop } from '../types';
import { useLanguage } from '../src/contexts/LanguageContext';

interface InputScreenProps {
  onGenerate: (details: TravelDetails) => void;
  onBack: () => void;
}

const InputScreen: React.FC<InputScreenProps> = ({ onGenerate, onBack }) => {
  const { t } = useLanguage();
  const [departure, setDeparture] = useState('');
  const [travelers, setTravelers] = useState<'solo' | 'couple' | 'family' | 'friends'>('solo');

  const today = new Date().toISOString().split('T')[0];
  const [stops, setStops] = useState<TripStop[]>([
    {
      city: '',
      arrivalDate: today,
      arrivalTime: '10:00',
      departureDate: today,
      departureTime: '18:00'
    }
  ]);

  const [interests, setInterests] = useState<string[]>([]);
  const [budget, setBudget] = useState<'budget' | 'standard' | 'luxury'>('standard');
  const [pace, setPace] = useState<'slow' | 'moderate' | 'fast'>('moderate');

  // Dynamic Options from Translation
  const INTEREST_OPTIONS = [
    { id: 'Real Food', label: t('interest_real_food') },
    { id: 'Dark History', label: t('interest_dark_history') },
    { id: 'Hidden Gems', label: t('interest_hidden_gems') },
    { id: 'Zero Tourists', label: t('interest_zero_tourists') },
    { id: 'Dive Bars', label: t('interest_dive_bars') },
    { id: 'Urban Decay', label: t('interest_urban_decay') },
    { id: 'Local Markets', label: t('interest_local_markets') },
    { id: 'Silence', label: t('interest_silence') },
  ];

  const TRAVELER_TYPES = [
    { id: 'solo', label: t('traveler_solo'), icon: 'person' },
    { id: 'couple', label: t('traveler_couple'), icon: 'favorite' },
    { id: 'family', label: t('traveler_family'), icon: 'family_restroom' },
    { id: 'friends', label: t('traveler_friends'), icon: 'group' }
  ];

  const updateStop = (index: number, field: keyof TripStop, value: string) => {
    const newStops = [...stops];
    newStops[index] = { ...newStops[index], [field]: value };

    if (field === 'arrivalDate') {
      if (new Date(value) > new Date(newStops[index].departureDate)) {
        newStops[index].departureDate = value;
      }
    }

    if ((field === 'departureDate' || field === 'departureTime') && index < stops.length - 1) {
      if (field === 'departureDate') {
        newStops[index + 1].arrivalDate = value;
        if (new Date(value) > new Date(newStops[index + 1].departureDate)) {
          newStops[index + 1].departureDate = value;
        }
      }
    }

    setStops(newStops);
  };

  const addStop = () => {
    const lastStop = stops[stops.length - 1];
    setStops([...stops, {
      city: '',
      arrivalDate: lastStop.departureDate,
      arrivalTime: '12:00',
      departureDate: lastStop.departureDate,
      departureTime: '20:00'
    }]);
  };

  const removeStop = (index: number) => {
    if (stops.length <= 1) return;
    setStops(stops.filter((_, i) => i !== index));
  };

  const calculateTotalDuration = () => {
    if (stops.length === 0) return 0;
    const start = new Date(`${stops[0].arrivalDate}T${stops[0].arrivalTime}`);
    const end = new Date(`${stops[stops.length - 1].departureDate}T${stops[stops.length - 1].departureTime}`);
    const diff = end.getTime() - start.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return Math.max(1, days);
  };

  const toggleInterest = (interest: string) => {
    setInterests(prev =>
      prev.includes(interest) ? prev.filter(i => i !== interest) : [...prev, interest]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (stops.some(s => !s.city.trim())) return;

    onGenerate({
      departure,
      stops: stops.filter(s => s.city.trim() !== ''),
      travelers,
      interests, // Sends IDs, AI will understand
      budget,
      pace,
      totalDurationDays: calculateTotalDuration()
    });
  };

  return (
    <div className="relative flex h-full min-h-screen w-full flex-col max-w-md mx-auto bg-white shadow-2xl animate-fade-in overflow-hidden">
      <div className="fixed inset-0 -z-10 bg-white bg-watermark opacity-40"></div>

      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl px-6 py-4 pt-safe flex items-center justify-between border-b-2 border-black transition-all">
        <button onClick={onBack} className="size-10 flex items-center justify-center hover:bg-black hover:text-white transition-all">
          <span className="material-symbols-outlined text-xl">arrow_back</span>
        </button>
        <span className="material-symbols-outlined text-black text-2xl font-black">deployed_code</span>
        <div className="w-10"></div>
      </header>

      <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto no-scrollbar pb-10">
        <div className="px-6 pt-10 flex flex-col gap-12">
          <section>
            <div className="flex flex-col gap-1 mb-8">
              <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-black/30 font-bold">{t('input_origin_label')}</span>
              <input
                required
                className="block w-full border-0 border-b-2 border-black/10 bg-transparent py-4 px-0 text-3xl font-serif font-bold italic text-black focus:border-black focus:ring-0 placeholder:text-gray-200 transition-all rounded-none uppercase"
                placeholder={t('input_origin_placeholder') as string}
                type="text"
                value={departure}
                onChange={(e) => setDeparture(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {TRAVELER_TYPES.map(type => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setTravelers(type.id as any)}
                  className={`flex flex-col items-center justify-center py-4 border-2 transition-all ${travelers === type.id ? 'bg-black text-white border-black shadow-lg scale-105' : 'bg-white border-black/5 text-black/20 hover:border-black/20'
                    }`}
                >
                  <span className="material-symbols-outlined text-xl mb-1">{type.icon}</span>
                  <span className="text-[7px] font-black uppercase tracking-widest">{type.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-6">
            <div className="flex justify-between items-end">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-black/30 font-bold">{t('input_logistics')}</span>
                <h3 className="font-display font-black text-2xl tracking-tighter uppercase">{t('input_timeline')}</h3>
              </div>
              <button
                type="button"
                onClick={addStop}
                className="flex items-center gap-2 px-4 py-2 bg-black text-white text-[9px] font-black uppercase tracking-widest hover:scale-105 transition-all shadow-md active:scale-95"
              >
                <span className="material-symbols-outlined text-[14px]">add</span>
                {t('input_add_waypoint')}
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {stops.map((stop, idx) => (
                <div key={idx} className="relative group animate-fade-in-up">
                  {idx < stops.length - 1 && (
                    <div className="absolute left-[20px] top-[100%] h-4 w-[1px] bg-black/20 z-0"></div>
                  )}

                  <div className="relative bg-white border border-black/5 p-5 shadow-sm hover:shadow-md transition-all group-hover:border-black z-10">
                    <div className="flex items-center gap-4 mb-4">
                      <div className="size-8 border border-black text-black flex items-center justify-center font-display text-[10px] font-bold">
                        0{idx + 1}
                      </div>
                      <input
                        required
                        className="flex-1 border-0 border-b border-black/5 bg-transparent p-0 py-1 text-xl font-serif font-bold text-black focus:border-black focus:ring-0 placeholder:text-gray-300 rounded-none uppercase"
                        placeholder="City"
                        type="text"
                        value={stop.city}
                        onChange={(e) => updateStop(idx, 'city', e.target.value)}
                      />
                      {stops.length > 1 && (
                        <button type="button" onClick={() => removeStop(idx)} className="text-black/10 hover:text-red-500 transition-colors">
                          <span className="material-symbols-outlined text-sm">close</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[7px] uppercase tracking-widest text-black font-black ml-1">{t('input_arrival')}</span>
                        <div className="flex gap-2 bg-gray-50 p-2">
                          <input
                            type="date"
                            className="flex-1 border-0 bg-transparent p-0 text-[10px] font-bold font-display focus:ring-0"
                            value={stop.arrivalDate}
                            onChange={(e) => updateStop(idx, 'arrivalDate', e.target.value)}
                          />
                          <div className="w-[1px] h-3 bg-black/10 self-center"></div>
                          <input
                            type="time"
                            className="w-14 border-0 bg-transparent p-0 text-[10px] font-bold font-display focus:ring-0"
                            value={stop.arrivalTime}
                            onChange={(e) => updateStop(idx, 'arrivalTime', e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[7px] uppercase tracking-widest text-black/20 font-black ml-1">{t('input_departure')}</span>
                        <div className="flex gap-2 bg-gray-50 p-2">
                          <input
                            type="date"
                            className="flex-1 border-0 bg-transparent p-0 text-[10px] font-bold font-display focus:ring-0"
                            value={stop.departureDate}
                            onChange={(e) => updateStop(idx, 'departureDate', e.target.value)}
                          />
                          <div className="w-[1px] h-3 bg-black/10 self-center"></div>
                          <input
                            type="time"
                            className="w-14 border-0 bg-transparent p-0 text-[10px] font-bold font-display focus:ring-0"
                            value={stop.departureTime}
                            onChange={(e) => updateStop(idx, 'departureTime', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between px-6 py-4 bg-black text-white shadow-xl">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">calendar_month</span>
                <span className="font-mono text-[8px] uppercase tracking-widest font-black">{t('input_computed_span')}</span>
              </div>
              <span className="font-display font-black text-xl tracking-tighter">{calculateTotalDuration()} {t('input_days')}</span>
            </div>
          </section>

          <section className="flex flex-col gap-8">
            <div>
              <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-black/30 font-bold mb-4 block">{t('input_vibe')}</span>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map(opt => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => toggleInterest(opt.id)}
                    className={`px-4 py-2 text-[8px] font-black uppercase tracking-widest border transition-all ${interests.includes(opt.id) ? 'bg-black text-white border-black shadow-md' : 'bg-white text-black/40 hover:text-black border-black/5'
                      }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[7px] uppercase tracking-widest text-black/30 font-bold ml-1">{t('input_budget')}</span>
                <div className="flex p-1 bg-gray-100">
                  {(['budget', 'standard', 'luxury'] as const).map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className={`flex-1 py-2 text-[7px] font-black uppercase transition-all ${budget === b ? 'bg-white text-black shadow-sm' : 'text-black/30'}`}
                    >
                      {t(`budget_${b}` as any)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[7px] uppercase tracking-widest text-black/30 font-bold ml-1">{t('input_pace')}</span>
                <div className="flex p-1 bg-gray-100">
                  {(['slow', 'moderate', 'fast'] as const).map(p => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPace(p)}
                      className={`flex-1 py-2 text-[7px] font-black uppercase transition-all ${pace === p ? 'bg-white text-black shadow-sm' : 'text-black/30'}`}
                    >
                      {t(`pace_${p}` as any)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
        <div className="h-32"></div>
      </form>

      <div className="absolute bottom-0 left-0 w-full z-40 bg-white/90 backdrop-blur-xl border-t-2 border-black px-6 py-8 pb-safe">
        <button
          onClick={(e) => handleSubmit(e as any)}
          type="button"
          className="w-full h-20 bg-black text-white font-display font-black uppercase tracking-[0.4em] text-[10px] hover:opacity-90 transition-all flex items-center justify-center gap-4 active:scale-95 group shadow-2xl"
        >
          <span>{t('input_confirm')}</span>
          <div className="size-10 border border-white text-white flex items-center justify-center transition-transform">
            <span className="material-symbols-outlined text-[20px] animate-spin-slow">auto_awesome</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default InputScreen;
