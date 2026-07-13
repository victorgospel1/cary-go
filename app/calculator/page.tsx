"use client";

import Calculator from "@/components/Calculator";

export default function CalculatorPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-surface-900">
          Calculator
        </h1>
        <p className="text-surface-400 text-sm mt-1">
          Quick calculations for your sales
        </p>
      </div>
      <Calculator />
    </div>
  );
}
