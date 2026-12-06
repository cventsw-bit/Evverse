import React from 'react';

interface QrMatrixSvgProps {
  seedId: string;
  label: string;
  className?: string;
}

// Default Stitch SVG path for EV-4K9Q2, plus deterministic generator for reset IDs
const DEFAULT_PATH =
  'M2 2h7v7H2V2zm1 1v5h5V3H3zm1 1h3v3H4V4zm16-2h7v7h-7V2zm1 1v5h5V3h-5zm1 1h3v3h-3V4zM2 20h7v7H2v-7zm1 1v5h5v-5H3zm1 1h3v3H4v-3zm7-19h2v2h-2V3zm3 0h2v1h-2V3zm2 2h2v2h-2V5zm-4 1h2v3h-2V6zm4 2h2v2h-2V8zm-6 2h2v2h-2v-2zm3 0h2v3h-2v-3zm3 1h2v2h-2v-2zM2 11h2v2H2v-2zm3 0h3v2H5v-2zm4 1h2v3H9v-3zm-6 2h2v2H3v-2zm3 1h2v2H6v-2zm5-1h3v2h-3v-2zm4 0h2v3h-2v-3zm3-2h2v2h-2v-2zm3 0h2v2h-2v-2zm2 2h2v3h-2v-3zm-4 2h2v2h-2v-2zm3 2h2v2h-2v-2zm-5 1h2v2h-2v-2zm-3-1h2v3h-2v-3zm-3 2h2v2h-2v-2zm-4-1h2v2H8v-2zm8 2h2v2h-2v-2zm3 1h3v2h-3v-2zm-6 2h2v2h-2v-2zm3 1h2v2h-2v-2zm4 0h2v2h-2v-2zm-9 1h2v2h-2v-2zm3 1h2v1h-2v-1zm5 0h2v2h-2v-2z';

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export const QrMatrixSvg: React.FC<QrMatrixSvgProps> = ({ seedId, label, className = '' }) => {
  if (seedId === 'EV-4K9Q2') {
    return (
      <svg
        viewBox="0 0 29 29"
        className={`w-full h-full text-light-on-surface ${className}`}
        role="img"
        aria-label={label}
      >
        <rect width="29" height="29" fill="#FFFFFF" />
        <path fill="currentColor" d={DEFAULT_PATH} />
      </svg>
    );
  }

  let state = hashSeed(seedId);
  const modules: Array<{ x: number; y: number }> = [];
  const inFinder = (x: number, y: number) =>
    (x < 10 && y < 10) || (x >= 19 && y < 10) || (x < 10 && y >= 19);

  for (let y = 2; y < 27; y++) {
    for (let x = 2; x < 27; x++) {
      if (inFinder(x, y)) continue;
      state = (state * 1664525 + 1013904223) >>> 0;
      if ((state & 1) === 1) {
        modules.push({ x, y });
      }
    }
  }

  return (
    <svg
      viewBox="0 0 29 29"
      className={`w-full h-full text-light-on-surface ${className}`}
      role="img"
      aria-label={label}
    >
      <rect width="29" height="29" fill="#FFFFFF" />
      <path
        fill="currentColor"
        d="M2 2h7v7H2V2zm1 1v5h5V3H3zm1 1h3v3H4V4zm16-2h7v7h-7V2zm1 1v5h5V3h-5zm1 1h3v3h-3V4zM2 20h7v7H2v-7zm1 1v5h5v-5H3zm1 1h3v3H4v-3z"
      />
      {modules.map((m, i) => (
        <rect key={i} x={m.x} y={m.y} width="1" height="1" fill="currentColor" />
      ))}
    </svg>
  );
};
