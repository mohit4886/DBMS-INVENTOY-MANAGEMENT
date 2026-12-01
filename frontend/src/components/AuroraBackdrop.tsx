import React from 'react';

export const AuroraBackdrop: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* Glitter Sparkle Matrix */}
      <div className="absolute inset-0 glitter-bg opacity-80" />

      {/* Vibrant Floating Purple, Blue & Emerald Orbs */}
      <div className="absolute -top-32 -left-24 w-[480px] h-[480px] rounded-full bg-purple-500/25 dark:bg-purple-600/25 blur-[110px] animate-aurora-slow" />
      <div className="absolute top-1/3 -right-28 w-[460px] h-[460px] rounded-full bg-cyan-400/25 dark:bg-sky-500/20 blur-[110px] animate-aurora-slow" />
      <div className="absolute -bottom-32 left-1/4 w-[500px] h-[500px] rounded-full bg-emerald-400/25 dark:bg-emerald-500/20 blur-[120px] animate-aurora-slow" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[380px] h-[380px] rounded-full bg-fuchsia-500/15 dark:bg-fuchsia-600/15 blur-[100px]" />

      {/* Floating Twinkling Glitter Dots */}
      <span className="absolute top-[14%] left-[18%] w-1.5 h-1.5 rounded-full bg-fuchsia-300 shadow-[0_0_10px_#e879f9] animate-shimmer" />
      <span className="absolute top-[28%] right-[22%] w-2 h-2 rounded-full bg-cyan-300 shadow-[0_0_12px_#22d3ee] animate-shimmer" />
      <span className="absolute bottom-[24%] left-[32%] w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_10px_#34d399] animate-shimmer" />
      <span className="absolute top-[62%] right-[35%] w-1 h-1 rounded-full bg-purple-200 shadow-[0_0_8px_#d8b4fe] animate-shimmer" />
      <span className="absolute bottom-[15%] right-[14%] w-1.5 h-1.5 rounded-full bg-sky-300 shadow-[0_0_10px_#7dd3fc] animate-shimmer" />
    </div>
  );
};
