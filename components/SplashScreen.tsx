"use client";

import { useEffect, useState } from "react";

export default function SplashScreen({
  onComplete,
}: {
  onComplete: () => void;
}) {
  const [phase, setPhase] = useState<"logo" | "text" | "done">("logo");

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("text"), 400);
    const t2 = setTimeout(() => setPhase("done"), 1200);
    const t3 = setTimeout(onComplete, 1600);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white">
      <div className="absolute inset-0 bg-gradient-to-br from-brand-50/50 via-white to-emerald-50/30" />

      <div className="relative">
        <div
          className={`mt-10 text-center transition-all duration-500 ease-out ${
            phase === "logo"
              ? "opacity-0 translate-y-4"
              : "opacity-100 translate-y-0"
          }`}
        >
          <h1 className="font-display text-5xl font-bold tracking-tight">
            <span className="text-surface-900">Cary</span>
            <span className="text-gradient">Go</span>
          </h1>
          <p className="text-surface-400 text-sm mt-3 tracking-widest uppercase font-medium">
            Marketing & Sales Ledger
          </p>
        </div>

        <div
          className={`mt-14 flex justify-center transition-opacity duration-300 ${
            phase === "done" ? "opacity-0" : "opacity-100"
          }`}
        >
          <div className="flex gap-2">
            <div
              className="w-2.5 h-2.5 rounded-full bg-brand-400 animate-bounce"
              style={{ animationDelay: "0ms" }}
            />
            <div
              className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-bounce"
              style={{ animationDelay: "150ms" }}
            />
            <div
              className="w-2.5 h-2.5 rounded-full bg-brand-600 animate-bounce"
              style={{ animationDelay: "300ms" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
