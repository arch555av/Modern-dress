import React from 'react';
import { Garment } from '../../types';

interface GarmentSilhouetteProps {
  garment: Garment;
  className?: string;
  opacity?: number;
  scale?: number;
  colorOverride?: string;
}

/**
 * High-definition transparent vector drape template.
 * Provides transparent, isolated garment overlays for Virtual Try-On and Live AR Camera.
 * Completely eliminates background boxes, ensuring only the actual dress, suit, or shirt
 * drapes realistically over the user's body.
 */
export const GarmentSilhouette: React.FC<GarmentSilhouetteProps> = ({
  garment,
  className = '',
  opacity = 1.0,
  scale = 1.0,
  colorOverride,
}) => {
  const primaryColor = colorOverride || garment.variants?.[0]?.colorHex || '#18181b';
  const category = garment.category;

  // Render specific garment archetype based on category and style
  if (category === 'dresses') {
    const isSlipGown = garment.name.toLowerCase().includes('slip') || garment.name.toLowerCase().includes('silk');

    if (isSlipGown) {
      // 1. Bias-Cut Silk Slip Gown Silhouette
      return (
        <svg
          viewBox="0 0 400 680"
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          className={className}
          style={{ opacity, transform: `scale(${scale})` }}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="silkShine" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.32" />
              <stop offset="40%" stopColor="#ffffff" stopOpacity="0.0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
            </linearGradient>
            <filter id="drapeShadow" x="-20%" y="-10%" width="140%" height="130%">
              <feDropShadow dx="0" dy="16" stdDeviation="18" floodColor="#000000" floodOpacity="0.55" />
            </filter>
          </defs>

          <g filter="url(#drapeShadow)">
            {/* Delicate Micro-Straps */}
            <path d="M 148 40 L 152 110" stroke={primaryColor} strokeWidth="3" strokeLinecap="round" />
            <path d="M 252 40 L 248 110" stroke={primaryColor} strokeWidth="3" strokeLinecap="round" />

            {/* Draped Silk Body with Fluid Hourglass Contours */}
            <path
              d="M 145 110 
                 C 170 128, 230 128, 255 110 
                 C 275 145, 268 190, 248 245 
                 C 232 290, 230 330, 245 380 
                 C 265 440, 290 520, 310 640 
                 C 240 660, 160 660, 90 640 
                 C 110 520, 135 440, 155 380 
                 C 170 330, 168 290, 152 245 
                 C 132 190, 125 145, 145 110 Z"
              fill={primaryColor}
            />

            {/* Silk Liquid Sheen Overlay */}
            <path
              d="M 145 110 
                 C 170 128, 230 128, 255 110 
                 C 275 145, 268 190, 248 245 
                 C 232 290, 230 330, 245 380 
                 C 265 440, 290 520, 310 640 
                 C 240 660, 160 660, 90 640 
                 C 110 520, 135 440, 155 380 
                 C 170 330, 168 290, 152 245 
                 C 132 190, 125 145, 145 110 Z"
              fill="url(#silkShine)"
            />

            {/* Cowl Neckline & Drape Folds */}
            <path
              d="M 158 122 C 185 142, 215 142, 242 122"
              stroke="#ffffff"
              strokeWidth="2"
              strokeOpacity="0.4"
              fill="none"
            />
            <path
              d="M 170 138 C 188 152, 212 152, 230 138"
              stroke="#000000"
              strokeWidth="1.5"
              strokeOpacity="0.3"
              fill="none"
            />

            {/* Bias Skirt Flow Folds */}
            <path
              d="M 180 340 C 185 430, 195 530, 185 645"
              stroke="#000000"
              strokeWidth="2"
              strokeOpacity="0.25"
              fill="none"
            />
            <path
              d="M 220 340 C 215 430, 205 530, 215 645"
              stroke="#ffffff"
              strokeWidth="2"
              strokeOpacity="0.2"
              fill="none"
            />
          </g>
        </svg>
      );
    }

    // 2. Haute Couture Pleated / Column Gown Silhouette
    return (
      <svg
        viewBox="0 0 400 700"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        className={className}
        style={{ opacity, transform: `scale(${scale})` }}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="gownShading" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.4" />
            <stop offset="35%" stopColor="#ffffff" stopOpacity="0.2" />
            <stop offset="70%" stopColor="#ffffff" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.45" />
          </linearGradient>
          <filter id="gownShadow" x="-20%" y="-10%" width="140%" height="130%">
            <feDropShadow dx="0" dy="16" stdDeviation="20" floodColor="#000000" floodOpacity="0.6" />
          </filter>
        </defs>

        <g filter="url(#gownShadow)">
          {/* Sweetheart Neckline and Full Column Drape */}
          <path
            d="M 120 110 
               C 155 85, 175 125, 200 115 
               C 225 125, 245 85, 280 110 
               C 295 155, 280 215, 255 270 
               C 240 305, 245 350, 260 410 
               C 285 500, 315 585, 335 670 
               C 245 685, 155 685, 65 670 
               C 85 585, 115 500, 140 410 
               C 155 350, 160 305, 145 270 
               C 120 215, 105 155, 120 110 Z"
            fill={primaryColor}
          />
          <path
            d="M 120 110 
               C 155 85, 175 125, 200 115 
               C 225 125, 245 85, 280 110 
               C 295 155, 280 215, 255 270 
               C 240 305, 245 350, 260 410 
               C 285 500, 315 585, 335 670 
               C 245 685, 155 685, 65 670 
               C 85 585, 115 500, 140 410 
               C 155 350, 160 305, 145 270 
               C 120 215, 105 155, 120 110 Z"
            fill="url(#gownShading)"
          />

          {/* Waist Band / Sash Accent */}
          <path
            d="M 148 275 C 180 285, 220 285, 252 275"
            stroke="#C9A96E"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Pleat Highlights */}
          <path d="M 160 330 C 150 440, 120 560, 110 660" stroke="#000000" strokeWidth="2.5" strokeOpacity="0.35" />
          <path d="M 200 330 C 200 440, 200 560, 200 665" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.25" />
          <path d="M 240 330 C 250 440, 280 560, 290 660" stroke="#000000" strokeWidth="2.5" strokeOpacity="0.35" />
        </g>
      </svg>
    );
  }

  // 3. Men's Tailored Suit / Double-Breasted Blazer / Outerwear
  if (category === 'outerwear' || category === 'jackets') {
    const isSuit = garment.name.toLowerCase().includes('suit') || garment.name.toLowerCase().includes('tailored');

    return (
      <svg
        viewBox="0 0 440 600"
        width="100%"
        height="100%"
        preserveAspectRatio="xMidYMid meet"
        className={className}
        style={{ opacity, transform: `scale(${scale})` }}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="suitSheen" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.35" />
            <stop offset="25%" stopColor="#ffffff" stopOpacity="0.15" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.0" />
            <stop offset="85%" stopColor="#ffffff" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
          </linearGradient>
          <filter id="suitShadow" x="-20%" y="-10%" width="140%" height="130%">
            <feDropShadow dx="0" dy="18" stdDeviation="22" floodColor="#000000" floodOpacity="0.65" />
          </filter>
        </defs>

        <g filter="url(#suitShadow)">
          {/* Main Structured Jacket Body */}
          <path
            d="M 140 65 
               L 55 105 
               L 65 340 
               L 115 330 
               L 118 480 
               C 160 495, 280 495, 322 480 
               L 325 330 
               L 375 340 
               L 385 105 
               L 300 65 
               C 270 95, 170 95, 140 65 Z"
            fill={primaryColor}
          />
          <path
            d="M 140 65 
               L 55 105 
               L 65 340 
               L 115 330 
               L 118 480 
               C 160 495, 280 495, 322 480 
               L 325 330 
               L 375 340 
               L 385 105 
               L 300 65 
               C 270 95, 170 95, 140 65 Z"
            fill="url(#suitSheen)"
          />

          {/* Peaked / Notched Lapels */}
          {/* Left Lapel */}
          <path
            d="M 175 75 
               L 135 155 
               L 100 170 
               L 155 285 
               L 220 285 
               L 185 150 Z"
            fill="#09090b"
            stroke="#ffffff"
            strokeWidth="0.8"
            strokeOpacity="0.2"
          />
          {/* Right Lapel */}
          <path
            d="M 265 75 
               L 305 155 
               L 340 170 
               L 285 285 
               L 220 285 
               L 255 150 Z"
            fill="#09090b"
            stroke="#ffffff"
            strokeWidth="0.8"
            strokeOpacity="0.2"
          />

          {/* Clean V-Neck Inner Shirt & Tie Anchor */}
          <path d="M 185 75 L 220 215 L 255 75 Z" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1" />
          <path d="M 215 130 L 225 130 L 223 235 L 217 235 Z" fill="#b91c1c" />

          {/* Chest Welt Pocket */}
          <line x1="140" y1="210" x2="185" y2="205" stroke="#ffffff" strokeWidth="2.5" strokeOpacity="0.7" />

          {/* Horn Buttons */}
          <circle cx="205" cy="315" r="5" fill="#C9A96E" stroke="#18181b" strokeWidth="1.5" />
          <circle cx="235" cy="315" r="5" fill="#C9A96E" stroke="#18181b" strokeWidth="1.5" />
          <circle cx="205" cy="365" r="5" fill="#C9A96E" stroke="#18181b" strokeWidth="1.5" />
          <circle cx="235" cy="365" r="5" fill="#C9A96E" stroke="#18181b" strokeWidth="1.5" />

          {/* Side Flap Pockets */}
          <path d="M 125 380 L 175 380" stroke="#000000" strokeWidth="4" strokeOpacity="0.5" strokeLinecap="round" />
          <path d="M 265 380 L 315 380" stroke="#000000" strokeWidth="4" strokeOpacity="0.5" strokeLinecap="round" />

          {/* Sleeve Cuffs & Seams */}
          <line x1="65" y1="330" x2="115" y2="320" stroke="#000000" strokeWidth="2" strokeOpacity="0.4" />
          <line x1="325" y1="320" x2="375" y2="330" stroke="#000000" strokeWidth="2" strokeOpacity="0.4" />

          {/* Lower Trousers Extension if full suit */}
          {isSuit && (
            <g opacity="0.95">
              {/* Left Trouser Leg */}
              <path
                d="M 150 480 L 140 595 L 205 595 L 215 480 Z"
                fill="#18181b"
                stroke="#000000"
                strokeWidth="1.5"
              />
              <line x1="172" y1="485" x2="172" y2="590" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.15" />

              {/* Right Trouser Leg */}
              <path
                d="M 225 480 L 235 595 L 300 595 L 290 480 Z"
                fill="#18181b"
                stroke="#000000"
                strokeWidth="1.5"
              />
              <line x1="262" y1="485" x2="262" y2="590" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.15" />
            </g>
          )}
        </g>
      </svg>
    );
  }

  // 4. Relaxed Silk Overshirt / Camp Collar Shirt / Tops
  return (
    <svg
      viewBox="0 0 420 520"
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      style={{ opacity, transform: `scale(${scale})` }}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="shirtSheen" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="50%" stopColor="#000000" stopOpacity="0.0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
        </linearGradient>
        <filter id="shirtShadow" x="-20%" y="-10%" width="140%" height="130%">
          <feDropShadow dx="0" dy="15" stdDeviation="18" floodColor="#000000" floodOpacity="0.5" />
        </filter>
      </defs>

      <g filter="url(#shirtShadow)">
        {/* Shirt Body with French Cuffs */}
        <path
          d="M 145 70 
             L 60 115 
             L 75 320 
             L 125 305 
             L 130 460 
             C 170 475, 250 475, 290 460 
             L 295 305 
             L 345 320 
             L 360 115 
             L 275 70 
             C 245 95, 175 95, 145 70 Z"
          fill={primaryColor}
        />
        <path
          d="M 145 70 
             L 60 115 
             L 75 320 
             L 125 305 
             L 130 460 
             C 170 475, 250 475, 290 460 
             L 295 305 
             L 345 320 
             L 360 115 
             L 275 70 
             C 245 95, 175 95, 145 70 Z"
          fill="url(#shirtSheen)"
        />

        {/* Camp Collar Points */}
        <path d="M 145 70 L 175 145 L 210 110 L 180 75 Z" fill="#e6ded3" stroke="#000000" strokeWidth="1" />
        <path d="M 275 70 L 245 145 L 210 110 L 240 75 Z" fill="#e6ded3" stroke="#000000" strokeWidth="1" />

        {/* Center Placket & Mother-of-Pearl Buttons */}
        <line x1="210" y1="110" x2="210" y2="465" stroke="#000000" strokeWidth="2.5" strokeOpacity="0.3" />
        <circle cx="210" cy="180" r="4.5" fill="#fdfbf7" stroke="#18181b" strokeWidth="1" />
        <circle cx="210" cy="240" r="4.5" fill="#fdfbf7" stroke="#18181b" strokeWidth="1" />
        <circle cx="210" cy="300" r="4.5" fill="#fdfbf7" stroke="#18181b" strokeWidth="1" />
        <circle cx="210" cy="360" r="4.5" fill="#fdfbf7" stroke="#18181b" strokeWidth="1" />
        <circle cx="210" cy="420" r="4.5" fill="#fdfbf7" stroke="#18181b" strokeWidth="1" />

        {/* Chest Patch Pocket */}
        <path d="M 150 190 L 185 190 L 185 240 L 150 240 Z" stroke="#000000" strokeWidth="1.5" strokeOpacity="0.35" />
      </g>
    </svg>
  );
};
