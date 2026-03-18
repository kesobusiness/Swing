import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.afterschoolsnackshop.swing',
  appName: 'Swing',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
