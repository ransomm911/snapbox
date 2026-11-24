/**
 * SnapBox — Editorial Decorative Photo Strip Showcase
 * Pure CSS + lightweight inline vector SVG (zero external image assets).
 * Showcases Classic Light & Vintage Dark 35mm Film strips with DIP filter moods.
 */

const SPROCKET_SLOTS = Array.from({ length: 9 }, (_, i) => i);

export default function DecorPhotoStrip({ variant = 'auth' }) {
  const variantClass =
    variant === 'dashboard'
      ? 'is-dashboard'
      : variant === 'landing'
      ? 'is-landing'
      : 'is-auth';

  return (
    <div
      className={`sb-editorial-showcase ${variantClass}`}
      aria-hidden="true"
    >
      <div className="sb-editorial-stage">
        {/* Strip 1: Classic Light Editorial Strip */}
        <div className="sb-decor-strip sb-strip-classic tilt-left">
          <div className="sb-strip-top-caption">
            <span className="sb-strip-sparkle">✦</span>
            <span>SnapBox Lab</span>
            <span className="sb-strip-sparkle">✦</span>
          </div>

          {/* Frame 1: Normal Warm Editorial */}
          <div className="sb-decor-frame sb-tone-normal">
            <svg viewBox="0 0 120 90" className="sb-frame-art">
              <circle cx="92" cy="22" r="14" fill="rgba(253, 251, 247, 0.62)" />
              <circle cx="24" cy="28" r="7" fill="rgba(224, 72, 38, 0.16)" />
              <circle cx="60" cy="36" r="14" fill="#5C4738" />
              <path d="M34 88c2-17 13-27 26-27s24 10 26 27" fill="#7A5E4B" />
              <path d="M49 62l11 9 11-9" stroke="rgba(253,251,247,0.72)" strokeWidth="2" fill="none" strokeLinecap="round" />
            </svg>
            <span className="sb-frame-tag">Normal</span>
          </div>

          {/* Frame 2: Grayscale Duo */}
          <div className="sb-decor-frame sb-tone-bw">
            <svg viewBox="0 0 120 90" className="sb-frame-art">
              <circle cx="88" cy="20" r="18" stroke="rgba(253,251,247,0.52)" strokeWidth="1.5" fill="none" />
              <circle cx="46" cy="38" r="12" fill="#3F3D3A" />
              <path d="M24 88c2-15 10-24 22-24s20 9 22 24" fill="#57534E" />
              <circle cx="75" cy="42" r="11" fill="#292524" />
              <path d="M56 88c2-13 9-21 19-21s17 8 19 21" fill="#44403C" />
            </svg>
            <span className="sb-frame-tag">B&amp;W</span>
          </div>

          {/* Frame 3: Vivid Boost */}
          <div className="sb-decor-frame sb-tone-vivid">
            <svg viewBox="0 0 120 90" className="sb-frame-art">
              <circle cx="26" cy="22" r="12" fill="rgba(253, 251, 247, 0.45)" />
              <path d="M94 18l2.2 5.3 5.3 2.2-5.3 2.2-2.2 5.3-2.2-5.3-5.3-2.2 5.3-2.2z" fill="rgba(253,251,247,0.86)" />
              <circle cx="58" cy="35" r="13.5" fill="#431407" />
              <path d="M33 88c3-17 13-27 25-27s22 10 25 27" fill="#7C2D12" />
              <circle cx="84" cy="48" r="4.5" fill="rgba(253,251,247,0.72)" />
            </svg>
            <span className="sb-frame-tag">Vivid</span>
          </div>

          {/* Frame 4: Retro Warm */}
          <div className="sb-decor-frame sb-tone-retro">
            <svg viewBox="0 0 120 90" className="sb-frame-art">
              <circle cx="90" cy="24" r="15" fill="rgba(255, 251, 235, 0.58)" />
              <rect x="34" y="28" width="52" height="36" rx="7" fill="#78472A" />
              <path d="M47 28l4-6h18l4 6" fill="#925835" />
              <circle cx="60" cy="46" r="11" fill="#FDE68A" opacity="0.88" />
              <circle cx="60" cy="46" r="6" fill="#5C341D" />
              <circle cx="77" cy="36" r="2.5" fill="#FEF3C7" />
            </svg>
            <span className="sb-frame-tag">Retro</span>
          </div>

          <div className="sb-decor-strip-meta">
            <span className="sb-decor-strip-date">24 NOV 2026</span>
            <span className="sb-decor-strip-footer">snapbox</span>
          </div>
        </div>

        {/* Strip 2: Vintage Dark 35mm Film Strip */}
        <div className="sb-decor-strip sb-strip-vintage tilt-right">
          <div className="sb-film-sprocket-col">
            {SPROCKET_SLOTS.map((slot) => (
              <span key={`l-${slot}`} className="sb-film-hole" />
            ))}
          </div>

          <div className="sb-film-body">
            <div className="sb-film-code">FILM · 35MM</div>

            {/* Film Frame 1: Histogram Warm */}
            <div className="sb-decor-frame sb-tone-film-warm">
              <svg viewBox="0 0 120 90" className="sb-frame-art">
                <circle cx="30" cy="24" r="11" fill="rgba(253, 224, 71, 0.22)" />
                <circle cx="62" cy="36" r="13" fill="#EFE4D2" />
                <path d="M38 88c2-16 11-26 24-26s22 10 24 26" fill="#C6B19C" />
              </svg>
              <span className="sb-frame-tag is-dark">Hist EQ</span>
            </div>

            {/* Film Frame 2: Sobel Edge Neon Line */}
            <div className="sb-decor-frame sb-tone-sobel">
              <svg viewBox="0 0 120 90" className="sb-frame-art">
                <circle cx="60" cy="35" r="13" stroke="#F4F0E8" strokeWidth="1.8" fill="none" />
                <path d="M35 88c2-16 12-26 25-26s23 10 25 26" stroke="#F4F0E8" strokeWidth="1.8" fill="none" />
                <circle cx="90" cy="22" r="8" stroke="rgba(240, 90, 54, 0.85)" strokeWidth="1.4" fill="none" />
              </svg>
              <span className="sb-frame-tag is-dark">Sobel</span>
            </div>

            {/* Film Frame 3: Threshold High Contrast */}
            <div className="sb-decor-frame sb-tone-threshold">
              <svg viewBox="0 0 120 90" className="sb-frame-art">
                <path d="M0 0h62v90H0z" fill="rgba(244,240,232,0.08)" />
                <circle cx="60" cy="36" r="13.5" fill="#FDFBF7" />
                <path d="M36 88c2-16 11-26 24-26s22 10 24 26" fill="#FDFBF7" />
              </svg>
              <span className="sb-frame-tag is-dark">Thresh</span>
            </div>

            {/* Film Frame 4: Warm Vermilion */}
            <div className="sb-decor-frame sb-tone-film-rose">
              <svg viewBox="0 0 120 90" className="sb-frame-art">
                <circle cx="88" cy="24" r="12" fill="rgba(240, 90, 54, 0.28)" />
                <path d="M60 28c5-6 14-5 17 2 3 6-1 13-17 25-16-12-20-19-17-25 3-7 12-8 17-2z" fill="#FDBA74" opacity="0.88" />
              </svg>
              <span className="sb-frame-tag is-dark">Vintage</span>
            </div>

            <div className="sb-film-polaroid-note">
              <span className="sb-film-script">SnapBox</span>
              <span className="sb-film-sub">24 · 11 · 26</span>
            </div>
          </div>

          <div className="sb-film-sprocket-col">
            {SPROCKET_SLOTS.map((slot) => (
              <span key={`r-${slot}`} className="sb-film-hole" />
            ))}
          </div>
        </div>
      </div>

      <div className="sb-editorial-tagline">
        <span className="sb-editorial-dot" />
        <span>4 Pose · 6 Filter DIP · Langsung Unduh</span>
      </div>
    </div>
  );
}
