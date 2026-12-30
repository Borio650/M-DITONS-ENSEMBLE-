import type { EmblemKind } from '../types/meditation';

interface ArtworkEmblemProps {
  emblem: EmblemKind;
  className?: string;
}

/**
 * Clean, sculptural light-silver SVG emblems styled after CinéReco's iconic poster motifs.
 */
export function ArtworkEmblem({ emblem, className = 'w-20 h-20' }: ArtworkEmblemProps) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={`emb-${emblem}`} x1="18" y1="12" x2="102" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
          <stop offset="55%" stopColor="#dfe4e7" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#aeb8bd" stopOpacity="0.78" />
        </linearGradient>
      </defs>

      {emblem === 'book' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M18 32c14-7 28-6 39 3v54c-11-9-25-10-39-3V32z" />
          <path d="M102 32c-14-7-28-6-39 3v54c11-9 25-10 39-3V32z" />
          <rect x="57" y="34" width="6" height="56" rx="3" opacity="0.3" />
        </g>
      )}

      {emblem === 'cross' && (
        <g fill={`url(#emb-${emblem})`}>
          <circle cx="60" cy="60" r="46" opacity="0.14" />
          <rect x="51" y="18" width="18" height="84" rx="7" />
          <rect x="28" y="39" width="64" height="17" rx="7" />
        </g>
      )}

      {emblem === 'harp' && (
        <g stroke={`url(#emb-${emblem})`} strokeLinecap="round" strokeLinejoin="round">
          <path d="M36 92V28c0-6 5-10 11-10 14 0 22 10 34 10 7 0 11-4 11-4v48c0 16-14 26-30 26H36z" strokeWidth="10" fill="none" />
          <line x1="50" y1="22" x2="50" y2="90" strokeWidth="4" opacity="0.85" />
          <line x1="62" y1="26" x2="62" y2="90" strokeWidth="4" opacity="0.85" />
          <line x1="74" y1="29" x2="74" y2="85" strokeWidth="4" opacity="0.85" />
        </g>
      )}

      {emblem === 'olive' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M30 92c14-26 30-46 58-64" stroke={`url(#emb-${emblem})`} strokeWidth="7" strokeLinecap="round" fill="none" />
          <ellipse cx="47" cy="56" rx="16" ry="8" transform="rotate(-48 47 56)" />
          <ellipse cx="66" cy="70" rx="15" ry="7.5" transform="rotate(14 66 70)" />
          <ellipse cx="64" cy="39" rx="15" ry="7.5" transform="rotate(-60 64 39)" />
          <ellipse cx="83" cy="52" rx="14" ry="7" transform="rotate(8 83 52)" />
          <ellipse cx="88" cy="27" rx="11" ry="6" transform="rotate(-38 88 27)" />
        </g>
      )}

      {emblem === 'lamp' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M60 18c8 12 11 19 11 26a11 11 0 1 1-22 0c0-7 3-14 11-26z" />
          <path d="M32 62h56c0 16-12 26-28 26S32 78 32 62z" />
          <rect x="44" y="92" width="32" height="8" rx="4" />
        </g>
      )}

      {emblem === 'crown' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M20 82L14 40l26 20 20-32 20 32 26-20-6 42H20z" />
          <rect x="20" y="88" width="80" height="10" rx="5" />
          <circle cx="60" cy="22" r="6" />
          <circle cx="14" cy="34" r="5" />
          <circle cx="106" cy="34" r="5" />
        </g>
      )}

      {emblem === 'dove' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M24 68c8-18 20-28 34-28 5-14 15-22 26-22-2 11-5 19-10 26 9 0 16 2 22 6-5 9-12 15-22 17-3 18-17 31-36 31-8 0-16-2-22-6 12-5 18-12 20-18-5-2-9-4-12-6z" />
        </g>
      )}

      {emblem === 'star' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M60 12l9 35 39 13-39 13-9 35-9-35-39-13 39-13 9-35z" />
          <circle cx="60" cy="60" r="10" fill="#0a0d0e" fillOpacity="0.22" />
        </g>
      )}

      {emblem === 'scroll' && (
        <g fill={`url(#emb-${emblem})`}>
          <rect x="26" y="28" width="68" height="64" rx="8" />
          <circle cx="24" cy="28" r="9" />
          <circle cx="96" cy="28" r="9" />
          <circle cx="24" cy="92" r="9" />
          <circle cx="96" cy="92" r="9" />
          <rect x="42" y="46" width="36" height="6" rx="3" fill="#0a0d0e" fillOpacity="0.28" />
          <rect x="42" y="60" width="36" height="6" rx="3" fill="#0a0d0e" fillOpacity="0.28" />
          <rect x="42" y="74" width="24" height="6" rx="3" fill="#0a0d0e" fillOpacity="0.28" />
        </g>
      )}

      {emblem === 'waves' && (
        <g stroke={`url(#emb-${emblem})`} strokeWidth="10" strokeLinecap="round" fill="none">
          <path d="M18 42c10-12 20-12 30 0s20 12 30 0 20-12 24 0" />
          <path d="M18 66c10-12 20-12 30 0s20 12 30 0 20-12 24 0" />
          <path d="M18 90c10-12 20-12 30 0s20 12 30 0 20-12 24 0" opacity="0.72" />
        </g>
      )}

      {emblem === 'anchor' && (
        <g stroke={`url(#emb-${emblem})`} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <circle cx="60" cy="28" r="10" />
          <line x1="60" y1="38" x2="60" y2="96" />
          <line x1="40" y1="54" x2="80" y2="54" />
          <path d="M26 70c0 20 16 30 34 30s34-10 34-30" />
        </g>
      )}

      {emblem === 'wheat' && (
        <g fill={`url(#emb-${emblem})`}>
          <line x1="60" y1="100" x2="60" y2="26" stroke={`url(#emb-${emblem})`} strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="44" cy="40" rx="14" ry="7" transform="rotate(35 44 40)" />
          <ellipse cx="76" cy="40" rx="14" ry="7" transform="rotate(-35 76 40)" />
          <ellipse cx="44" cy="60" rx="14" ry="7" transform="rotate(35 44 60)" />
          <ellipse cx="76" cy="60" rx="14" ry="7" transform="rotate(-35 76 60)" />
          <ellipse cx="44" cy="80" rx="13" ry="6.5" transform="rotate(35 44 80)" />
          <ellipse cx="76" cy="80" rx="13" ry="6.5" transform="rotate(-35 76 80)" />
        </g>
      )}

      {emblem === 'flame' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M62 16c18 22 30 36 30 56 0 18-14 32-32 32S28 90 28 72c0-15 8-27 18-36 1 10 5 15 11 16-3-13-1-25 5-36z" />
          <path d="M60 60c8 10 12 16 12 24 0 7-5 12-12 12s-12-5-12-12c0-8 4-14 12-24z" fill="#0a0d0e" fillOpacity="0.22" />
        </g>
      )}

      {emblem === 'sun' && (
        <g fill={`url(#emb-${emblem})`}>
          <circle cx="60" cy="60" r="24" />
          <g stroke={`url(#emb-${emblem})`} strokeWidth="8" strokeLinecap="round">
            <line x1="60" y1="14" x2="60" y2="26" />
            <line x1="60" y1="94" x2="60" y2="106" />
            <line x1="14" y1="60" x2="26" y2="60" />
            <line x1="94" y1="60" x2="106" y2="60" />
            <line x1="27" y1="27" x2="36" y2="36" />
            <line x1="84" y1="84" x2="93" y2="93" />
            <line x1="93" y1="27" x2="84" y2="36" />
            <line x1="36" y1="84" x2="27" y2="93" />
          </g>
        </g>
      )}

      {emblem === 'heart' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M60 98S20 73 20 44c0-13 10-23 22-23 8 0 14 4 18 10 4-6 10-10 18-10 12 0 22 10 22 23 0 29-40 54-40 54z" />
        </g>
      )}

      {emblem === 'shield' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M60 14L24 28v30c0 24 15 41 36 48 21-7 36-24 36-48V28L60 14z" />
          <rect x="55" y="37" width="10" height="44" rx="4" fill="#0a0d0e" fillOpacity="0.22" />
          <rect x="42" y="50" width="36" height="9" rx="4" fill="#0a0d0e" fillOpacity="0.22" />
        </g>
      )}

      {emblem === 'path' && (
        <g fill={`url(#emb-${emblem})`}>
          {/* Guiding sun above gentle hills */}
          <circle cx="60" cy="34" r="11" />
          {/* Curved horizon hills */}
          <path d="M16 74c14-14 28-14 44-4s30 10 44-4v30H16V74z" opacity="0.32" />
          {/* Serene winding stream / trail */}
          <path
            d="M57 52c-12 8-10 18 4 22s16 14-5 24h20c14-10 12-22-3-28s-12-12-4-18H57z"
          />
        </g>
      )}

      {emblem === 'chalice' && (
        <g fill={`url(#emb-${emblem})`}>
          <path d="M30 22h60v22c0 18-13 30-30 30S30 62 30 44V22z" />
          <rect x="54" y="70" width="12" height="22" rx="4" />
          <rect x="38" y="90" width="44" height="10" rx="5" />
        </g>
      )}
    </svg>
  );
}
