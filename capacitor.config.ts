import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
    appId: 'com.travelai.itinerarygenerator',
    appName: 'TravelAI',
    webDir: 'dist',
    server: {
        androidScheme: 'https'
    }
};

export default config;
