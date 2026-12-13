import React from 'react';

/**
 * WeMakeDevs-inspired complete line system:
 * 1. 52px repeating grid lines
 * 2. Continuous structural vertical dashed layout lines
 * 3. Animated downward-streaming neon laser beams along guide lines
 * 4. Concentric curved circuit traces / isometric line graphic
 * 5. Ambient atmospheric top lighting & vignette
 */
export default function DevLinesBackground() {
  return (
    <div className="wemake-lines-canvas" aria-hidden="true">
      {/* 1. Ambient top atmospheric radial glow */}
      <div className="wemake-ambient-glow" />

      {/* 2. Grid lines matrix (vertical & horizontal lines) */}
      <div className="wemake-grid-pattern" />

      {/* 3. Structural vertical guidelines + animated laser beams */}
      <div className="wemake-vertical-guides">
        <div className="wemake-guide-container">
          {/* Left margin dashed line + laser stream */}
          <div className="wemake-guide-line wemake-guide-left">
            <div className="wemake-laser-beam beam-delay-1" />
          </div>

          {/* 25% column dashed line + laser stream */}
          <div className="wemake-guide-line wemake-guide-col-1">
            <div className="wemake-laser-beam beam-delay-3" />
          </div>

          {/* Center column dashed line + laser stream */}
          <div className="wemake-guide-line wemake-guide-center">
            <div className="wemake-laser-beam beam-delay-2" />
          </div>

          {/* 75% column dashed line + laser stream */}
          <div className="wemake-guide-line wemake-guide-col-2">
            <div className="wemake-laser-beam beam-delay-4" />
          </div>

          {/* Right margin dashed line + laser stream */}
          <div className="wemake-guide-line wemake-guide-right">
            <div className="wemake-laser-beam beam-delay-5" />
          </div>
        </div>
      </div>

      {/* 4. WeMakeDevs-style Concentric Circuit Wireframe Lines */}
      <div className="wemake-concentric-circuit">
        <svg
          viewBox="0 0 600 450"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="circuit-svg"
        >
          <defs>
            <linearGradient id="circuitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
              <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.25" />
              <stop offset="80%" stopColor="#ffffff" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="beamTraceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00e599" stopOpacity="0" />
              <stop offset="50%" stopColor="#00e599" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#00e599" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Concentric rounded tracks matching WeMakeDevs Section 02 */}
          <path d="M 40 420 L 40 80 Q 40 40 80 40 L 580 40" stroke="url(#circuitGrad)" strokeWidth="1" strokeDasharray="6 6" />
          <path d="M 70 420 L 70 110 Q 70 70 110 70 L 580 70" stroke="url(#circuitGrad)" strokeWidth="1" />
          <path d="M 100 420 L 100 140 Q 100 100 140 100 L 580 100" stroke="url(#circuitGrad)" strokeWidth="1" strokeDasharray="8 6" />
          <path d="M 130 420 L 130 170 Q 130 130 170 130 L 580 130" stroke="url(#circuitGrad)" strokeWidth="1" />
          <path d="M 160 420 L 160 200 Q 160 160 200 160 L 580 160" stroke="url(#circuitGrad)" strokeWidth="1" strokeDasharray="4 8" />
          <path d="M 190 420 L 190 230 Q 190 190 230 190 L 580 190" stroke="url(#circuitGrad)" strokeWidth="1" />
          <path d="M 220 420 L 220 260 Q 220 220 260 220 L 580 220" stroke="url(#circuitGrad)" strokeWidth="1" strokeDasharray="6 6" />
          <path d="M 250 420 L 250 290 Q 250 250 290 250 L 580 290" stroke="url(#circuitGrad)" strokeWidth="1" />

          {/* Glowing node dots on vertices */}
          <circle cx="80" cy="40" r="3" fill="#10b981" opacity="0.6" />
          <circle cx="110" cy="70" r="2.5" fill="#38bdf8" opacity="0.6" />
          <circle cx="140" cy="100" r="2.5" fill="#10b981" opacity="0.5" />
          <circle cx="170" cy="130" r="2" fill="#ffffff" opacity="0.4" />
        </svg>
      </div>

      {/* 5. Diagonal micro-hatch texture (WeMakeDevs card / background accent) */}
      <div className="wemake-hatch-overlay" />

      {/* 6. Soft radial vignette */}
      <div className="wemake-vignette" />
    </div>
  );
}
