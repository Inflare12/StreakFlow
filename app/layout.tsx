import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { PwaBoot } from "@/components/pwa/pwa-boot";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "StreakFlow",
  description: "Gamified focus tracking for tiny teams and solo builders.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "StreakFlow",
    statusBarStyle: "default"
  },
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg"
  }
};

export const viewport: Viewport = {
  themeColor: "#58CC02"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <PwaBoot />
      </body>
    </html>
  );
}
