import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { iapService } from '../services/iapService';
import { LIMITS } from '../config/constants';

interface SubscriptionState {
  isPremium: boolean;
  isLoading: boolean;
  
  dailyGenerations: number;
  dailyChatCount: number;
  lastResetDate: string;
  
  maxDailyGenerations: number;
  maxDailyChat: number;
  
  setPremium: (value: boolean) => void;
  checkPremiumStatus: () => Promise<void>;
  
  incrementGeneration: () => void;
  incrementChat: () => void;
  
  canGenerate: () => boolean;
  canChat: () => boolean;
  canUseJournal: () => boolean;
  
  getRemainingGenerations: () => number;
  getRemainingChats: () => number;
  
  showPaywall: boolean;
  paywallTrigger: 'limit' | 'journal' | 'chat';
  setShowPaywall: (value: boolean, trigger?: 'limit' | 'journal' | 'chat') => void;
  
  _checkReset: () => boolean;
}

const getToday = () => new Date().toISOString().split('T')[0];

export const useSubscriptionStore = create<SubscriptionState>()(
  persist(
    (set, get) => ({
      isPremium: false,
      isLoading: false,
      
      dailyGenerations: 0,
      dailyChatCount: 0,
      lastResetDate: getToday(),
      
      maxDailyGenerations: LIMITS.MAX_DAILY_GENERATIONS,
      maxDailyChat: LIMITS.MAX_DAILY_CHAT,
      
      showPaywall: false,
      paywallTrigger: 'limit',

      setPremium: (value: boolean) => {
        set({ isPremium: value });
      },

      checkPremiumStatus: async () => {
        set({ isLoading: true });
        try {
          const isPremium = await iapService.isPremium();
          set({ isPremium }); 
        } catch (error) {
          console.error('Failed to check premium status:', error);
          set({ isPremium: false });
        } finally {
          set({ isLoading: false });
        }
      },

      _checkReset: () => {
        const today = getToday();
        const { lastResetDate } = get();
        if (today !== lastResetDate) {
          set({ 
            dailyGenerations: 0, 
            dailyChatCount: 0, 
            lastResetDate: today 
          });
          return true;
        }
        return false;
      },

      incrementGeneration: () => {
        const { isPremium, dailyGenerations } = get();
        get()._checkReset();
        if (!isPremium) {
          set({ dailyGenerations: dailyGenerations + 1 });
        }
      },

      incrementChat: () => {
        const { isPremium, dailyChatCount } = get();
        get()._checkReset();
        if (!isPremium) {
          set({ dailyChatCount: dailyChatCount + 1 });
        }
      },

      canGenerate: () => {
        const { isPremium, dailyGenerations, maxDailyGenerations } = get();
        get()._checkReset();
        return isPremium || dailyGenerations < maxDailyGenerations;
      },

      canChat: () => {
        const { isPremium, dailyChatCount, maxDailyChat } = get();
        get()._checkReset();
        return isPremium || dailyChatCount < maxDailyChat;
      },

      canUseJournal: () => {
        const { isPremium } = get();
        return isPremium;
      },

      getRemainingGenerations: () => {
        const { isPremium, dailyGenerations, maxDailyGenerations } = get();
        get()._checkReset();
        if (isPremium) return 999;
        return Math.max(0, maxDailyGenerations - dailyGenerations);
      },

      getRemainingChats: () => {
        const { isPremium, dailyChatCount, maxDailyChat } = get();
        get()._checkReset();
        if (isPremium) return 999;
        return Math.max(0, maxDailyChat - dailyChatCount);
      },

      setShowPaywall: (value: boolean, trigger: 'limit' | 'journal' | 'chat' = 'limit') => {
        set({ showPaywall: value, paywallTrigger: trigger });
      },
    }),
    {
      name: 'travai-subscription-storage-v4',
      partialize: (state) => ({
        isPremium: state.isPremium,
        dailyGenerations: state.dailyGenerations,
        dailyChatCount: state.dailyChatCount,
        lastResetDate: state.lastResetDate,
      }),
    }
  )
);

export default useSubscriptionStore;
