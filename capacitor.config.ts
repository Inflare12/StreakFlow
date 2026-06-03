import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.streakflow.app",
  appName: "StreakFlow",
  webDir: ".next",
  server: {
    url: process.env.CAPACITOR_SERVER_URL,
    cleartext: true
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: "#58CC02"
    }
  }
};

export default config;
