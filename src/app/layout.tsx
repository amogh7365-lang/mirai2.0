import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import AICompanion from "@/components/layout/AICompanion";
import { AuthProvider } from "@/components/auth/AuthContext";
import OnboardingModal from "@/components/auth/OnboardingModal";
import GuestBanner from "@/components/auth/GuestBanner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Mirai | Hackathon Prototype",
  description: "AI-powered platform for student builders",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300..700&family=JetBrains+Mono:wght@100..800&family=Geist:wght@100..900&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap" rel="stylesheet" />
      </head>
      <body className={`font-body-md text-on-surface bg-background min-h-screen`} suppressHydrationWarning>
        <div className="crt-overlay"></div>
        <AuthProvider>
          <GuestBanner />
          {children}
          <AICompanion />
          <OnboardingModal />
        </AuthProvider>
      </body>
    </html>
  );
}
