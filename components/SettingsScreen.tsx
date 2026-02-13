
import React, { useState } from 'react';
import { useLanguage } from '../src/contexts/LanguageContext';

interface SettingsScreenProps {
    onBack: () => void;
    onClearData: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ onBack, onClearData }) => {
    const { language, setLanguage, t } = useLanguage(); // 🔥 Use Hook
    const [showConfirm, setShowConfirm] = useState(false);

    // Read API Key status (roughly)
    const isDeepSeek = true; 

    return (
        <div className="relative flex h-full min-h-screen w-full flex-col max-w-md mx-auto bg-[#fafafa] animate-fade-in overflow-hidden">
            {/* Background Decor */}
            <div className="fixed inset-0 -z-10 bg-watermark opacity-20"></div>

            {/* Header */}
            <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl px-6 py-4 pt-safe flex items-center justify-between border-b-2 border-black/5 transition-all">
                <button onClick={onBack} className="size-10 flex items-center justify-center hover:bg-black hover:text-white transition-all">
                    <span className="material-symbols-outlined text-xl">arrow_back</span>
                </button>
                <h2 className="font-display font-black text-xs uppercase tracking-widest text-black">Settings / 设置</h2>
                <div className="size-10"></div>
            </header>

            <main className="flex-1 px-6 py-8 flex flex-col gap-8 no-scrollbar overflow-y-auto">

                {/* 🔥 Language Switcher */}
                <section className="bg-white border border-black/5 p-6 shadow-sm">
                    <h3 className="font-display font-black text-[10px] uppercase tracking-widest text-black/40 mb-4">Language / 语言</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => setLanguage('en')}
                            className={`h-12 flex items-center justify-center border font-bold uppercase tracking-widest text-[10px] transition-all ${language === 'en' ? 'bg-black text-white border-black' : 'bg-white text-black border-black/10 hover:border-black'}`}
                        >
                            English
                        </button>
                        <button
                            onClick={() => setLanguage('zh')}
                            className={`h-12 flex items-center justify-center border font-bold uppercase tracking-widest text-[10px] transition-all ${language === 'zh' ? 'bg-black text-white border-black' : 'bg-white text-black border-black/10 hover:border-black'}`}
                        >
                            中文
                        </button>
                    </div>
                </section>

                {/* About Section */}
                <section className="bg-white border border-black/5 p-6 shadow-sm">
                    <h3 className="font-display font-black text-[10px] uppercase tracking-widest text-black/40 mb-4">System Status</h3>
                    <div className="flex flex-col gap-4">
                        <div className="flex justify-between items-center">
                            <span className="font-serif font-bold italic">AI Engine</span>
                            <span className="font-mono text-[10px] uppercase font-bold bg-black text-white px-2 py-1">
                                {isDeepSeek ? 'DeepSeek-V3' : 'Gemini 1.5'}
                            </span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="font-serif font-bold italic">Version</span>
                            <span className="font-mono text-[10px] uppercase font-bold text-gray-400">v1.2.0 (Native)</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="font-serif font-bold italic">Environment</span>
                            <span className="font-mono text-[10px] uppercase font-bold text-gray-400">iOS</span>
                        </div>
                    </div>
                </section>

                {/* Support Section */}
                <section className="bg-white border border-black/5 p-6 shadow-sm">
                    <h3 className="font-display font-black text-[10px] uppercase tracking-widest text-black/40 mb-4">Support</h3>
                    <a href="mailto:support@travelai.com" className="flex items-center gap-4 group">
                        <div className="size-10 bg-black/5 flex items-center justify-center group-hover:bg-black group-hover:text-white transition-all">
                            <span className="material-symbols-outlined">mail</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bold text-sm">Contact Support</span>
                            <span className="text-xs text-gray-400">Get help with your itinerary</span>
                        </div>
                    </a>
                </section>

                {/* Data Management */}
                <section className="bg-white border border-black/5 p-6 shadow-sm border-t-2 border-t-red-500">
                    <h3 className="font-display font-black text-[10px] uppercase tracking-widest text-red-500 mb-4">Danger Zone</h3>

                    {!showConfirm ? (
                        <button
                            onClick={() => setShowConfirm(true)}
                            className="w-full py-4 border border-red-200 text-red-500 font-bold uppercase tracking-widest text-[10px] hover:bg-red-50 transition-all flex items-center justify-center gap-2"
                        >
                            <span className="material-symbols-outlined text-sm">delete_forever</span>
                            Reset Application Data
                        </button>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <p className="text-center text-xs text-red-500 font-bold mb-2">Are you sure? This deletes ALL saved trips.</p>
                            <button
                                onClick={onClearData}
                                className="w-full py-4 bg-red-500 text-white font-bold uppercase tracking-widest text-[10px] hover:opacity-90 transition-all"
                            >
                                Confirm Reset
                            </button>
                            <button
                                onClick={() => setShowConfirm(false)}
                                className="w-full py-2 text-gray-400 font-bold uppercase tracking-widest text-[10px] hover:text-black transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    )}
                </section>

            </main>

            <div className="py-6 text-center">
                <p className="font-mono text-[8px] uppercase tracking-widest text-gray-300">
                    TravelAI Corp © 2026
                </p>
            </div>
        </div>
    );
};

export default SettingsScreen;
