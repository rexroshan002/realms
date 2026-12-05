import React from 'react';

interface CavernDividerProps {
  variant?: 'stalactite' | 'ridge';
  label?: string;
}

export const CavernDivider: React.FC<CavernDividerProps> = ({ variant = 'stalactite', label }) => {
  return (
    <div className="relative w-full select-none overflow-hidden py-4" aria-hidden="true">
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        className="h-12 w-full md:h-16"
      >
        {variant === 'stalactite' ? (
          <path
            d="M0,0 L1440,0 L1440,14 L1320,38 L1240,12 L1110,56 L1020,16 L890,44 L780,10 L690,64 L590,18 L470,48 L360,14 L250,58 L140,20 L65,42 L0,16 Z"
            fill="rgba(255,255,255,0.032)"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="1"
          />
        ) : (
          <path
            d="M0,72 L1440,72 L1440,52 L1310,24 L1190,56 L1050,18 L920,50 L790,12 L640,46 L520,22 L390,58 L260,16 L130,48 L0,28 Z"
            fill="rgba(255,255,255,0.025)"
            stroke="rgba(230,145,56,0.16)"
            strokeWidth="1"
          />
        )}
      </svg>
      {label && (
        <div className="mx-auto flex max-w-[1380px] items-center justify-between px-6 font-mono text-[10px] tracking-[0.22em] text-white/35 md:px-12">
          <span>{label}</span>
          <span>STRATA BOUNDARY</span>
        </div>
      )}
    </div>
  );
};
