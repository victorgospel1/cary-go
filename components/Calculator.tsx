"use client";

import { useState, useCallback } from "react";

type Operation = "+" | "-" | "x" | "÷" | null;

export default function Calculator() {
  const [display, setDisplay] = useState("0");
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operation, setOperation] = useState<Operation>(null);
  const [resetNext, setResetNext] = useState(false);
  const [history, setHistory] = useState<string>("");

  const inputDigit = useCallback((digit: string) => {
    if (resetNext) {
      setDisplay(digit);
      setResetNext(false);
    } else {
      setDisplay(display === "0" ? digit : display + digit);
    }
  }, [display, resetNext]);

  const inputDecimal = useCallback(() => {
    if (resetNext) {
      setDisplay("0.");
      setResetNext(false);
      return;
    }
    if (!display.includes(".")) {
      setDisplay(display + ".");
    }
  }, [display, resetNext]);

  const clear = useCallback(() => {
    setDisplay("0");
    setPreviousValue(null);
    setOperation(null);
    setResetNext(false);
    setHistory("");
  }, []);

  const performOperation = useCallback((nextOperation: Operation) => {
    const currentValue = parseFloat(display);

    if (previousValue === null) {
      setPreviousValue(currentValue);
      setHistory(`${display} ${nextOperation}`);
    } else if (operation) {
      let result: number;
      switch (operation) {
        case "+": result = previousValue + currentValue; break;
        case "-": result = previousValue - currentValue; break;
        case "x": result = previousValue * currentValue; break;
        case "÷": result = currentValue !== 0 ? previousValue / currentValue : 0; break;
        default: result = currentValue;
      }
      setPreviousValue(result);
      setDisplay(String(result));
      setHistory(`${result} ${nextOperation}`);
    }

    setOperation(nextOperation);
    setResetNext(true);
  }, [display, previousValue, operation]);

  const calculate = useCallback(() => {
    if (previousValue === null || operation === null) return;

    const currentValue = parseFloat(display);
    let result: number;
    switch (operation) {
      case "+": result = previousValue + currentValue; break;
      case "-": result = previousValue - currentValue; break;
      case "x": result = previousValue * currentValue; break;
      case "÷": result = currentValue !== 0 ? previousValue / currentValue : 0; break;
      default: result = currentValue;
    }

    setHistory(`${previousValue} ${operation} ${currentValue} =`);
    setDisplay(String(result));
    setPreviousValue(null);
    setOperation(null);
    setResetNext(true);
  }, [display, previousValue, operation]);

  const percentage = useCallback(() => {
    const current = parseFloat(display);
    if (previousValue !== null && operation) {
      setDisplay(String(previousValue * current / 100));
    } else {
      setDisplay(String(current / 100));
    }
  }, [display, previousValue, operation]);

  const negate = useCallback(() => {
    setDisplay(String(parseFloat(display) * -1));
  }, [display]);

  const backspace = useCallback(() => {
    if (display.length === 1 || (display.length === 2 && display[0] === "-")) {
      setDisplay("0");
    } else {
      setDisplay(display.slice(0, -1));
    }
  }, [display]);

  const buttons: { label: string; action: () => void; variant?: string; span?: boolean }[] = [
    { label: "AC", action: clear, variant: "surface" },
    { label: "±", action: negate, variant: "surface" },
    { label: "%", action: percentage, variant: "surface" },
    { label: "÷", action: () => performOperation("÷"), variant: operation === "÷" ? "brand-active" : "brand" },
    { label: "7", action: () => inputDigit("7") },
    { label: "8", action: () => inputDigit("8") },
    { label: "9", action: () => inputDigit("9") },
    { label: "x", action: () => performOperation("x"), variant: operation === "x" ? "brand-active" : "brand" },
    { label: "4", action: () => inputDigit("4") },
    { label: "5", action: () => inputDigit("5") },
    { label: "6", action: () => inputDigit("6") },
    { label: "-", action: () => performOperation("-"), variant: operation === "-" ? "brand-active" : "brand" },
    { label: "1", action: () => inputDigit("1") },
    { label: "2", action: () => inputDigit("2") },
    { label: "3", action: () => inputDigit("3") },
    { label: "+", action: () => performOperation("+"), variant: operation === "+" ? "brand-active" : "brand" },
    { label: "⌫", action: backspace, variant: "surface" },
    { label: "0", action: () => inputDigit("0"), span: true },
    { label: ".", action: inputDecimal },
    { label: "=", action: calculate, variant: "equals" },
  ];

  const getButtonClass = (variant?: string, span?: boolean) => {
    const base = "h-14 rounded-2xl font-semibold text-lg transition-all duration-150 active:scale-95 select-none";
    const width = span ? "col-span-2" : "";

    switch (variant) {
      case "surface":
        return `${base} ${width} bg-surface-100 text-surface-700 hover:bg-surface-200`;
      case "brand":
        return `${base} ${width} bg-brand-50 text-brand-600 hover:bg-brand-100`;
      case "brand-active":
        return `${base} ${width} bg-brand-500 text-white shadow-lg shadow-brand-500/30`;
      case "equals":
        return `${base} ${width} gradient-brand text-white shadow-lg shadow-brand-500/30 hover:opacity-90`;
      default:
        return `${base} ${width} bg-white text-surface-900 hover:bg-surface-50 border border-surface-200/50`;
    }
  };

  return (
    <div className="max-w-sm mx-auto">
      <div className="glass-card overflow-hidden">
        {/* Display */}
        <div className="p-6 pb-4 bg-gradient-to-br from-surface-50 to-white">
          <div className="text-right">
            {history && (
              <div className="text-sm text-surface-400 mb-1 font-mono h-5 truncate">
                {history}
              </div>
            )}
            <div
              className="font-display font-bold text-surface-900 truncate transition-all duration-200"
              style={{ fontSize: display.length > 12 ? "1.5rem" : display.length > 8 ? "2rem" : "2.5rem" }}
            >
              {display}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-4 gap-2 p-4 pt-2">
          {buttons.map((btn, i) => (
            <button
              key={i}
              onClick={btn.action}
              className={getButtonClass(btn.variant, btn.span)}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
