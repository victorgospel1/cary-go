"use client";

import { useState, useCallback } from "react";
import ConvexClientProvider from "@/components/ConvexClientProvider";
import { AuthProvider, useAuth } from "@/components/AuthProvider";
import SplashScreen from "@/components/SplashScreen";
import AuthPage from "@/components/AuthPage";
import Nav from "@/components/Nav";

function AppShell({ children }: { children: React.ReactNode }) {
  const { user, loading, login } = useAuth();
  const [splashDone, setSplashDone] = useState(false);

  const handleSplashComplete = useCallback(() => {
    setSplashDone(true);
  }, []);

  if (!splashDone) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-brand-50/20 to-emerald-50/20">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-surface-200 border-t-brand-500 rounded-full animate-spin" />
          <span className="text-sm text-surface-400 font-medium">Loading...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuth={login} />;
  }

  return (
    <div className="min-h-screen">
      <Nav />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <ConvexClientProvider>
      <AuthProvider>
        <AppShell>{children}</AppShell>
      </AuthProvider>
    </ConvexClientProvider>
  );
}
