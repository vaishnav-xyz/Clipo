import React, { useId } from 'react';
import { useTheme } from '../context/ThemeContext';

export default function LogoIcon({ 
  size = 28, 
  style = {}, 
  className = "", 
  animated = false,
  glow = false,
  alt = "Clipo AI Logo"
}) {
  const { isDark = true } = useTheme();

  const uniqueId = useId().replace(/[^a-zA-Z0-9-_]/g, '');
  const idBarLeft = `metal-bl-${uniqueId}`;
  const idBarRight = `metal-br-${uniqueId}`;
  const idStrokeLeft = `metal-sl-${uniqueId}`;
  const idStrokeRight = `metal-sr-${uniqueId}`;
  const idNode = `metal-node-${uniqueId}`;
  const idSheen = `metal-sheen-${uniqueId}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={alt}
      shapeRendering="geometricPrecision"
      textRendering="geometricPrecision"
      className={`clipo-logo-svg ${animated ? 'clipo-logo-animated' : ''} ${className}`}
      style={{
        display: 'inline-block',
        verticalAlign: 'middle',
        flexShrink: 0,
        shapeRendering: 'geometricPrecision',
        transform: 'translateZ(0)',
        backfaceVisibility: 'hidden',
        WebkitFontSmoothing: 'antialiased',
        filter: isDark 
          ? 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.45)) drop-shadow(0 1px 2px rgba(0, 0, 0, 0.25))' 
          : 'drop-shadow(0 1.5px 3px rgba(0, 0, 0, 0.12))',
        transition: 'transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), filter 0.3s ease',
        ...style
      }}
    >
      <defs>
        {isDark ? (
          <>
            {/* Dark Mode: Silky Polished Chrome & Brushed Platinum */}
            <linearGradient id={idBarLeft} x1="5.2" y1="4.5" x2="9.3" y2="19.5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="15%" stopColor="#F1F5F9" />
              <stop offset="32%" stopColor="#CBD5E1" />
              <stop offset="50%" stopColor="#64748B" />
              <stop offset="66%" stopColor="#334155" />
              <stop offset="80%" stopColor="#94A3B8" />
              <stop offset="92%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            <linearGradient id={idBarRight} x1="14.6" y1="4.5" x2="18.7" y2="19.5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="15%" stopColor="#F1F5F9" />
              <stop offset="32%" stopColor="#CBD5E1" />
              <stop offset="50%" stopColor="#64748B" />
              <stop offset="66%" stopColor="#334155" />
              <stop offset="80%" stopColor="#94A3B8" />
              <stop offset="92%" stopColor="#E2E8F0" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>

            {/* Ultra-Smooth Satin Rim Stroke */}
            <linearGradient id={idStrokeLeft} x1="5.5" y1="4.7" x2="9.1" y2="19.3" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="35%" stopColor="#CBD5E1" stopOpacity="0.4" />
              <stop offset="65%" stopColor="#475569" stopOpacity="0.25" />
              <stop offset="85%" stopColor="#1E293B" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.5" />
            </linearGradient>

            <linearGradient id={idStrokeRight} x1="14.9" y1="4.7" x2="18.5" y2="19.3" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="35%" stopColor="#CBD5E1" stopOpacity="0.4" />
              <stop offset="65%" stopColor="#475569" stopOpacity="0.25" />
              <stop offset="85%" stopColor="#1E293B" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#94A3B8" stopOpacity="0.5" />
            </linearGradient>

            {/* Seamless Polished Chrome Spherical Nodes */}
            <radialGradient id={idNode} cx="32%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="18%" stopColor="#F8FAFC" />
              <stop offset="38%" stopColor="#CBD5E1" />
              <stop offset="60%" stopColor="#64748B" />
              <stop offset="82%" stopColor="#334155" />
              <stop offset="100%" stopColor="#1E293B" />
            </radialGradient>

            {/* Feathered Cylindrical Gloss Sheen with Soft Lateral Falloff */}
            <linearGradient id={idSheen} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="30%" stopColor="#FFFFFF" stopOpacity="0.35" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.6" />
              <stop offset="70%" stopColor="#FFFFFF" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </>
        ) : (
          <>
            {/* Light Mode: Polished Gunmetal & Dark Tungsten Chrome */}
            <linearGradient id={idBarLeft} x1="5.2" y1="4.5" x2="9.3" y2="19.5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="15%" stopColor="#64748B" />
              <stop offset="35%" stopColor="#334155" />
              <stop offset="55%" stopColor="#1E293B" />
              <stop offset="75%" stopColor="#475569" />
              <stop offset="90%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>

            <linearGradient id={idBarRight} x1="14.6" y1="4.5" x2="18.7" y2="19.5" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="15%" stopColor="#64748B" />
              <stop offset="35%" stopColor="#334155" />
              <stop offset="55%" stopColor="#1E293B" />
              <stop offset="75%" stopColor="#475569" />
              <stop offset="90%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>

            <linearGradient id={idStrokeLeft} x1="5.5" y1="4.7" x2="9.1" y2="19.3" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#334155" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.45" />
            </linearGradient>

            <linearGradient id={idStrokeRight} x1="14.9" y1="4.7" x2="18.5" y2="19.3" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#94A3B8" stopOpacity="0.5" />
              <stop offset="50%" stopColor="#334155" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#0F172A" stopOpacity="0.45" />
            </linearGradient>

            <radialGradient id={idNode} cx="32%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#F8FAFC" />
              <stop offset="22%" stopColor="#94A3B8" />
              <stop offset="50%" stopColor="#334155" />
              <stop offset="78%" stopColor="#0F172A" />
              <stop offset="90%" stopColor="#64748B" />
              <stop offset="100%" stopColor="#1E293B" />
            </radialGradient>

            <linearGradient id={idSheen} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0" />
              <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
            </linearGradient>
          </>
        )}
      </defs>

      <g transform="rotate(-30 12 12)" shapeRendering="geometricPrecision">
        {/* Satellite Dot 1 — Solid Metallic Sphere */}
        <circle 
          cx="7.3" 
          cy="3.2" 
          r="1.45" 
          fill={`url(#${idNode})`} 
          stroke={isDark ? "rgba(255, 255, 255, 0.45)" : "rgba(15, 23, 42, 0.3)"} 
          strokeWidth="0.3" 
        />
        {/* Dot 1 Smooth Specular Glint */}
        <circle cx="6.9" cy="2.8" r="0.4" fill="#FFFFFF" opacity="0.8" />

        {/* Left Metallic Capsule Bar */}
        <rect
          x="5.5"
          y="4.7"
          width="3.6"
          height="14.6"
          rx="1.8"
          ry="1.8"
          fill={`url(#${idBarLeft})`}
          stroke={`url(#${idStrokeLeft})`}
          strokeWidth="0.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Left Capsule Inset Gloss Sheen (Feathered laterally) */}
        <rect
          x="5.9"
          y="5.3"
          width="1.6"
          height="11.4"
          rx="0.8"
          ry="0.8"
          fill={`url(#${idSheen})`}
        />

        {/* Right Metallic Capsule Bar */}
        <rect
          x="14.9"
          y="4.7"
          width="3.6"
          height="14.6"
          rx="1.8"
          ry="1.8"
          fill={`url(#${idBarRight})`}
          stroke={`url(#${idStrokeRight})`}
          strokeWidth="0.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Right Capsule Inset Gloss Sheen (Feathered laterally) */}
        <rect
          x="15.3"
          y="6.6"
          width="1.6"
          height="11.4"
          rx="0.8"
          ry="0.8"
          fill={`url(#${idSheen})`}
          transform="rotate(180 16.1 12.3)"
        />

        {/* Satellite Dot 2 — Solid Metallic Sphere */}
        <circle 
          cx="16.7" 
          cy="20.8" 
          r="1.45" 
          fill={`url(#${idNode})`} 
          stroke={isDark ? "rgba(255, 255, 255, 0.45)" : "rgba(15, 23, 42, 0.3)"} 
          strokeWidth="0.3" 
        />
        {/* Dot 2 Smooth Specular Glint */}
        <circle cx="16.3" cy="20.4" r="0.4" fill="#FFFFFF" opacity="0.8" />
      </g>
    </svg>
  );
}
