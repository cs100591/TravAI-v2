// 🔥 MOCK IAP SERVICE (For MVP Launch)
// Replaces cordova-plugin-purchase to fix Xcode build errors

export const iapService = {
  initialize: async () => {
    console.log('[IAP] Mock service initialized');
    return Promise.resolve();
  },

  isPremium: async () => {
    // Check local storage for persistent mock status
    return localStorage.getItem('travai_is_premium') === 'true';
  },

  purchase: async (productId: string) => {
    console.log(`[IAP] Mock purchase request: ${productId}`);
    // Simulate a successful purchase for testing
    // In production, this would trigger Apple Pay
    const confirm = window.confirm("Payment System is in Sandbox Mode.\nUnlock Premium for free?");
    if (confirm) {
      localStorage.setItem('travai_is_premium', 'true');
      window.location.reload(); // Refresh to update UI
      return true;
    }
    return false;
  },

  restore: async () => {
    console.log('[IAP] Mock restore');
    localStorage.setItem('travai_is_premium', 'true');
    window.location.reload();
    return true;
  },

  // 🔥 Fix for TypeError: getProductDetails is not a function
  getProductDetails: () => {
    return {
      price: '$4.99',
      title: 'Premium Upgrade',
      description: 'Unlock unlimited travel guides.'
    };
  }
};
