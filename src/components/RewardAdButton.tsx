import React, { useState } from 'react';
import { adService } from '../services/adService';

interface RewardAdButtonProps {
  onRewardEarned: () => void;
  disabled?: boolean;
  className?: string;
}

export const RewardAdButton: React.FC<RewardAdButtonProps> = ({ 
  onRewardEarned, 
  disabled = false,
  className = ''
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleWatchAd = async () => {
    setIsLoading(true);
    try {
      const rewardEarned = await adService.showRewardAd();
      if (rewardEarned) {
        onRewardEarned();
      } else {
        // User skipped or ad failed
        alert('Please watch the full video to save your itinerary.');
      }
    } catch (error) {
      console.error('Reward ad error:', error);
      alert('Sorry, ad could not be loaded. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleWatchAd}
      disabled={disabled || isLoading}
      className={`
        flex items-center justify-center gap-2 
        px-6 py-3 rounded-xl
        bg-gradient-to-r from-yellow-400 to-orange-500
        text-white font-semibold
        shadow-lg hover:shadow-xl
        transform hover:scale-[1.02]
        transition-all
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
    >
      <span className="text-xl">📺</span>
      <span>{isLoading ? 'Loading...' : 'Watch Ad to Save'}</span>
    </button>
  );
};

// Alternative: Compact version for inline use
export const CompactRewardButton: React.FC<RewardAdButtonProps> = ({ 
  onRewardEarned, 
  disabled = false 
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleWatchAd = async () => {
    setIsLoading(true);
    try {
      const rewardEarned = await adService.showRewardAd();
      if (rewardEarned) {
        onRewardEarned();
      }
    } catch (error) {
      console.error('Reward ad error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handleWatchAd}
      disabled={disabled || isLoading}
      className="flex items-center gap-2 px-4 py-2 bg-yellow-400/20 text-yellow-600 rounded-lg text-sm font-medium hover:bg-yellow-400/30 transition-colors disabled:opacity-50"
    >
      <span>📺</span>
      <span>{isLoading ? 'Loading...' : 'Watch ad'}</span>
    </button>
  );
};

export default RewardAdButton;