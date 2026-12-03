import React from 'react';
import { OptionIconKey } from '../types/game';

interface OptionIconProps {
  icon: OptionIconKey;
  className?: string;
}

export const OptionIcon: React.FC<OptionIconProps> = ({ icon, className = 'w-5 h-5' }) => {
  switch (icon) {
    case 'sun':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
        </svg>
      );
    case 'wind':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8a2.5 2.5 0 1 1-2.5 2.5" />
        </svg>
      );
    case 'leaf':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 20c8 0 14-6 14-14-8 0-14 6-14 14Zm0 0 8-8" />
        </svg>
      );
    case 'water':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3s6 6.5 6 10.5a6 6 0 1 1-12 0C6 9.5 12 3 12 3Z" />
        </svg>
      );
    case 'recycle':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5M11 19h8.2a1.8 1.8 0 0 0 1.55-.89 1.8 1.8 0 0 0 0-1.78l-2.06-3.6M9.5 5.4l2.06-3.57a1.8 1.8 0 0 1 3.12 0l3.94 6.83" />
          <path strokeLinecap="round" strokeLinejoin="round" d="m14 16-3 3 3 3M7 9l.8 4-3.8-.7M15.8 7.5l3.7 1.1-1-3.7" />
        </svg>
      );
    case 'factory':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 20h18V10l-6 3V10l-6 3V4H3v16Z" />
          <path strokeLinecap="round" d="M8 20v-3m4 3v-3m4 3v-3" />
        </svg>
      );
    case 'car':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 11l2-5h10l2 5M3 11h18v6H3v-6Z" />
          <circle cx="7" cy="17" r="2" />
          <circle cx="17" cy="17" r="2" />
        </svg>
      );
    case 'bike':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <circle cx="6" cy="17" r="3" />
          <circle cx="18" cy="17" r="3" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 17l4-7h5l3 7M10 10l2 7M14 7h2.5" />
        </svg>
      );
    case 'tree':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-6m0 0c4.5 0 7-3 7-6.5a7 7 0 1 0-14 0C5 12 7.5 15 12 15Z" />
        </svg>
      );
    case 'coral':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21V11m0 0C12 7 9 4 7 3m5 8c0-4 3-7 5-8m-5 11c-3 0-5-2-6-4m6 4c3 0 5-2 6-4" />
        </svg>
      );
    case 'battery':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <rect x="3" y="7" width="16" height="10" rx="2" />
          <path strokeLinecap="round" d="M21 10v4M11 9.5l-2 2.5h3l-2 2.5" />
        </svg>
      );
    case 'bulb':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 18h6m-5 3h4M8.5 14.5C7 13.2 6 11.4 6 9.5a6 6 0 1 1 12 0c0 1.9-1 3.7-2.5 5-.7.6-1 1.4-1 2.5h-5c0-1.1-.3-1.9-1-2.5Z" />
        </svg>
      );
    case 'shield':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z" />
        </svg>
      );
    case 'filter':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 5h16l-6 7v6l-4 2v-8L4 5Z" />
        </svg>
      );
    case 'earth':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path strokeLinecap="round" d="M3.6 9h16.8M3.6 15h16.8M12 3a13 13 0 0 0 0 18M12 3a13 13 0 0 1 0 18" />
        </svg>
      );
    case 'compost':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 20v-7m0 0c0-3.5 3-6 6-6 0 3.5-2.5 6-6 6Zm0 0c0-3-2.5-5-5-5 0 3 2 5 5 5ZM5 20h14" />
        </svg>
      );
    case 'train':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <rect x="6" y="4" width="12" height="13" rx="3" />
          <path strokeLinecap="round" d="M6 11h12M9 17l-2 3m8-3 2 3M9.5 14h.01M14.5 14h.01" />
        </svg>
      );
    case 'heat':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z" />
          <circle cx="12" cy="17" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'plastic':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 3h4v3l2 2v11a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l2-2V3Zm-1 8h6" />
        </svg>
      );
    case 'fish':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18 12c-3-4-8-5-12-2 4 3 9 2 12-2Zm0 0 3-3v6l-3-3Zm-9 0h.01" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 12c2.5 3.5 7 4.5 12 0" />
        </svg>
      );
    case 'wave':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0" />
        </svg>
      );
    case 'soil':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 18h18M5 14l4-4 4 3 6-5" />
          <circle cx="8" cy="16" r="0.8" fill="currentColor" />
          <circle cx="15" cy="16" r="0.8" fill="currentColor" />
        </svg>
      );
    case 'cloud':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 18h10a4 4 0 0 0 .5-7.97A5.5 5.5 0 0 0 6.8 8.8 4 4 0 0 0 7 18Z" />
        </svg>
      );
  }
};

export const EcoGemIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 2L20 9L12 22L4 9L12 2Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M12 2L16 9L12 22L8 9L12 2Z" fill="#7DD3FC" fillOpacity="0.6" />
    <path d="M4 9H20" stroke="#E0F2FE" strokeWidth="1.3" />
  </svg>
);

export const StarIcon: React.FC<{
  filled: boolean;
  variant?: 'dark' | 'light';
  className?: string;
}> = ({ filled, variant = 'dark', className = 'w-5 h-5' }) => {
  const emptyFill = variant === 'light' ? '#E2E8F0' : 'rgba(255,255,255,0.14)';
  const emptyStroke = variant === 'light' ? '#94A3B8' : 'rgba(255,255,255,0.28)';

  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 2.5l2.9 5.88 6.5.94-4.7 4.58 1.11 6.47L12 17.32l-5.81 3.05 1.11-6.47-4.7-4.58 6.5-.94L12 2.5Z"
        fill={filled ? '#F59E0B' : emptyFill}
        stroke={filled ? '#D97706' : emptyStroke}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
};
