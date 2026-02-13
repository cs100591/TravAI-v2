import React, { useState, useRef, useEffect } from 'react';
import { chatWithLocal } from '../aiService';
import { useLanguage } from '../src/contexts/LanguageContext';
import useSubscriptionStore from '../src/store/subscriptionStore';

interface ChatOverlayProps {
  locationContext: string;
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const ChatOverlay: React.FC<ChatOverlayProps> = ({ locationContext }) => {
  const { t, language } = useLanguage();
  const { canChat, incrementChat, setShowPaywall } = useSubscriptionStore();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    if (!canChat()) {
      setShowPaywall(true, 'chat');
      return;
    }

    incrementChat();

    const userMsg = { role: 'user' as const, content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      const response = await chatWithLocal(input, locationContext, history, language);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Comms jammed." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-[60] size-16 rounded-full shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all active:translate-y-1 active:shadow-none flex items-center justify-center border-2 border-black ${isOpen ? 'bg-white text-black' : 'bg-black text-white'}`}
      >
        <span className="material-symbols-outlined text-3xl">
          {isOpen ? 'close' : 'support_agent'}
        </span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[60] bg-white flex flex-col animate-fade-in-up">
          {/* Header */}
          <div className="bg-black text-white p-4 pt-safe flex justify-between items-center">
            <div>
              <h3 className="font-display font-black text-xs uppercase tracking-widest">{t('chat_title')}</h3>
              <p className="font-mono text-[9px] text-gray-400">{t('chat_connected')}</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="size-8 flex items-center justify-center bg-white/20 rounded-full">
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 bg-grid pb-20" ref={scrollRef}>
            {messages.length === 0 && (
              <div className="text-center mt-10 opacity-50">
                <span className="material-symbols-outlined text-4xl mb-2 text-black">radar</span>
                <p className="text-[10px] font-mono uppercase whitespace-pre-line text-black">{t('chat_welcome')}</p>
              </div>
            )}
            
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 text-xs leading-relaxed font-medium shadow-sm ${
                  msg.role === 'user' 
                    ? 'bg-black text-white rounded-tl-lg rounded-bl-lg rounded-br-lg' 
                    : 'bg-white text-black border border-black/10 rounded-tr-lg rounded-br-lg rounded-bl-lg'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white p-3 rounded-lg border border-black/10 shadow-sm">
                  <div className="flex gap-1">
                    <div className="size-1.5 bg-black/40 rounded-full animate-bounce"></div>
                    <div className="size-1.5 bg-black/40 rounded-full animate-bounce delay-100"></div>
                    <div className="size-1.5 bg-black/40 rounded-full animate-bounce delay-200"></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input - Fixed at bottom with safe area */}
          <form onSubmit={handleSend} className="p-4 border-t-2 border-black bg-white pb-safe">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t('chat_placeholder') as string}
                // 🔥 Fix: text-base (16px) prevents iOS auto-zoom
                className="flex-1 h-12 px-4 border-2 border-black/10 bg-gray-100 text-black text-base font-medium focus:border-black focus:ring-0 placeholder:text-gray-400 rounded-none transition-colors"
                autoFocus
              />
              <button 
                type="submit" 
                disabled={isLoading}
                className="size-12 bg-black text-white flex items-center justify-center hover:opacity-80 disabled:opacity-50"
              >
                <span className="material-symbols-outlined">send</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default ChatOverlay;
