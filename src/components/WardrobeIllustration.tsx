import React, { useState } from 'react';
import { GarmentSilhouette } from '../types';

interface WardrobeVisualProps {
  photoUrl?: string;
  silhouette: GarmentSilhouette;
  colorHex: string;
  colorName: string;
  name: string;
  className?: string;
}

const GarmentSvg: React.FC<{ silhouette: GarmentSilhouette; colorHex: string }> = ({
  silhouette,
  colorHex,
}) => {
  const isVeryLight =
    colorHex.toLowerCase() === '#f3f2ee' ||
    colorHex.toLowerCase() === '#ede8dc' ||
    colorHex.toLowerCase() === '#ece8df' ||
    colorHex.toLowerCase() === '#dfcfb6';

  const strokeColor = isVeryLight ? '#78716C' : '#1C1917';

  return (
    <svg viewBox="0 0 120 96" className="w-24 h-20" fill="none" aria-hidden="true">
      {/* Minimalist brass hanger hook */}
      <path
        d="M60 10C60 7.2 62.2 5 65 5C67.8 5 70 7.2 70 10C70 12.2 68.4 13.8 66.2 14.5L60 17"
        stroke="#B58524"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M35 28L60 17L85 28" stroke="#B58524" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />

      {silhouette === 'blazer' && (
        <g>
          <path
            d="M36 27L22 36L18 68L31 70L34 48V82H86V48L89 70L102 68L98 36L84 27L69 24L60 44L51 24L36 27Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M51 24L57 46M69 24L63 46M60 44V82" stroke={isVeryLight ? '#A8A29E' : '#C99A3B'} strokeWidth="1.3" strokeOpacity="0.8" />
        </g>
      )}

      {silhouette === 'kebaya' && (
        <g>
          <path
            d="M38 27L23 36L20 67L32 69L35 46V83L60 77L85 83V46L88 69L100 67L97 36L82 27L67 24L60 41L53 24L38 27Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M60 41V77" stroke="#C99A3B" strokeWidth="1.6" strokeDasharray="3 3" />
          <circle cx="60" cy="48" r="2.2" fill="#C99A3B" />
          <circle cx="60" cy="57" r="2.2" fill="#C99A3B" />
        </g>
      )}

      {silhouette === 'gown' && (
        <g>
          <path
            d="M44 25L40 42L27 84H93L80 42L76 25L68 23C65 29 55 29 52 23L44 25Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M40 42H80" stroke="#C99A3B" strokeWidth="1.4" strokeOpacity="0.8" />
          <path d="M51 43L43 83M69 43L77 83" stroke={isVeryLight ? '#A8A29E' : '#FFFFFF'} strokeOpacity="0.22" strokeWidth="1.2" />
        </g>
      )}

      {silhouette === 'shirt' && (
        <g>
          <path
            d="M37 27L21 36L24 54L35 52V82H85V52L96 54L99 36L83 27L69 23L60 32L51 23L37 27Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M60 32V82" stroke={isVeryLight ? '#A8A29E' : '#FFFFFF'} strokeOpacity="0.35" strokeWidth="1.3" />
        </g>
      )}

      {silhouette === 'jacket' && (
        <g>
          <path
            d="M35 27L20 38L18 70L32 72L35 50V81H85V50L88 72L102 70L100 38L85 27L70 23L60 35L50 23L35 27Z"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <rect x="41" y="45" width="12" height="12" rx="1.5" stroke="#C99A3B" strokeWidth="1.2" strokeOpacity="0.7" />
          <rect x="67" y="45" width="12" height="12" rx="1.5" stroke="#C99A3B" strokeWidth="1.2" strokeOpacity="0.7" />
          <path d="M60 35V81" stroke="#C99A3B" strokeWidth="1.4" strokeOpacity="0.7" />
        </g>
      )}

      {silhouette === 'accessory' && (
        <g>
          <rect
            x="34"
            y="40"
            width="52"
            height="38"
            rx="7"
            fill={colorHex}
            stroke={strokeColor}
            strokeWidth="1.5"
          />
          <path
            d="M47 40V32C47 25.5 52.8 21 60 21C67.2 21 73 25.5 73 32V40"
            stroke="#B58524"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <rect x="55" y="52" width="10" height="7" rx="2" fill="#C99A3B" />
        </g>
      )}
    </svg>
  );
};

export const WardrobeVisual: React.FC<WardrobeVisualProps> = ({
  photoUrl,
  silhouette,
  colorHex,
  colorName,
  name,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  if (photoUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#EFECE6] ${className}`}>
        <img
          src={photoUrl}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#F3F0EA] to-[#E6E0D4] flex flex-col items-center justify-center p-3 ${className}`}
    >
      <GarmentSvg silhouette={silhouette} colorHex={colorHex} />
      <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-stone-600">
        <span
          className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
          style={{ backgroundColor: colorHex }}
        />
        <span className="truncate max-w-[110px]">{colorName}</span>
      </div>
    </div>
  );
};
