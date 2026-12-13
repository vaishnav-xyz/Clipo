import React from 'react';

/**
 * HeroLinesScene — Architectural multi-line grid with dedicated hero animations:
 * 1. 10-column vertical structural guidelines with dashed/solid cadences
 * 2. 4 horizontal coordinate horizon lines
 * 3. Animated downward and crosswise streaming laser energy beams
 * 4. Sweeping radar/scanner horizon beam
 * 5. Pulsing crosshairs (+) and technical coordinate tags at intersections
 * 6. Precision corner reticle brackets framing the hero
 * 7. Ambient floating telemetry chips (Engine Live & Latency metrics)
 */
export default function HeroLinesScene() {
  return (
    <div className="hero-lines-overlay" aria-hidden="true">
      {/* Subtle top ambient radial lighting */}
      <div className="hero-lines-ambient-glow" />

      {/* Sweeping Horizon Radar Scan Beam */}
      <div className="hero-radar-sweep" />

      {/* Horizontal Coordinate Lines */}
      <div className="hero-h-line hero-h-line-1">
        <div className="hero-laser-h hero-laser-h-1" />
      </div>
      <div className="hero-h-line hero-h-line-2" />
      <div className="hero-h-line hero-h-line-3">
        <div className="hero-laser-h hero-laser-h-2" />
      </div>
      <div className="hero-h-line hero-h-line-4" />

      {/* Vertical Guidelines Matrix */}
      <div className="hero-v-lines-container">
        {/* Col 1 — 6% */}
        <div className="hero-v-line hero-v-1">
          <div className="hero-laser-v hero-laser-cyan hero-beam-d1" />
        </div>

        {/* Col 2 — 15% */}
        <div className="hero-v-line hero-v-2 hero-dashed" />

        {/* Col 3 — 26% */}
        <div className="hero-v-line hero-v-3">
          <div className="hero-laser-v hero-laser-silver hero-beam-d3" />
        </div>

        {/* Col 4 — 37% */}
        <div className="hero-v-line hero-v-4 hero-dashed" />

        {/* Col 5 — 48% (Center Left) */}
        <div className="hero-v-line hero-v-5">
          <div className="hero-laser-v hero-laser-emerald hero-beam-d2" />
        </div>

        {/* Col 6 — 52% (Center Right) */}
        <div className="hero-v-line hero-v-6">
          <div className="hero-laser-v hero-laser-cyan hero-beam-d5" />
        </div>

        {/* Col 7 — 63% */}
        <div className="hero-v-line hero-v-7 hero-dashed" />

        {/* Col 8 — 74% */}
        <div className="hero-v-line hero-v-8">
          <div className="hero-laser-v hero-laser-silver hero-beam-d4" />
        </div>

        {/* Col 9 — 85% */}
        <div className="hero-v-line hero-v-9 hero-dashed" />

        {/* Col 10 — 94% */}
        <div className="hero-v-line hero-v-10">
          <div className="hero-laser-v hero-laser-emerald hero-beam-d6" />
        </div>
      </div>

      {/* Grid Intersection Crosshairs (+) with Technical Coordinates */}
      <div className="hero-crosshair hero-crosshair-tl">
        <span className="crosshair-mark">+</span>
        <span className="crosshair-tag">GRID // 01</span>
      </div>

      <div className="hero-crosshair hero-crosshair-tr">
        <span className="crosshair-mark">+</span>
        <span className="crosshair-tag">LAT // 120.4</span>
      </div>

      <div className="hero-crosshair hero-crosshair-bl">
        <span className="crosshair-mark">+</span>
        <span className="crosshair-tag">SYS // CORE</span>
      </div>

      <div className="hero-crosshair hero-crosshair-br">
        <span className="crosshair-mark">+</span>
        <span className="crosshair-tag">NODE // 04</span>
      </div>

      <div className="hero-crosshair hero-crosshair-mid-l">
        <span className="crosshair-mark">+</span>
      </div>

      <div className="hero-crosshair hero-crosshair-mid-r">
        <span className="crosshair-mark">+</span>
      </div>

      {/* Precision Corner Reticle Brackets framing hero zone */}
      <div className="hero-brackets-wrapper">
        <div className="hero-bracket hero-bracket-tl" />
        <div className="hero-bracket hero-bracket-tr" />
        <div className="hero-bracket hero-bracket-bl" />
        <div className="hero-bracket hero-bracket-br" />
      </div>

      {/* Desktop Ambient Floating Telemetry Cards */}
      <div className="hero-telemetry hero-telemetry-left">
        <div className="telemetry-inner">
          <div className="telemetry-header">
            <span className="telemetry-dot telemetry-dot-emerald" />
            <span className="telemetry-status">ENGINE // ACTIVE</span>
          </div>
          <div className="telemetry-metric">128K CTX • REASONING</div>
          <div className="telemetry-bars">
            <span className="tbar tbar-1" />
            <span className="tbar tbar-2" />
            <span className="tbar tbar-3" />
            <span className="tbar tbar-4" />
          </div>
        </div>
        <div className="telemetry-connector-line" />
      </div>

      <div className="hero-telemetry hero-telemetry-right">
        <div className="telemetry-connector-line" />
        <div className="telemetry-inner">
          <div className="telemetry-header">
            <span className="telemetry-dot telemetry-dot-cyan" />
            <span className="telemetry-status">SYS // 02 ONLINE</span>
          </div>
          <div className="telemetry-metric">LATENCY &lt; 1.2s • MULTI-MODEL</div>
          <div className="telemetry-pulse-indicator">
            <span className="pulse-wave" />
            <span className="pulse-label">OPTIMAL</span>
          </div>
        </div>
      </div>
    </div>
  );
}
