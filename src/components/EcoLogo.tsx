import React from 'react';

interface EcoLogoProps {
  size?: number;
  glow?: boolean;
  className?: string;
}

/**
 * Custom glowing vector emblem: a lush green leaf cradling a crystal-blue water drop.
 */
export const EcoLogo: React.FC<EcoLogoProps> = ({
  size = 112,
  glow = true,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Climate Made Puzzle glowing leaf and water drop emblem"
    >
      <defs>
        <radialGradient id="ecoGlowAura" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#0EA5E9" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#06211A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ecoLeafGrad" x1="22" y1="24" x2="118" y2="118" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="50%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient id="ecoLeafRim" x1="28" y1="22" x2="106" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#A7F3D0" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#065F46" stopOpacity="0.5" />
        </linearGradient>
        <linearGradient id="ecoDropGrad" x1="70" y1="42" x2="70" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#BAE6FD" />
          <stop offset="38%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <filter id="ecoSoftGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#10B981" floodOpacity="0.45" />
        </filter>
      </defs>

      {glow && <circle cx="70" cy="70" r="66" fill="url(#ecoGlowAura)" />}

      {/* Outer Orbit Ring */}
      <circle
        cx="70"
        cy="70"
        r="54"
        stroke="#34D399"
        strokeOpacity="0.26"
        strokeWidth="1.5"
        strokeDasharray="6 5"
      />

      {/* Cradling Lush Green Leaf */}
      <g filter={glow ? 'url(#ecoSoftGlow)' : undefined}>
        <path
          d="M70 116C40 116 22 92 22 65C22 39 45 20 70 20C95 20 118 39 118 65C118 92 100 116 70 116Z"
          fill="#052E24"
          fillOpacity="0.82"
        />
        <path
          d="M27 83C25 51 47 24 85 22C102 21 112 29 115 35C117 69 96 105 63 111C45 114 29 102 27 83Z"
          fill="url(#ecoLeafGrad)"
          stroke="url(#ecoLeafRim)"
          strokeWidth="2.5"
        />
        {/* Leaf Stem & Central Rib */}
        <path
          d="M24 107C38 92 52 78 72 62"
          stroke="#A7F3D0"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
        <path
          d="M46 86C44 74 47 64 53 56"
          stroke="#A7F3D0"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.5"
        />
        <path
          d="M55 78C67 80 79 77 89 70"
          stroke="#A7F3D0"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.5"
        />
      </g>

      {/* Crystal-Blue Water Drop Cradled at Center */}
      <g>
        <path
          d="M70 39C70 39 92 64 92 80C92 92.15 82.15 102 70 102C57.85 102 48 92.15 48 80C48 64 70 39 70 39Z"
          fill="url(#ecoDropGrad)"
          stroke="#E0F2FE"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Specular Crystal Highlight */}
        <path
          d="M62 63C58 70 57 78 60 85"
          stroke="#FFFFFF"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeOpacity="0.88"
        />
        <circle cx="63" cy="56" r="2.2" fill="#FFFFFF" fillOpacity="0.92" />
        {/* Inner Refraction Crescent */}
        <path
          d="M64 94C71 96 80 92 83 84"
          stroke="#BAE6FD"
          strokeWidth="2"
          strokeLinecap="round"
          strokeOpacity="0.75"
        />
      </g>
    </svg>
  );
};
