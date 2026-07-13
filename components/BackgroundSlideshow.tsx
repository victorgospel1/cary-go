"use client";

import { useState, useEffect } from "react";

const slides = [
  "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1920&q=80",
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1920&q=80",
  "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=1920&q=80",
  "https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=1920&q=80",
  "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=1920&q=80",
];

export default function BackgroundSlideshow() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-white">
      {slides.map((src, i) => (
        <div
          key={i}
          className="absolute inset-0 transition-opacity duration-[2000ms]"
          style={{ opacity: i === current ? 1 : 0 }}
        >
          <img src={src} alt="" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-white/80" />
        </div>
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-white/50 via-transparent to-white" />
    </div>
  );
}
