"use client";

import { useState, useEffect, useCallback } from "react";

const slides = [
  {
    src: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80",
    alt: "Sales dashboard",
    caption: "Track your daily revenue and expenses",
    gradient: "from-brand-600/80 via-brand-500/40 to-transparent",
  },
  {
    src: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80",
    alt: "Marketing analytics",
    caption: "Monitor your marketing channels",
    gradient: "from-emerald-600/80 via-emerald-500/40 to-transparent",
  },
  {
    src: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80",
    alt: "Financial charts",
    caption: "Visualize your profit and loss",
    gradient: "from-violet-600/80 via-violet-500/40 to-transparent",
  },
  {
    src: "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1200&q=80",
    alt: "Business growth",
    caption: "Grow your business with data insights",
    gradient: "from-cyan-600/80 via-cyan-500/40 to-transparent",
  },
  {
    src: "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=1200&q=80",
    alt: "Strategy planning",
    caption: "Plan smarter, sell faster",
    gradient: "from-rose-600/80 via-rose-500/40 to-transparent",
  },
];

export default function ImageSlideshow() {
  const [current, setCurrent] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const next = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(next, 4500);
    return () => clearInterval(timer);
  }, [next, isPaused]);

  return (
    <div
      className="glass-card overflow-hidden group"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative aspect-[3.5/1] sm:aspect-[5/1]">
        {slides.map((slide, i) => (
          <div
            key={i}
            className="absolute inset-0 transition-all duration-700 ease-in-out"
            style={{
              opacity: i === current ? 1 : 0,
              transform: i === current ? "scale(1)" : "scale(1.08)",
            }}
          >
            <img
              src={slide.src}
              alt={slide.alt}
              className="h-full w-full object-cover"
              loading={i === 0 ? "eager" : "lazy"}
            />
            <div className={`absolute inset-0 bg-gradient-to-r ${slide.gradient}`} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-5">
              <div className="max-w-md">
                <p className="text-white text-sm sm:text-base font-display font-bold drop-shadow-lg leading-tight">
                  {slide.caption}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* Navigation Arrows */}
        <button
          onClick={prev}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white/40 hover:scale-110 border border-white/20"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
          </svg>
        </button>
        <button
          onClick={next}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-2xl bg-white/20 backdrop-blur-md text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white/40 hover:scale-110 border border-white/20"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </button>

        {/* Dots */}
        <div className="absolute bottom-4 right-5 flex items-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`transition-all duration-300 rounded-full ${
                i === current
                  ? "bg-white w-6 h-2"
                  : "bg-white/40 hover:bg-white/70 w-2 h-2"
              }`}
            />
          ))}
        </div>

        {/* Slide Counter */}
        <div className="absolute top-4 right-5 px-3 py-1 rounded-full bg-black/20 backdrop-blur-md border border-white/10">
          <span className="text-white text-xs font-semibold tabular-nums">
            {current + 1} / {slides.length}
          </span>
        </div>
      </div>
    </div>
  );
}
