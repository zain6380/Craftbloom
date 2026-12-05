import { useId } from "react";
import "./CandleArt.css";

export default function CandleArt({
  art = {},
  name = "CraftBloom",
  className = "",
  glow = true,
}) {
  const uid = `c${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const jar = art.jar ?? "#d9c6ac";
  const wax = art.wax ?? "#f2e7d6";
  const label = art.label ?? "#91615a";
  const accent = art.accent ?? "#bf9e72";

  const glassId = `glass-${uid}`;
  const waxId = `wax-${uid}`;
  const flameId = `flame-${uid}`;
  const glowId = `glow-${uid}`;
  const sheenId = `sheen-${uid}`;

  return (
    <div className={`candle-art ${className}`.trim()}>
      <svg
        viewBox="0 0 320 380"
        className="candle-art__svg"
        role="img"
        aria-label={`${name} candle`}
      >
        <defs>
          <linearGradient id={glassId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={jar} stopOpacity="0.45" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="1" stopColor={jar} stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id={waxId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.5" />
            <stop offset="0.2" stopColor={wax} />
            <stop offset="1" stopColor={wax} />
          </linearGradient>
          <radialGradient id={flameId} cx="0.5" cy="0.72" r="0.62">
            <stop offset="0" stopColor="#fff3c4" />
            <stop offset="0.45" stopColor={accent} />
            <stop offset="1" stopColor="#bf7a45" />
          </radialGradient>
          <radialGradient id={glowId} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor={accent} stopOpacity="0.55" />
            <stop offset="1" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={sheenId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="0.5" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>

        {glow && (
          <ellipse cx="160" cy="120" rx="98" ry="120" fill={`url(#${glowId})`} />
        )}

        <ellipse cx="160" cy="338" rx="94" ry="14" fill="#2c2723" opacity="0.1" />

        <g className="candle-art__flame">
          <path
            d="M160 46c14 24 26 38 26 54a26 26 0 1 1-52 0c0-16 12-30 26-54Z"
            fill={`url(#${flameId})`}
          />
          <path
            d="M160 74c7 12 13 19 13 28a13 13 0 1 1-26 0c0-9 6-16 13-28Z"
            fill="#fff6d8"
            opacity="0.92"
          />
        </g>

        <path
          d="M160 124v14"
          stroke="#4a3a2c"
          strokeWidth="3"
          strokeLinecap="round"
        />

        <rect
          x="76"
          y="140"
          width="168"
          height="190"
          rx="30"
          fill={`url(#${glassId})`}
          stroke="rgba(255,255,255,0.55)"
          strokeWidth="2"
        />

        <rect
          x="82"
          y="192"
          width="156"
          height="132"
          rx="24"
          fill={`url(#${waxId})`}
        />
        <ellipse cx="160" cy="192" rx="78" ry="12" fill={wax} opacity="0.9" />
        <ellipse cx="160" cy="192" rx="78" ry="12" fill="#ffffff" opacity="0.28" />

        <g>
          <rect x="99" y="232" width="122" height="64" rx="7" fill={label} />
          <rect
            x="99"
            y="232"
            width="122"
            height="64"
            rx="7"
            fill="#000000"
            opacity="0.06"
          />
          <text
            x="160"
            y="262"
            textAnchor="middle"
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="15"
            letterSpacing="1.4"
            fill="#fdf5e6"
          >
            CRAFTBLOOM
          </text>
          <line
            x1="122"
            y1="271"
            x2="198"
            y2="271"
            stroke={accent}
            strokeWidth="1"
            opacity="0.85"
          />
          <text
            x="160"
            y="285"
            textAnchor="middle"
            fontFamily="Inter, Arial, sans-serif"
            fontSize="6.4"
            letterSpacing="1.5"
            fill="#fdf5e6"
            opacity="0.88"
          >
            LIGHT UP YOUR LIFE
          </text>
        </g>

        <rect
          x="92"
          y="152"
          width="15"
          height="150"
          rx="7.5"
          fill={`url(#${sheenId})`}
          opacity="0.5"
        />
      </svg>
    </div>
  );
}
