'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

export default function FinalysisFooter() {
  const [isVisible, setIsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.05 },
    );

    const el = containerRef.current;
    if (el) {
      observer.observe(el);
    }
    return () => {
      if (el) observer.unobserve(el);
    };
  }, []);

  return (
    <footer className="w-full bg-transparent relative z-10 pt-10 pb-10 overflow-hidden text-foreground">
      {/* Top Divider Row */}
      <div className="flex flex-col md:flex-row justify-between items-center w-full border-t border-slate-300/70 max-w-5xl mx-auto px-6 py-6 text-xs text-slate-500 font-sans gap-4">
        <span>&copy;2026 FinAnalysis</span>
        <div className="flex gap-6">
          <Link
            href="/privacy"
            className="hover:text-slate-900 transition duration-200"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="hover:text-slate-900 transition duration-200"
          >
            Terms
          </Link>
          <Link
            href="/cookies"
            className="hover:text-slate-900 transition duration-200"
          >
            Cookies
          </Link>
        </div>
      </div>

      {/* Big Brand Logo Text */}
      <div
        ref={containerRef}
        className="w-full overflow-hidden flex flex-col justify-end items-center relative min-h-[140px] mt-10"
      >
        <div className="absolute bottom-[-10vw] left-1/2 -translate-x-1/2 w-[60vw] h-[20vw] rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.03)_0%,transparent_70%)] pointer-events-none select-none" />

        {/* Thank You Note */}
        <div
          style={{
            transition: 'all 2000ms cubic-bezier(0.16, 1, 0.3, 1)',
            opacity: isVisible ? 1 : 0,
            transform: isVisible ? 'translateY(0)' : 'translateY(20px)',
          }}
          className="text-[12px] sm:text-[14px] font-mono uppercase tracking-widest text-black select-none z-10 text-center animate-pulse mb-6"
        >
          Thank you for choosing us!
        </div>

        <h1
          style={{
            fontSize: '13vw',
            transition: 'all 2400ms cubic-bezier(0.16, 1, 0.3, 1)',
            letterSpacing: isVisible ? '0.06em' : '-0.08em',
            filter: isVisible ? 'blur(0px)' : 'blur(24px)',
            transform: isVisible
              ? 'translateY(5%) scale(1)'
              : 'translateY(100px) scale(0.85)',
            opacity: isVisible ? 1 : 0,
          }}
          className="font-chillax font-bold text-black leading-none select-none text-center uppercase"
        >
          FinAnalysis
        </h1>
      </div>
    </footer>
  );
}
