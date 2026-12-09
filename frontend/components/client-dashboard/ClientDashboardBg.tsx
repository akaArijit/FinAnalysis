'use client';

import React from 'react';

/**
 * Renders the animated blue-and-white ambient backdrop exclusively for the
 * client dashboard, matching the website's SoftBoxBlurBg DNA.
 */
export default function ClientDashboardBg() {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden select-none pointer-events-none bg-white">
      <style>{`
        @keyframes client-orb-1 {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(45px, -35px) scale(1.08);
          }
          66% {
            transform: translate(-30px, 25px) scale(0.95);
          }
        }
        @keyframes client-orb-2 {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(-40px, 30px) scale(0.96);
          }
          66% {
            transform: translate(35px, -35px) scale(1.06);
          }
        }
        @keyframes client-orb-3 {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          50% {
            transform: translate(30px, 40px) scale(1.1);
          }
        }
        @keyframes client-gradient-shift {
          0%, 100% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
        }

        .client-orb-1 {
          animation: client-orb-1 18s ease-in-out infinite;
        }
        .client-orb-2 {
          animation: client-orb-2 22s ease-in-out infinite;
        }
        .client-orb-3 {
          animation: client-orb-3 16s ease-in-out infinite;
        }
        .client-live-mesh {
          background: linear-gradient(125deg, #FFFFFF 0%, #F0F7FF 35%, #E0EEFF 65%, #FFFFFF 100%);
          background-size: 200% 200%;
          animation: client-gradient-shift 16s ease-in-out infinite;
        }
      `}</style>

      {/* 1. Live Shifting Blue & White Base Gradient */}
      <div className="client-live-mesh absolute inset-0" />

      {/* 2. Precision Dot Grid with Radial Falloff (Website Signature DNA) */}
      <div
        className="absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(37, 99, 235, 0.1) 1px, transparent 0)`,
          backgroundSize: '32px 32px',
          maskImage:
            'radial-gradient(ellipse 90% 80% at 50% 40%, black 20%, transparent 80%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 90% 80% at 50% 40%, black 20%, transparent 80%)',
        }}
      />

      {/* 3. Live Fluid Blue Aurora Gradient Orbs */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Bright Sky Blue Bloom (Top Left) */}
        <div
          className="client-orb-1 absolute top-[-12%] left-[-10%] md:left-[-6%] w-[440px] h-[440px] md:w-[700px] md:h-[700px] rounded-full blur-[80px] md:blur-[115px] opacity-75"
          style={{
            background:
              'radial-gradient(circle, rgba(96, 165, 250, 0.45) 0%, rgba(191, 219, 254, 0.3) 45%, rgba(255, 255, 255, 0) 75%)',
            transform: 'translateZ(0)',
          }}
        />

        {/* Deep Azure / Royal Blue Bloom (Bottom Right) */}
        <div
          className="client-orb-2 absolute bottom-[-12%] right-[-10%] md:right-[-8%] w-[460px] h-[460px] md:w-[760px] md:h-[760px] rounded-full blur-[85px] md:blur-[120px] opacity-80"
          style={{
            background:
              'radial-gradient(circle, rgba(59, 130, 246, 0.35) 0%, rgba(147, 197, 253, 0.28) 45%, rgba(255, 255, 255, 0) 75%)',
            transform: 'translateZ(0)',
          }}
        />

        {/* Soft Ice Blue Shimmer (Center Top) */}
        <div
          className="client-orb-3 absolute top-[10%] left-[25%] md:left-[35%] w-[380px] h-[380px] md:w-[560px] md:h-[560px] rounded-full blur-[90px] md:blur-[130px] opacity-65"
          style={{
            background:
              'radial-gradient(circle, rgba(186, 230, 253, 0.55) 0%, rgba(224, 242, 254, 0.3) 45%, rgba(255, 255, 255, 0) 75%)',
            transform: 'translateZ(0)',
          }}
        />

        {/* Cobalt Accent (Bottom Left) */}
        <div
          className="client-orb-1 absolute bottom-[-8%] left-[15%] md:left-[25%] w-[380px] h-[320px] md:w-[600px] md:h-[460px] rounded-full blur-[85px] md:blur-[120px] opacity-55"
          style={{
            background:
              'radial-gradient(ellipse, rgba(147, 197, 253, 0.45) 0%, rgba(219, 234, 254, 0.25) 50%, rgba(255, 255, 255, 0) 75%)',
            transform: 'translateZ(0)',
          }}
        />
      </div>

      {/* 4. Subtle Pure White Soft Vignette */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, transparent 45%, rgba(255, 255, 255, 0.45) 100%)',
        }}
      />
    </div>
  );
}
