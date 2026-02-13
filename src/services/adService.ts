import { AdMob, AdMobRewardItem, AdOptions } from '@capacitor-community/admob';
import { AD_INTERSTITIAL_INTERVAL } from '../config/constants';

const AD_UNITS = {
  ios: {
    reward: 'ca-app-pub-xxx/xxx',
    interstitial: 'ca-app-pub-xxx/xxx'
  },
  android: {
    reward: 'ca-app-pub-xxx/xxx',
    interstitial: 'ca-app-pub-xxx/xxx'
  }
};

const TEST_AD_UNITS = {
  ios: {
    reward: 'ca-app-pub-3940256099942544/1712485313',
    interstitial: 'ca-app-pub-3940256099942544/4411468910'
  },
  android: {
    reward: 'ca-app-pub-3940256099942544/5224354917',
    interstitial: 'ca-app-pub-3940256099942544/1033173712'
  }
};

const isTestMode = import.meta.env.DEV || false;

class AdService {
  private interstitialCount = 0;

  private getAdUnit(type: 'reward' | 'interstitial'): string {
    const units = isTestMode ? TEST_AD_UNITS : AD_UNITS;
    return units.android[type];
  }

  async initialize(): Promise<void> {
    try {
      await AdMob.initialize({
        initializeForTesting: isTestMode,
      });
      console.log('[AdMob] Initialized successfully');
    } catch (error) {
      console.error('[AdMob] Initialization failed:', error);
    }
  }

  async showRewardAd(): Promise<boolean> {
    try {
      const options: AdOptions = {
        adId: this.getAdUnit('reward'),
        isTesting: isTestMode,
      };

      await AdMob.prepareRewardVideoAd(options);

      return new Promise((resolve) => {
        let resolved = false;
        
        const timeout = setTimeout(() => {
          if (!resolved) {
            resolved = true;
            console.warn('[AdMob] Reward ad timeout');
            resolve(false);
          }
        }, 30000);

        AdMob.showRewardVideoAd()
          .then((reward: AdMobRewardItem) => {
            if (!resolved) {
              resolved = true;
              clearTimeout(timeout);
              console.log('[AdMob] Reward earned:', reward);
              resolve(true);
            }
          })
          .catch((error) => {
            if (!resolved) {
              resolved = true;
              clearTimeout(timeout);
              console.error('[AdMob] Reward ad failed:', error);
              resolve(false);
            }
          });
      });
    } catch (error) {
      console.error('[AdMob] Reward ad failed:', error);
      return false;
    }
  }

  async showInterstitialAd(force = false): Promise<void> {
    this.interstitialCount++;

    if (!force && this.interstitialCount % AD_INTERSTITIAL_INTERVAL !== 0) {
      return;
    }

    try {
      const options: AdOptions = {
        adId: this.getAdUnit('interstitial'),
        isTesting: isTestMode,
      };

      await AdMob.prepareInterstitial(options);
      await AdMob.showInterstitial();
      
      console.log('[AdMob] Interstitial shown');
    } catch (error) {
      console.error('[AdMob] Interstitial failed:', error);
    }
  }

  resetInterstitialCounter(): void {
    this.interstitialCount = 0;
  }
}

export const adService = new AdService();
export default adService;
