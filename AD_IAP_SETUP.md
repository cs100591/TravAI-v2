# TravAI - Ad & IAP Integration Setup

## 📦 Required Dependencies

### Install Capacitor Plugins

```bash
cd "/Users/cssee/Dev/Travel Itenary/travelai-itinerary-generator 2"

# AdMob Plugin
npm install @capacitor-community/admob

# In-App Purchase Plugin
npm install @capacitor-community/in-app-purchase-2

# State Management (if not already installed)
npm install zustand
npm install zustand/middleware

# Sync Capacitor
npx cap sync ios
npx cap sync android
```

---

## 🔧 iOS Setup

### 1. Update Podfile (if needed)
```bash
cd ios/App
pod install --repo-update
```

### 2. Add to Info.plist
Add these keys to `ios/App/App/Info.plist`:

```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-3940256099942544~1458002511</string>

<key>SKAdNetworkItems</key>
<array>
  <dict>
    <key>SKAdNetworkIdentifier</key>
    <string>cstr6suwn9.skadnetwork</string>
  </dict>
  <dict>
    <key>SKAdNetworkIdentifier</key>
    <string>4fzdc2evr5.skadnetwork</string>
  </dict>
</array>
```

### 3. Configure App Store
1. Open App Store Connect
2. Go to your app → Features → In-App Purchases
3. Create new product:
   - Reference Name: "TravAI Pro"
   - Product ID: `travai_pro_upgrade` (must match code)
   - Type: Non-Consumable
   - Price: RM29.90
   - Display Name: "TravAI Pro"
   - Description: "Unlock unlimited itinerary generation and remove ads"

---

## 🔧 Android Setup

### 1. Update AndroidManifest.xml
Add to `android/app/src/main/AndroidManifest.xml`:

```xml
<manifest>
    <!-- Add inside manifest tag -->
    <uses-permission android:name="android.permission.INTERNET" />
    
    <application>
        <!-- Add meta-data for AdMob -->
        <meta-data
            android:name="com.google.android.gms.ads.APPLICATION_ID"
            android:value="ca-app-pub-3940256099942544~3347511713" />
    </application>
</manifest>
```

### 2. Configure Google Play Console
1. Open Google Play Console
2. Go to Monetize → Products → In-app products
3. Create managed product:
   - Product ID: `travai_pro_upgrade`
   - Type: Non-consumable
   - Price: RM29.90
   - Name: "TravAI Pro"
   - Description: "Unlock unlimited itinerary generation and remove ads"

### 3. Add Testers
1. Go to Google Play Console → Monetize → Settings
2. Add license testing emails
3. Enable "License test response: RESPOND_NORMALLY"

---

## 🧪 Testing

### Test Ad Units (Development)
The code already uses test ad IDs. No changes needed for testing.

### Test IAP (iOS)
1. Create Sandbox Tester account in App Store Connect
2. Sign out of regular App Store on test device
3. Sign in with Sandbox Tester account
4. Make purchase (won't be charged)

### Test IAP (Android)
1. Add tester's email to License Testing
2. Use test product ID or real product with test account
3. Purchases will show as "Test card, always approves"

---

## 📱 Ad Unit IDs (Replace before release!)

### Current: TEST IDs (safe for development)
The code uses Google's official test ad units.

### Production: Replace in `src/services/adService.ts`

**iOS:**
- Reward: `ca-app-pub-xxxxxxxx/xxxxxxxx`
- Interstitial: `ca-app-pub-xxxxxxxx/xxxxxxxx`

**Android:**
- Reward: `ca-app-pub-xxxxxxxx/xxxxxxxx`
- Interstitial: `ca-app-pub-xxxxxxxx/xxxxxxxx`

Get your Ad Unit IDs from: https://apps.admob.com

---

## 🎯 Features Implemented

### ✅ Ad Integration
- [x] Reward Video Ads (watch to save)
- [x] Interstitial Ads (occasional)
- [x] AdMob SDK initialization
- [x] Test mode for development

### ✅ IAP Integration
- [x] One-time purchase (RM29.9)
- [x] Premium status tracking
- [x] Restore purchases
- [x] Paywall modal
- [x] Purchase button

### ✅ Free Tier Limits
- [x] 3 generations per month (free)
- [x] Unlimited (premium)
- [x] Remaining count badge
- [x] Upgrade prompt

---

## 🚀 Build & Deploy

### iOS Build
```bash
npm run build
npx cap sync ios
npx cap open ios

# In Xcode:
# 1. Select your team
# 2. Archive & Upload to App Store
```

### Android Build
```bash
npm run build
npx cap sync android

# In Android Studio:
# Build → Generate Signed Bundle/APK
```

---

## 📊 Analytics Events (Optional)

Track these events in your analytics:

```typescript
// Ad events
- ad_reward_shown
- ad_reward_completed
- ad_interstitial_shown

// IAP events
- iap_purchase_started
- iap_purchase_completed
- iap_purchase_failed
- iap_restore_attempted

// Usage events
- generation_limit_reached
- paywall_shown
- paywall_upgrade_clicked
```

---

## 💡 Tips

1. **Test thoroughly** before release with real IAP
2. **Use test ad units** during development
3. **Submit IAP for review** early (can take 24-48 hours)
4. **Add privacy policy** about ads in Settings
5. **Consider subscription** option later (recurring revenue)

---

## 🆘 Troubleshooting

### Ad not showing
- Check if using test IDs in development
- Verify AdMob account is approved
- Check network connection

### IAP not working
- Verify product ID matches exactly
- Check if signed into test account
- Review App Store/Play Console status

---

Ready to monetize! 💰🚀