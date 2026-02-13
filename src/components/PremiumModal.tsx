import React, { useState, useEffect } from 'react';
import { iapService } from '../services/iapService';
import useSubscriptionStore from '../store/subscriptionStore';

interface PremiumModalProps {
  isOpen: boolean;
  onClose: () => void;
  trigger?: 'limit_reached' | 'manual' | 'export';
}

const PREMIUM_PRODUCT_ID = 'travai_premium_lifetime';

export const PremiumModal: React.FC<PremiumModalProps> = ({ 
  isOpen, 
  onClose, 
  trigger = 'manual' 
}) => {
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const { setPremium } = useSubscriptionStore();

  const productDetails = iapService.getProductDetails();

  const handlePurchase = async () => {
    setIsPurchasing(true);
    try {
      const success = await iapService.purchase(PREMIUM_PRODUCT_ID);
      if (success) {
        setPremium(true);
        onClose();
        alert('Thank you for upgrading to TravAI Pro! 🎉');
      }
    } catch (error) {
      console.error('Purchase error:', error);
    } finally {
      setIsPurchasing(false);
    }
  };

  const handleRestore = async () => {
    setIsRestoring(true);
    try {
      const restored = await iapService.restore();
      if (restored) {
        setPremium(true);
        onClose();
        alert('Your purchase has been restored! 🎉');
      } else {
        alert('No previous purchase found.');
      }
    } catch (error) {
      console.error('Restore error:', error);
    } finally {
      setIsRestoring(false);
    }
  };

  const getTriggerMessage = () => {
    switch (trigger) {
      case 'limit_reached':
        return "You've reached your free generation limit. Upgrade to continue planning your adventures!";
      case 'export':
        return "Export and sharing features are available with TravAI Pro.";
      default:
        return "Unlock the full potential of AI travel planning.";
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-md w-full mx-4 overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-center">
          <div className="text-5xl mb-2">✨</div>
          <h2 className="text-2xl font-bold text-white mb-1">Upgrade to TravAI Pro</h2>
          <p className="text-white/90 text-sm">Unlock unlimited AI travel planning</p>
        </div>

        {/* Content */}
        <div className="p-6">
          <p className="text-gray-600 text-center mb-6">{getTriggerMessage()}</p>

          {/* Features */}
          <div className="space-y-3 mb-6">
            {[
              'Unlimited itinerary generation',
              'Multi-city trip planning',
              'Export PDF & share',
              'AI-powered packing list',
              'No ads - ever!',
              'Lifetime access'
            ].map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <span className="text-green-500 text-lg">✓</span>
                <span className="text-gray-700">{feature}</span>
              </div>
            ))}
          </div>

          {/* Price */}
          <div className="text-center mb-6">
            <div className="text-4xl font-bold text-gray-900">{productDetails.price}</div>
            <div className="text-gray-500 text-sm mt-1">One-time purchase • Lifetime access</div>
          </div>

          {/* CTA Button */}
          <button
            onClick={handlePurchase}
            disabled={isPurchasing}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all disabled:opacity-50"
          >
            {isPurchasing ? 'Processing...' : `Buy Now - ${productDetails.price}`}
          </button>

          {/* Restore */}
          <button
            onClick={handleRestore}
            disabled={isRestoring}
            className="w-full mt-3 text-gray-500 text-sm py-2 hover:text-gray-700 disabled:opacity-50"
          >
            {isRestoring ? 'Restoring...' : 'Restore Previous Purchase'}
          </button>

          {/* Cancel */}
          <button
            onClick={onClose}
            className="w-full mt-2 text-gray-400 text-sm py-2 hover:text-gray-600"
          >
            Maybe Later
          </button>

          {/* Security note */}
          <p className="text-center text-xs text-gray-400 mt-4">
            🔒 Secured by {navigator.userAgent.includes('iPhone') ? 'Apple' : 'Google'}
          </p>
        </div>
      </div>
    </div>
  );
};

export default PremiumModal;