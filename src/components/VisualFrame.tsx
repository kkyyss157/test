import React, { useState } from 'react';
import { CustomVisualType } from '../types/cms';

interface VisualFrameProps {
  imageUrl?: string;
  customVisualType?: CustomVisualType;
  title: string;
  subtitle?: string;
  className?: string;
  aspectClass?: string;
}

export const VisualFrame: React.FC<VisualFrameProps> = ({
  imageUrl,
  customVisualType = 'none',
  title,
  subtitle,
  className = '',
  aspectClass = 'aspect-[4/3]',
}) => {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(imageUrl && imageUrl.trim().length > 0 && !imgError);

  if (showImage) {
    return (
      <div
        className={`relative overflow-hidden ${aspectClass} ${className}`}
        style={{ backgroundColor: 'var(--ds-surface-alt)' }}
      >
        <img
          src={imageUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex items-center justify-center ${aspectClass} ${className}`}
      style={{
        backgroundColor: 'var(--ds-surface-alt)',
        borderColor: 'var(--ds-border)',
      }}
    >
      <BespokeSvgArt type={customVisualType} title={title} subtitle={subtitle} />
    </div>
  );
};

const BespokeSvgArt: React.FC<{
  type: CustomVisualType;
  title: string;
  subtitle?: string;
}> = ({ type, title, subtitle }) => {
  if (type === 'svg-monogram') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        role="img"
        aria-label={title}
      >
        <defs>
          <radialGradient id="monogramGlow" cx="50%" cy="50%" r="60%">
            <stop offset="0%" stopColor="var(--ds-accent)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="var(--ds-surface-alt)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="400" height="300" fill="var(--ds-surface-alt)" />
        <rect width="400" height="300" fill="url(#monogramGlow)" />
        {/* Construction Grid */}
        <g stroke="var(--ds-text)" strokeOpacity="0.08" strokeWidth="1">
          <line x1="80" y1="0" x2="80" y2="300" />
          <line x1="200" y1="0" x2="200" y2="300" />
          <line x1="320" y1="0" x2="320" y2="300" />
          <line x1="0" y1="75" x2="400" y2="75" />
          <line x1="0" y1="150" x2="400" y2="150" />
          <line x1="0" y1="225" x2="400" y2="225" />
          <circle cx="200" cy="150" r="82" fill="none" />
          <circle cx="200" cy="150" r="52" fill="none" />
        </g>
        {/* Geometric VERVE Monogram */}
        <path
          d="M148 106 L200 202 L252 106"
          fill="none"
          stroke="var(--ds-text)"
          strokeWidth="10"
          strokeLinecap="square"
        />
        <path
          d="M172 106 L200 158 L228 106"
          fill="none"
          stroke="var(--ds-accent)"
          strokeWidth="6"
          strokeLinecap="square"
        />
        <circle cx="200" cy="212" r="4" fill="var(--ds-accent)" />
        <text
          x="200"
          y="264"
          textAnchor="middle"
          fill="var(--ds-text-muted)"
          fontSize="11"
          letterSpacing="3"
          fontFamily="JetBrains Mono, monospace"
        >
          1 : 1.618 GOLDEN RATIO SYSTEM
        </text>
      </svg>
    );
  }

  if (type === 'svg-wireframe') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        role="img"
        aria-label={title}
      >
        <rect width="400" height="300" fill="var(--ds-surface-alt)" />
        <rect
          x="36"
          y="32"
          width="328"
          height="236"
          rx="10"
          fill="var(--ds-bg)"
          stroke="var(--ds-border)"
          strokeWidth="1.5"
        />
        {/* Top bar */}
        <line x1="36" y1="62" x2="364" y2="62" stroke="var(--ds-border)" strokeWidth="1" />
        <rect x="54" y="43" width="44" height="8" rx="2" fill="var(--ds-text)" fillOpacity="0.8" />
        <rect x="296" y="41" width="50" height="12" rx="4" fill="var(--ds-accent)" />
        {/* Bento layout */}
        <rect
          x="54"
          y="80"
          width="176"
          height="168"
          rx="6"
          fill="var(--ds-surface)"
          stroke="var(--ds-accent)"
          strokeOpacity="0.5"
        />
        <rect x="70" y="98" width="90" height="10" rx="2" fill="var(--ds-text)" fillOpacity="0.85" />
        <rect x="70" y="116" width="132" height="6" rx="2" fill="var(--ds-text-muted)" fillOpacity="0.4" />
        <rect x="70" y="130" width="110" height="6" rx="2" fill="var(--ds-text-muted)" fillOpacity="0.3" />
        <rect x="70" y="160" width="144" height="70" rx="4" fill="var(--ds-accent)" fillOpacity="0.18" />
        <rect x="244" y="80" width="102" height="78" rx="6" fill="var(--ds-surface)" stroke="var(--ds-border)" />
        <rect x="244" y="170" width="102" height="78" rx="6" fill="var(--ds-surface)" stroke="var(--ds-border)" />
        <circle cx="295" cy="119" r="18" fill="none" stroke="var(--ds-accent)" strokeWidth="2" />
        <line x1="262" y1="204" x2="328" y2="204" stroke="var(--ds-text)" strokeOpacity="0.45" strokeWidth="2" />
        <line x1="262" y1="218" x2="310" y2="218" stroke="var(--ds-text-muted)" strokeOpacity="0.3" strokeWidth="2" />
      </svg>
    );
  }

  if (type === 'svg-grid') {
    return (
      <svg
        viewBox="0 0 400 300"
        className="w-full h-full"
        role="img"
        aria-label={title}
      >
        <rect width="400" height="300" fill="var(--ds-surface-alt)" />
        <g stroke="var(--ds-text)" strokeOpacity="0.09" strokeWidth="1">
          {[40, 100, 160, 220, 280, 340].map((x) => (
            <line key={x} x1={x} y1="24" x2={x} y2="276" />
          ))}
          {[48, 108, 168, 228].map((y) => (
            <line key={y} x1="24" y1={y} x2="376" y2={y} />
          ))}
        </g>
        <rect x="40" y="48" width="180" height="60" fill="var(--ds-accent)" fillOpacity="0.2" stroke="var(--ds-accent)" />
        <rect x="220" y="108" width="120" height="120" fill="var(--ds-surface)" stroke="var(--ds-border)" />
        <path d="M56 190 L132 130 L204 190" fill="none" stroke="var(--ds-text)" strokeWidth="3" />
        <circle cx="280" cy="168" r="28" fill="none" stroke="var(--ds-accent)" strokeWidth="2.5" />
        <text
          x="44"
          y="258"
          fill="var(--ds-text-muted)"
          fontSize="11"
          fontFamily="JetBrains Mono, monospace"
        >
          UX ARCHITECTURE · CONVERSION FLOW
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 400 300"
      className="w-full h-full"
      role="img"
      aria-label={title}
    >
      <rect width="400" height="300" fill="var(--ds-surface-alt)" />
      <text
        x="36"
        y="128"
        fill="var(--ds-text)"
        fontSize="54"
        fontWeight="700"
        letterSpacing="-2"
        fontFamily="Outfit, sans-serif"
      >
        Aa 가나다
      </text>
      <line x1="36" y1="154" x2="364" y2="154" stroke="var(--ds-accent)" strokeWidth="1.5" />
      <text
        x="36"
        y="188"
        fill="var(--ds-text-muted)"
        fontSize="14"
        fontFamily="Pretendard, sans-serif"
      >
        {subtitle || title}
      </text>
      <text
        x="36"
        y="256"
        fill="var(--ds-text-muted)"
        fontSize="11"
        fontFamily="JetBrains Mono, monospace"
      >
        DING STUDIO · EDITORIAL SPECIMEN
      </text>
    </svg>
  );
};
