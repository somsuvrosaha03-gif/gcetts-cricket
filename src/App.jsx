import React, { useState, useEffect, useMemo, useRef } from 'react';

// ============================================================================
// STORAGE KEYS (PERSISTENT PIN, THEME, & TOURNAMENT STATE)
// ============================================================================
const PIN_STORAGE_KEY = 'gcetts_admin_pin_v1';
const STATE_STORAGE_KEY = 'gcetts_tournament_state_v1';
const LOGO_STORAGE_KEY = 'gcetts_custom_logo_v1';
const THEME_STORAGE_KEY = 'gcetts_ui_theme_v1';
const DEFAULT_ADMIN_PIN = '241632';
const MASTER_LIVE_PEER_ID = 'gcetts-serampore-live-master-v1';

// ============================================================================
// ERROR BOUNDARY FOR RESILIENT RUNTIME RECOVERY
// ============================================================================
class TournamentErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }
  componentDidCatch(error, info) {
    console.error('GCETTS Cricket App Error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#1a121d] p-6 text-slate-100">
          <div className="w-full max-w-md rounded-2xl border border-[#fb8500]/50 bg-[#241928] p-6 text-center shadow-2xl">
            <h2 className="text-lg font-black text-[#ffb703]">Display Recovery Mode</h2>
            <p className="mt-2 text-xs text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="mt-4 rounded-xl bg-[#fb8500] px-5 py-2.5 text-xs font-black text-slate-950 hover:bg-[#ffb703]"
            >
              Reload Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// INLINE SVG ICONS
// ============================================================================
const IconBase = ({ className = 'h-4 w-4', children }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

const SunIcon = ({ className }) => (
  <IconBase className={className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </IconBase>
);

const MoonIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </IconBase>
);

const RadioIcon = ({ className }) => (
  <IconBase className={className}>
    <circle cx="12" cy="12" r="2" />
    <path d="M16.24 7.76a6 6 0 0 1 0 8.49" />
    <path d="M7.76 16.24a6 6 0 0 1 0-8.49" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    <path d="M4.93 19.07a10 10 0 0 1 0-14.14" />
  </IconBase>
);

const ClipboardListIcon = ({ className }) => (
  <IconBase className={className}>
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M12 11h4" />
    <path d="M12 16h4" />
    <path d="M8 11h.01" />
    <path d="M8 16h.01" />
  </IconBase>
);

const TrophyIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
    <path d="M4 22h16" />
    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
    <path d="M14 14.66V17c0 .55-.47.98-.97 1.21C16.15 18.75 17 20.24 17 22" />
    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
  </IconBase>
);

const ShieldCheckIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="m9 12 2 2 4-4" />
  </IconBase>
);

const LockIcon = ({ className }) => (
  <IconBase className={className}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </IconBase>
);

const UnlockIcon = ({ className }) => (
  <IconBase className={className}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 9.9-1" />
  </IconBase>
);

const ZapIcon = ({ className }) => (
  <IconBase className={className}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </IconBase>
);

const PlayIcon = ({ className }) => (
  <IconBase className={className}>
    <polygon points="5 3 19 12 5 21 5 3" />
  </IconBase>
);

const UsersIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </IconBase>
);

const SettingsIcon = ({ className }) => (
  <IconBase className={className}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </IconBase>
);

const FileDownIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
    <path d="M12 18v-6" />
    <path d="m9 15 3 3 3-3" />
  </IconBase>
);

const UndoIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M3 7v6h6" />
    <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
  </IconBase>
);

const SwapIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="m16 3 4 4-4 4" />
    <path d="M20 7H4" />
    <path d="m8 21-4-4 4-4" />
    <path d="M4 17h16" />
  </IconBase>
);

const CheckIcon = ({ className }) => (
  <IconBase className={className}>
    <polyline points="20 6 9 17 4 12" />
  </IconBase>
);

const XIcon = ({ className }) => (
  <IconBase className={className}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </IconBase>
);

const AwardIcon = ({ className }) => (
  <IconBase className={className}>
    <circle cx="12" cy="8" r="6" />
    <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
  </IconBase>
);

const LinkIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </IconBase>
);

const CopyIcon = ({ className }) => (
  <IconBase className={className}>
    <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
  </IconBase>
);

const Share2Icon = ({ className }) => (
  <IconBase className={className}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" x2="15.42" y1="13.51" y2="17.49" />
    <line x1="15.41" x2="8.59" y1="6.51" y2="10.49" />
  </IconBase>
);

const EyeIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </IconBase>
);

const UploadIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </IconBase>
);

const WifiIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M5 12.55a11 11 0 0 1 14.08 0" />
    <path d="M1.42 9a16 16 0 0 1 21.16 0" />
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
    <line x1="12" y1="20" x2="12.01" y2="20" />
  </IconBase>
);

const MaximizeIcon = ({ className }) => (
  <IconBase className={className}>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </IconBase>
);

const MinimizeIcon = ({ className }) => (
  <IconBase className={className}>
    <polyline points="4 14 10 14 10 20" />
    <polyline points="20 10 14 10 14 4" />
    <line x1="14" y1="10" x2="21" y2="3" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </IconBase>
);

const RotateCcwIcon = ({ className }) => (
  <IconBase className={className}>
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </IconBase>
);

// ============================================================================
// OFFICIAL GCETTS SERAMPORE COLLEGE CREST (1908)
// ============================================================================
const OfficialGcettsCrest = ({ className = 'h-10 w-10' }) => (
  <svg viewBox="0 0 200 200" className={className} role="img" aria-label="GCETTS Serampore Official Crest">
    <rect x="0" y="0" width="200" height="200" rx="22" fill="#ffffff" />
    <path
      d="M28 52 C22 40 34 26 48 34 C78 20 122 20 152 34 C166 26 178 40 172 52 L156 76 C154 114 138 144 100 162 C62 144 46 114 44 76 Z"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="4.2"
      strokeLinejoin="round"
    />
    <circle cx="38" cy="48" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="3.2" />
    <circle cx="162" cy="48" r="7" fill="#ffffff" stroke="#0f172a" strokeWidth="3.2" />
    <defs>
      <path id="gcettsTopArc1" d="M48 48 Q100 27 152 48" />
      <path id="gcettsTopArc2" d="M52 62 Q100 43 148 62" />
      <path id="gcettsBottomArc" d="M50 168 Q100 183 150 168" />
    </defs>
    <text fontSize="8.3" fontWeight="900" fill="#0f172a" letterSpacing="0.4">
      <textPath href="#gcettsTopArc1" startOffset="50%" textAnchor="middle">
        GOVT. COLLEGE OF ENGINEERING
      </textPath>
    </text>
    <text fontSize="8.2" fontWeight="900" fill="#0f172a" letterSpacing="0.5">
      <textPath href="#gcettsTopArc2" startOffset="50%" textAnchor="middle">
        TEXTILE TECHNOLOGY
      </textPath>
    </text>
    <ellipse cx="78" cy="68" rx="14" ry="4.5" fill="none" stroke="#0f172a" strokeWidth="2.2" />
    <ellipse cx="122" cy="68" rx="14" ry="4.5" fill="none" stroke="#0f172a" strokeWidth="2.2" />
    <text x="100" y="71.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#0f172a">
      1908
    </text>
    <path
      d="M58 80 L100 72 L142 80 C142 114 128 139 100 152 C72 139 58 114 58 80 Z"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="3"
    />
    <line x1="59" y1="104" x2="141" y2="104" stroke="#0f172a" strokeWidth="2.5" />
    <path d="M77 104 A23 18 0 0 1 123 104 Z" fill="#0f172a" />
    <g stroke="#0f172a" strokeWidth="2">
      <line x1="100" y1="74" x2="100" y2="85" />
      <line x1="82" y1="79" x2="88" y2="89" />
      <line x1="118" y1="79" x2="112" y2="89" />
      <line x1="66" y1="88" x2="78" y2="95" />
      <line x1="134" y1="88" x2="122" y2="95" />
      <line x1="61" y1="98" x2="75" y2="101" />
      <line x1="139" y1="98" x2="125" y2="101" />
    </g>
    {[77, 100, 123].map((cx) => (
      <polygon
        key={cx}
        points={`${cx},108 ${cx + 2.2},113 ${cx + 7},113.4 ${cx + 3.4},116.8 ${cx + 4.5},121.5 ${cx},118.8 ${cx - 4.5},121.5 ${cx - 3.4},116.8 ${cx - 7},113.4 ${cx - 2.2},113`}
        fill="#0f172a"
      />
    ))}
    <rect x="96" y="125" width="8" height="20" fill="#0f172a" />
    <rect x="89" y="131" width="22" height="8" fill="#0f172a" />
    <rect x="91" y="126" width="4" height="4" transform="rotate(45 93 128)" fill="#0f172a" />
    <rect x="105" y="126" width="4" height="4" transform="rotate(45 107 128)" fill="#0f172a" />
    <rect x="91" y="140" width="4" height="4" transform="rotate(45 93 142)" fill="#0f172a" />
    <rect x="105" y="140" width="4" height="4" transform="rotate(45 107 142)" fill="#0f172a" />
    <path
      d="M44 156 C44 148 58 148 58 156 L58 164 Q100 176 142 164 L142 156 C142 148 156 148 156 156 L156 174 Q100 191 44 174 Z"
      fill="#ffffff"
      stroke="#0f172a"
      strokeWidth="3.2"
      strokeLinejoin="round"
    />
    <text x="100" y="164" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#0f172a">
      SERAMPORE
    </text>
    <text fontSize="7.4" fontWeight="900" fill="#0f172a" letterSpacing="0.4">
      <textPath href="#gcettsBottomArc" startOffset="50%" textAnchor="middle">
        GOVT. OF WEST BENGAL
      </textPath>
    </text>
  </svg>
);

// ============================================================================
// CRICKET MATH & URL HELPERS
// ============================================================================
function formatOvers(legalBalls) {
  const safeBalls = Math.max(0, Number(legalBalls) || 0);
  return `${Math.floor(safeBalls / 6)}.${safeBalls % 6}`;
}

function calcRunRate(runs, legalBalls) {
  const safeBalls = Number(legalBalls) || 0;
  if (safeBalls <= 0) return '0.00';
  return ((Number(runs || 0) / safeBalls) * 6).toFixed(2);
}

function calcStrikeRate(runs, balls) {
  const safeBalls = Number(balls) || 0;
  if (safeBalls <= 0) return '0.0';
  return ((Number(runs || 0) / safeBalls) * 100).toFixed(1);
}

function normalizePlayerName(name) {
  return String(name || '').trim().toUpperCase();
}

function readSavedAdminPin() {
  try {
    const directPin = localStorage.getItem(PIN_STORAGE_KEY);
    if (directPin && /^\d{6}$/.test(directPin)) {
      // Migrate installations still using the old default, while preserving
      // any PIN the admin has already customized.
      if (directPin === '123456') {
        localStorage.setItem(PIN_STORAGE_KEY, DEFAULT_ADMIN_PIN);
        return DEFAULT_ADMIN_PIN;
      }
      return directPin;
    }
    const rawState = localStorage.getItem(STATE_STORAGE_KEY);
    if (rawState) {
      const parsed = JSON.parse(rawState);
      if (parsed?.adminPin && /^\d{6}$/.test(parsed.adminPin)) {
        const migratedPin = parsed.adminPin === '123456' ? DEFAULT_ADMIN_PIN : parsed.adminPin;
        localStorage.setItem(PIN_STORAGE_KEY, migratedPin);
        if (migratedPin !== parsed.adminPin) {
          localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify({ ...parsed, adminPin: migratedPin }));
        }
        return migratedPin;
      }
    }
  } catch (err) {
    console.error('PIN read fallback:', err);
  }
  return DEFAULT_ADMIN_PIN;
}

function parseUrlAccessMode() {
  try {
    const params = new URLSearchParams(window.location.search || '');
    const modeParam = (params.get('mode') || '').toLowerCase();
    const tabParam = (params.get('tab') || '').toLowerCase();
    const hostPeerParam = params.get('host') || '';
    const hash = (window.location.hash || '').replace(/^#\/?/, '').toLowerCase();

    if (modeParam === 'admin' || hash === 'admin') {
      return { isPublicLocked: false, initialPage: 'admin', hostPeerId: '' };
    }

    if (modeParam === 'public' || hash === 'public' || hash === 'scorecard' || hostPeerParam) {
      const targetTab =
        tabParam === 'scorecard' || hash === 'scorecard'
          ? 'scorecard'
          : tabParam === 'teams'
          ? 'teams'
          : 'live';
      return { isPublicLocked: true, initialPage: targetTab, hostPeerId: hostPeerParam };
    }

    if (tabParam === 'scorecard') return { isPublicLocked: false, initialPage: 'scorecard', hostPeerId: '' };
    if (tabParam === 'teams') return { isPublicLocked: false, initialPage: 'teams', hostPeerId: '' };
  } catch (err) {
    console.error('URL parse fallback:', err);
  }
  return { isPublicLocked: false, initialPage: 'live', hostPeerId: '' };
}

function getDefaultBaseUrl() {
  try {
    const href = window.location.href || '';
    if (
      (href.startsWith('http://') || href.startsWith('https://')) &&
      !href.includes('about:srcdoc') &&
      !href.startsWith('blob:')
    ) {
      return `${window.location.origin}${window.location.pathname}`;
    }
  } catch (err) {
    console.error('Base URL fallback:', err);
  }
  return 'https://gcetts-cricket.vercel.app';
}

function copyTextToClipboard(text) {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    return ok;
  } catch (err) {
    console.error('Copy failed:', err);
    return false;
  }
}

function isSandboxedEnvironment() {
  try {
    const href = String(window.location.href || '');
    const origin = String(window.location.origin || '');
    return (
      href.startsWith('about:') ||
      href.startsWith('blob:') ||
      origin === 'null' ||
      window.self !== window.top
    );
  } catch (e) {
    return true;
  }
}

// ============================================================================
// OFFICIAL GCETTS TEAMS A–E ROSTERS
// ============================================================================
const OFFICIAL_GCETTS_TEAMS = [
  {
    id: 'A',
    name: 'Team A',
    shortName: 'TMA',
    color: '#fb8500',
    streamLabel: 'CSE',
    players: [
      { name: 'ARINDAM MALAKAR', stream: 'CSE' },
      { name: 'SANTOSH KAMILA', stream: 'CSE' },
      { name: 'SOURAV DAS', stream: 'CSE' },
      { name: 'SUBHAM CHOWDHURY', stream: 'CSE' },
      { name: 'SUBHAMOY BISWAS', stream: 'CSE' },
      { name: 'SUDIP CHOWDHURY', stream: 'CSE' },
      { name: 'SUVODIP MAHATA', stream: 'CSE' },
      { name: 'ULHAS MONDAL', stream: 'CSE' },
      { name: 'SUJIT GHOSH', stream: 'CSE' },
      { name: 'REDDHI BANDOPADHYAY', stream: 'CSE' },
      { name: 'SOMNATH HALDER', stream: 'CSE' }
    ]
  },
  {
    id: 'B',
    name: 'Team B',
    shortName: 'TMB',
    color: '#ffb703',
    streamLabel: 'CSE',
    players: [
      { name: 'DEBASHIS METARI', stream: 'CSE' },
      { name: 'DIPAM KHANRAH', stream: 'CSE' },
      { name: 'MRINMOY PATRA', stream: 'CSE' },
      { name: 'SHUBHAM BHATTACHARYYA', stream: 'CSE' },
      { name: 'SOUMADIP MISRA', stream: 'CSE' },
      { name: 'SUBHRAKANTI MAHATO', stream: 'CSE' },
      { name: 'AKASH CHAKRABORTY', stream: 'CSE' },
      { name: 'MEHEDI HASAN RAJI', stream: 'CSE' },
      { name: 'DEBOPRIYO MONDAL', stream: 'CSE' },
      { name: 'LAXMIKANTA TUDU', stream: 'CSE' },
      { name: 'ARABINDA SING', stream: 'CSE' }
    ]
  },
  {
    id: 'C',
    name: 'Team C',
    shortName: 'TMC',
    color: '#fb8500',
    streamLabel: 'IT',
    players: [
      { name: 'ABHIRUP LAYEK', stream: 'IT' },
      { name: 'JNANENDRA MOHON MAITY', stream: 'IT' },
      { name: 'RUPAM PAL', stream: 'IT' },
      { name: 'SAGUN KUMAR SAREN', stream: 'IT' },
      { name: 'SAYAN MONDAL', stream: 'IT' },
      { name: 'SUBHENDU JANA', stream: 'IT' },
      { name: 'ANKAN MAITY', stream: 'IT' },
      { name: 'KUSHAL SUTRADHAR', stream: 'IT' },
      { name: 'SADIKUL HOQUE', stream: 'IT' },
      { name: 'SAYAN SAMANTA', stream: 'IT' },
      { name: 'SAYAN MANDAL', stream: 'IT' }
    ]
  },
  {
    id: 'D',
    name: 'Team D',
    shortName: 'TMD',
    color: '#ffb703',
    streamLabel: 'IT',
    players: [
      { name: 'ANKIT DEY', stream: 'IT' },
      { name: 'APURBA MAJI', stream: 'IT' },
      { name: 'ATIN DAS', stream: 'IT' },
      { name: 'DIPTADIP HALDER', stream: 'IT' },
      { name: 'NILESH KARMAKAR', stream: 'IT' },
      { name: 'SUDIPTA SARKAR', stream: 'IT' },
      { name: 'GAURAV DAS', stream: 'IT' },
      { name: 'ARCHISMAN DAS', stream: 'IT' },
      { name: 'SHUBHRAJYOTI BHATTACHARYA', stream: 'IT' },
      { name: 'SOUMYODIP NAYEK', stream: 'IT' },
      { name: 'SUMIT DALAI', stream: 'IT' }
    ]
  },
  {
    id: 'E',
    name: 'Team E',
    shortName: 'TME',
    color: '#fb8500',
    streamLabel: 'CSE & IT',
    players: [
      { name: 'SUBHAM DE', stream: 'CSE' },
      { name: 'TRISHIRA GOLDER', stream: 'CSE' },
      { name: 'AHAMED MASUM RAHAMAN', stream: 'CSE' },
      { name: 'AMIT KUMAR RAJBHAR', stream: 'CSE' },
      { name: 'ANGSHU BISWAS', stream: 'CSE' },
      { name: 'PREET JANA', stream: 'CSE' },
      { name: 'SOMSUVRO SAHA SARDAR', stream: 'CSE' },
      { name: 'FARHAD HOSSAIN', stream: 'CSE' },
      { name: 'SWARNADWIP GHOSH', stream: 'IT' },
      { name: 'RANAK BISWAS', stream: 'IT' },
      { name: 'PRITIMAY JANA', stream: 'IT' },
      { name: 'SK TOUFIK UDDIN', stream: 'IT' }
    ]
  }
];

const OFFICIAL_AWARD_OPTIONS = [
  { id: 'potm', label: 'Player of the Match', icon: '🏆' },
  { id: 'best-bat', label: 'Best Batter', icon: '🏏' },
  { id: 'best-bowl', label: 'Best Bowler', icon: '🎯' },
  { id: 'striker', label: 'Super Striker', icon: '⚡' },
  { id: 'six-king', label: 'Maximum Sixes', icon: '💥' }
];

function cloneOfficialTeams() {
  return OFFICIAL_GCETTS_TEAMS.map((t) => ({
    ...t,
    players: t.players.map((p) => ({ ...p }))
  }));
}

function createEmptyInnings(battingTeamId, bowlingTeamId) {
  return {
    battingTeamId,
    bowlingTeamId,
    runs: 0,
    wickets: 0,
    legalBalls: 0,
    extras: { wd: 0, nb: 0, b: 0, lb: 0 },
    striker: '',
    nonStriker: '',
    bowler: '',
    battingOrder: [],
    batters: {},
    bowlingOrder: [],
    bowlers: {},
    fow: [],
    currentOverBalls: [],
    ballHistory: [],
    commentary: []
  };
}

function createInitialMatch(team1Id = 'A', team2Id = 'B', oversLimit = 8) {
  return {
    id: `M-${Date.now()}`,
    title: 'Match 1 • GCETTS 8-Over League',
    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
    oversLimit,
    team1Id,
    team2Id,
    tossWinnerId: team1Id,
    tossDecision: 'bat',
    status: 'live',
    currentInningsIndex: 0,
    target: null,
    resultText: '',
    lastEvent: null,
    innings: [createEmptyInnings(team1Id, team2Id), createEmptyInnings(team2Id, team1Id)]
  };
}

// ============================================================================
// PRE-LOADED OFFICIAL MATCH RESULT: TEAM A VS TEAM C (2026-12-02)
// ============================================================================
function createDec2CompletedMatch() {
  return {
    id: 'M-2026-12-02-AC',
    title: 'GCETTS Cricket 1st Year • Team A vs Team C',
    date: '02 Dec 2026',
    oversLimit: 8,
    team1Id: 'A',
    team2Id: 'C',
    tossWinnerId: 'A',
    tossDecision: 'bat',
    status: 'completed',
    currentInningsIndex: 1,
    target: 54,
    resultText: 'Team C won by 2 wickets',
    lastEvent: null,
    innings: [
      {
        battingTeamId: 'A',
        bowlingTeamId: 'C',
        runs: 53,
        wickets: 7,
        legalBalls: 45,
        extras: { wd: 2, nb: 3, b: 0, lb: 0 },
        striker: 'SUDIP CHOWDHURY',
        nonStriker: '',
        bowler: 'SUBHENDU JANA',
        battingOrder: [
          'SOURAV DAS',
          'SUDIP CHOWDHURY',
          'SUJIT GHOSH',
          'ULHAS MONDAL',
          'ARINDAM MALAKAR',
          'SOMNATH HALDER',
          'SANTOSH KAMILA',
          'REDDHI BANDOPADHYAY'
        ],
        batters: {
          'SOURAV DAS': { runs: 6, balls: 6, fours: 1, sixes: 0, isOut: true, dismissal: 'b ABHIRUP LAYEK' },
          'SUDIP CHOWDHURY': { runs: 18, balls: 18, fours: 2, sixes: 0, isOut: false, dismissal: 'not out' },
          'SUJIT GHOSH': { runs: 20, balls: 14, fours: 4, sixes: 0, isOut: true, dismissal: 'b ABHIRUP LAYEK' },
          'ULHAS MONDAL': { runs: 0, balls: 2, fours: 0, sixes: 0, isOut: true, dismissal: 'b ABHIRUP LAYEK' },
          'ARINDAM MALAKAR': { runs: 0, balls: 1, fours: 0, sixes: 0, isOut: true, dismissal: 'b ABHIRUP LAYEK' },
          'SOMNATH HALDER': { runs: 0, balls: 1, fours: 0, sixes: 0, isOut: true, dismissal: 'c - b SAYAN MANDAL' },
          'SANTOSH KAMILA': { runs: 4, balls: 5, fours: 1, sixes: 0, isOut: true, dismissal: 'c - b SAYAN MANDAL' },
          'REDDHI BANDOPADHYAY': { runs: 0, balls: 1, fours: 0, sixes: 0, isOut: true, dismissal: 'c - b SUBHENDU JANA' }
        },
        bowlingOrder: [
          'SADIKUL HOQUE',
          'ABHIRUP LAYEK',
          'RUPAM PAL',
          'SUBHENDU JANA',
          'SAYAN MANDAL'
        ],
        bowlers: {
          'SADIKUL HOQUE': { balls: 12, runs: 11, wickets: 0, dots: 5 },
          'ABHIRUP LAYEK': { balls: 12, runs: 12, wickets: 4, dots: 6 },
          'RUPAM PAL': { balls: 6, runs: 10, wickets: 0, dots: 1 },
          'SUBHENDU JANA': { balls: 9, runs: 14, wickets: 1, dots: 3 },
          'SAYAN MANDAL': { balls: 6, runs: 6, wickets: 2, dots: 3 }
        },
        fow: [
          { wicketNum: 1, score: 13, overs: '2.0', player: 'SOURAV DAS' },
          { wicketNum: 2, score: 46, overs: '5.3', player: 'SUJIT GHOSH' },
          { wicketNum: 3, score: 46, overs: '5.5', player: 'ULHAS MONDAL' },
          { wicketNum: 4, score: 46, overs: '6.0', player: 'ARINDAM MALAKAR' },
          { wicketNum: 5, score: 47, overs: '6.2', player: 'SOMNATH HALDER' },
          { wicketNum: 6, score: 52, overs: '7.0', player: 'SANTOSH KAMILA' },
          { wicketNum: 7, score: 53, overs: '7.3', player: 'REDDHI BANDOPADHYAY' }
        ],
        currentOverBalls: [],
        ballHistory: [],
        commentary: [
          {
            id: 101,
            over: '7.3',
            label: 'W',
            text: 'SUBHENDU JANA to REDDHI BANDOPADHYAY, WICKET! Team A finishes at 53/7.'
          }
        ]
      },
      {
        battingTeamId: 'C',
        bowlingTeamId: 'A',
        runs: 55,
        wickets: 6,
        legalBalls: 47,
        extras: { wd: 2, nb: 4, b: 0, lb: 0 },
        striker: 'JNANENDRA MOHON MAITY',
        nonStriker: 'SAYAN MONDAL',
        bowler: 'SUJIT GHOSH',
        battingOrder: [
          'SAYAN MANDAL',
          'ABHIRUP LAYEK',
          'SADIKUL HOQUE',
          'SAGUN KUMAR SAREN',
          'RUPAM PAL',
          'SUBHENDU JANA',
          'JNANENDRA MOHON MAITY',
          'SAYAN MONDAL'
        ],
        batters: {
          'SAYAN MANDAL': { runs: 4, balls: 10, fours: 0, sixes: 0, isOut: true, dismissal: 'st - b SUJIT GHOSH' },
          'ABHIRUP LAYEK': { runs: 0, balls: 1, fours: 0, sixes: 0, isOut: true, dismissal: 'c SUDIP b ULHAS MONDAL' },
          'SADIKUL HOQUE': { runs: 4, balls: 2, fours: 1, sixes: 0, isOut: true, dismissal: 'c - b ULHAS MONDAL' },
          'SAGUN KUMAR SAREN': { runs: 0, balls: 2, fours: 0, sixes: 0, isOut: true, dismissal: 'b ULHAS MONDAL' },
          'RUPAM PAL': { runs: 7, balls: 9, fours: 0, sixes: 0, isOut: true, dismissal: 'c - b SUJIT GHOSH' },
          'SUBHENDU JANA': { runs: 8, balls: 9, fours: 1, sixes: 0, isOut: true, dismissal: 'b SUDIP CHOWDHURY' },
          'JNANENDRA MOHON MAITY': { runs: 18, balls: 14, fours: 4, sixes: 0, isOut: false, dismissal: 'not out' },
          'SAYAN MONDAL': { runs: 8, balls: 4, fours: 2, sixes: 0, isOut: false, dismissal: 'not out' }
        },
        bowlingOrder: [
          'ULHAS MONDAL',
          'SOURAV DAS',
          'SUDIP CHOWDHURY',
          'SUJIT GHOSH',
          'SOMNATH HALDER'
        ],
        bowlers: {
          'ULHAS MONDAL': { balls: 6, runs: 7, wickets: 3, dots: 3 },
          'SOURAV DAS': { balls: 12, runs: 15, wickets: 0, dots: 4 },
          'SUDIP CHOWDHURY': { balls: 12, runs: 11, wickets: 1, dots: 5 },
          'SUJIT GHOSH': { balls: 11, runs: 16, wickets: 2, dots: 3 },
          'SOMNATH HALDER': { balls: 6, runs: 6, wickets: 0, dots: 2 }
        },
        fow: [
          { wicketNum: 1, score: 2, overs: '0.1', player: 'ABHIRUP LAYEK' },
          { wicketNum: 2, score: 6, overs: '0.3', player: 'SADIKUL HOQUE' },
          { wicketNum: 3, score: 6, overs: '0.5', player: 'SAGUN KUMAR SAREN' },
          { wicketNum: 4, score: 17, overs: '3.4', player: 'SAYAN MANDAL' },
          { wicketNum: 5, score: 19, overs: '4.0', player: 'RUPAM PAL' },
          { wicketNum: 6, score: 40, overs: '6.3', player: 'SUBHENDU JANA' }
        ],
        currentOverBalls: [],
        ballHistory: [],
        commentary: [
          {
            id: 201,
            over: '7.5',
            label: '4',
            text: 'Team C chases down 55/6 in 7.5 overs! Team C won by 2 wickets.'
          }
        ]
      }
    ]
  };
}

// ============================================================================
// REALISTIC AMPHITHEATER CRICKET STADIUM COMPONENT (DARK NIGHT + LIGHT MORNING)
// ============================================================================
const CricketStadium = ({
  striker,
  nonStriker,
  bowler,
  activePopup,
  battingTeamName,
  bowlingTeamName,
  isFullScreen = false,
  onToggleFullScreen,
  scoreRuns = 0,
  scoreWickets = 0,
  scoreOvers = '0.0',
  oversLimit = 8,
  bowlersUsedCount = 0,
  isLightTheme = false
}) => {
  const popupType = activePopup?.type || '';
  const isFour = popupType === 'FOUR';
  const isSix = popupType === 'SIX';
  const isWicket = popupType === 'WICKET';
  const isDot = popupType === 'DOT';
  const isSingleRun = ['1', '2', '3'].includes(popupType);
  const isExtra = ['WIDE', 'NO BALL', 'BYE', 'LEG BYE'].includes(popupType);
  const isExcited = isFour || isSix || isWicket;

  const battingPlateColor = isLightTheme ? '#FFA259' : '#fb8500';
  const bowlingPlateColor = isLightTheme ? '#FF7E7E' : '#ffb703';

  const spectators = useMemo(() => {
    const palette = isLightTheme
      ? ['#FFEDB9', '#FFCB56', '#FFA259', '#FF7E7E', '#ffffff', '#f59e0b', '#fb7185', '#fde68a']
      : ['#fb8500', '#ffb703', '#f8fafc', '#fed7aa', '#fde68a', '#fdba74', '#ffffff', '#fb923c'];
    const items = [];
    const tiers = [
      { rx: 378, ry: 205, count: 68, r: 3.1 },
      { rx: 356, ry: 193, count: 62, r: 3.0 },
      { rx: 330, ry: 178, count: 58, r: 2.9 },
      { rx: 308, ry: 165, count: 52, r: 2.8 }
    ];
    tiers.forEach((tier, tIdx) => {
      for (let i = 0; i < tier.count; i++) {
        const angle = (i / tier.count) * Math.PI * 2;
        if (angle > 1.33 * Math.PI && angle < 1.67 * Math.PI) continue;
        if (i % 9 === 0) continue;
        const jitterX = ((i * 17 + tIdx * 13) % 5) - 2;
        const jitterY = ((i * 23 + tIdx * 7) % 5) - 2;
        const x = 400 + Math.cos(angle) * tier.rx + jitterX;
        const y = 232 + Math.sin(angle) * tier.ry + jitterY;
        const color = palette[(i * 7 + tIdx * 3) % palette.length];
        const hasFlag = (i + tIdx) % 11 === 0;
        items.push({ id: `${tIdx}-${i}`, x, y, r: tier.r, color, hasFlag });
      }
    });
    return items;
  }, [isLightTheme]);

  const fielders = [
    { x: 255, y: 185 }, { x: 545, y: 188 },
    { x: 225, y: 265 }, { x: 575, y: 265 },
    { x: 305, y: 328 }, { x: 495, y: 328 },
    { x: 332, y: 150 }, { x: 472, y: 150 },
    { x: 400, y: 122 }
  ];

  const renderPopupOverlay = () => {
    if (!activePopup) return null;

    let badgeLabel = 'LIVE DELIVERY';
    let mainTitle = activePopup.title || popupType;
    let accentBg = isLightTheme
      ? 'from-[#FFEDB9]/95 via-[#ffffff]/95 to-[#FFCB56]/95 border-[#FFA259]'
      : 'from-[#1a121d]/95 via-[#2a1d2e]/95 to-[#3b2a3f]/95 border-[#fb8500]';
    let topBarGradient = isLightTheme
      ? 'from-[#FF7E7E] via-[#FFA259] to-[#FFCB56]'
      : 'from-[#fb8500] via-[#ffb703] to-[#fb8500]';
    let titleColor = isLightTheme
      ? 'from-[#9a3412] via-[#c2410c] to-[#be123c]'
      : 'from-[#ffb703] via-[#fb8500] to-[#ffb703]';
    let glowShadow = isLightTheme
      ? 'shadow-[0_20px_50px_rgba(255,162,89,0.4)]'
      : 'shadow-[0_20px_50px_rgba(251,133,0,0.35)]';

    if (isSix) {
      badgeLabel = 'MAXIMUM • OVER THE ROPES';
      mainTitle = 'SIX! 6';
      accentBg = isLightTheme
        ? 'from-[#FFEDB9]/95 via-[#FFCB56]/95 to-[#FFA259]/95 border-[#FF7E7E]'
        : 'from-[#1a121d]/95 via-[#3b2a3f]/95 to-[#2a1d2e]/95 border-[#ffb703]';
      glowShadow = isLightTheme
        ? 'shadow-[0_24px_60px_rgba(255,126,126,0.45)]'
        : 'shadow-[0_24px_60px_rgba(255,183,3,0.45)]';
    } else if (isFour) {
      badgeLabel = 'BOUNDARY • BULLET SHOT';
      mainTitle = 'FOUR! 4';
    } else if (isWicket) {
      badgeLabel = 'BREAKTHROUGH • OUT';
      mainTitle = 'WICKET!';
      accentBg = isLightTheme
        ? 'from-[#FF7E7E]/95 via-[#FFEDB9]/95 to-[#FFA259]/95 border-[#be123c]'
        : 'from-[#1a121d]/95 via-[#3b2a3f]/95 to-[#2a1d2e]/95 border-[#fb8500]';
    } else if (isDot) {
      badgeLabel = 'TIGHT BOWLING';
      mainTitle = 'DOT • 0';
    } else if (isSingleRun) {
      badgeLabel = 'RUNNING BETWEEN WICKETS';
      mainTitle = popupType === '1' ? '1 RUN' : `${popupType} RUNS`;
    } else if (isExtra) {
      badgeLabel = 'EXTRA DELIVERY';
      mainTitle = activePopup.title || 'EXTRA';
    }

    return (
      <div className="pointer-events-none absolute inset-x-0 top-0 z-40 flex items-start justify-center px-3 pt-3 sm:px-4 sm:pt-4">
        <div
          key={activePopup.id}
          className={`gcetts-pop-banner relative w-full max-w-[240px] overflow-hidden rounded-3xl border bg-gradient-to-br px-4 py-3 text-center backdrop-blur-xl sm:max-w-[290px] sm:px-6 sm:py-4 ${accentBg} ${glowShadow}`}
        >
          <div className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${topBarGradient}`} />
          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[9px] font-black uppercase tracking-[0.2em] ${
              isLightTheme
                ? 'border-[#FFA259] bg-[#FFEDB9] text-[#7c2d12]'
                : 'border-[#fb8500]/40 bg-[#3b2a3f]/80 text-[#ffb703]'
            }`}
          >
            <span className={`h-1.5 w-1.5 animate-ping rounded-full ${isLightTheme ? 'bg-[#FF7E7E]' : 'bg-[#fb8500]'}`} />
            {badgeLabel}
          </div>
          <div
            className={`mt-1.5 bg-gradient-to-r bg-clip-text text-3xl font-black tracking-tight text-transparent sm:text-5xl ${titleColor}`}
          >
            {mainTitle}
          </div>
          {activePopup.subtitle && (
            <div className={`mt-1.5 text-xs font-extrabold sm:text-sm ${isLightTheme ? 'text-[#241610]' : 'text-slate-200'}`}>
              {activePopup.subtitle}
            </div>
          )}
          <div className={`mx-auto mt-3 h-1 w-24 overflow-hidden rounded-full ${isLightTheme ? 'bg-[#FFA259]/35' : 'bg-[#3b2a3f]'}`}>
            <div className={`gcetts-toast-progress h-full bg-gradient-to-r ${topBarGradient}`} />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div
      className={
        isFullScreen
          ? `fixed inset-0 z-50 flex h-[100dvh] w-screen flex-col items-center justify-center overflow-hidden ${
              isLightTheme ? 'bg-[#FFEDB9]' : 'bg-[#1a121d]'
            }`
          : `relative w-full overflow-hidden rounded-2xl border shadow-2xl ${
              isLightTheme ? 'border-[#FFA259] bg-[#FFEDB9]' : 'border-[#fb8500]/30 bg-[#1a121d]'
            }`
      }
      style={
        isFullScreen
          ? {
              paddingTop: 'env(safe-area-inset-top, 0px)',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              paddingLeft: 'env(safe-area-inset-left, 0px)',
              paddingRight: 'env(safe-area-inset-right, 0px)'
            }
          : undefined
      }
    >
      {/* NORMAL MODE HEADER BAR */}
      {!isFullScreen && (
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 text-[10px] sm:px-3.5 sm:text-[11px] ${
            isLightTheme
              ? 'border-[#FFA259] bg-[#FFEDB9] text-[#241610]'
              : 'border-[#fb8500]/25 bg-[#241928] text-slate-200'
          }`}
        >
          <div className="flex items-center gap-1.5 font-bold">
            <span className={`inline-flex h-2 w-2 animate-pulse rounded-full ${isLightTheme ? 'bg-[#FF7E7E]' : 'bg-[#fb8500]'}`} />
            <span>GCETTS CRICKET GROUND</span>
            {isLightTheme && (
              <span className="rounded-full bg-[#FFCB56] px-2 py-0.5 text-[9px] font-black text-[#241610]">
                ☀️ MORNING MATCH
              </span>
            )}
          </div>
          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-1.5 font-bold sm:flex">
              <span className={isLightTheme ? 'text-[#9a3412]' : 'text-[#fb8500]'}>{battingTeamName} (BAT)</span>
              <span className="text-slate-500">vs</span>
              <span className={isLightTheme ? 'text-[#241610]' : 'text-[#ffb703]'}>{bowlingTeamName} (BOWL)</span>
            </div>
            {onToggleFullScreen && (
              <button
                type="button"
                onClick={onToggleFullScreen}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-black transition ${
                  isLightTheme
                    ? 'bg-[#FFA259] text-[#241610] hover:bg-[#FFCB56]'
                    : 'bg-[#fb8500] text-slate-950 hover:bg-[#ffb703]'
                }`}
              >
                <MaximizeIcon className="h-3 w-3" />
                <span>Full Screen</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* FULL-SCREEN FLOATING EXIT BUTTON */}
      {isFullScreen && onToggleFullScreen && (
        <button
          type="button"
          onClick={onToggleFullScreen}
          style={{
            top: 'max(0.75rem, env(safe-area-inset-top, 0.75rem))',
            right: 'max(0.75rem, env(safe-area-inset-right, 0.75rem))'
          }}
          className={`fixed z-30 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-black shadow-2xl backdrop-blur-md transition active:scale-95 ${
            isLightTheme
              ? 'border-[#FFA259] bg-[#FFEDB9]/95 text-[#241610] hover:bg-[#FFCB56]'
              : 'border-[#fb8500]/50 bg-[#1a121d]/90 text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950'
          }`}
        >
          <MinimizeIcon className="h-3.5 w-3.5" />
          <span>Exit Full Screen</span>
        </button>
      )}

      {/* STADIUM ARENA SVG */}
      <div
        className={
          isFullScreen
            ? `relative flex h-full w-full select-none items-center justify-center ${
                isLightTheme ? 'bg-[#FFEDB9]' : 'bg-[#1a121d]'
              }`
            : `relative aspect-[16/9] w-full select-none ${isLightTheme ? 'bg-[#FFEDB9]' : 'bg-[#1a121d]'}`
        }
      >
        <svg viewBox="0 0 800 450" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
          <defs>
            <radialGradient id="stadiumNightSky" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#3b2a3f" />
              <stop offset="65%" stopColor="#241928" />
              <stop offset="100%" stopColor="#1a121d" />
            </radialGradient>
            <linearGradient id="stadiumMorningSky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFEDB9" />
              <stop offset="50%" stopColor="#FFCB56" />
              <stop offset="100%" stopColor="#FFA259" />
            </linearGradient>

            <linearGradient id="morningSunlightBeam" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFEDB9" stopOpacity="0.55" />
              <stop offset="50%" stopColor="#FFCB56" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>

            <radialGradient id="turfGlow" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="62%" stopColor="#15803d" />
              <stop offset="100%" stopColor="#14532d" />
            </radialGradient>
            <radialGradient id="turfMorningGlow" cx="35%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#4ade80" />
              <stop offset="55%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#16a34a" />
            </radialGradient>

            <radialGradient id="floodHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffb703" stopOpacity="0.92" />
              <stop offset="45%" stopColor="#fb8500" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#fb8500" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pitchClay" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f3e1bd" />
              <stop offset="50%" stopColor="#e2c794" />
              <stop offset="100%" stopColor="#cfa972" />
            </linearGradient>
            <clipPath id="groundClip">
              <ellipse cx="400" cy="232" rx="264" ry="140" />
            </clipPath>
          </defs>

          {/* Sky Backdrop (Night in Dark Mode, Morning Sky in Light Mode) */}
          <rect
            x="0"
            y="0"
            width="800"
            height="450"
            fill={isLightTheme ? 'url(#stadiumMorningSky)' : 'url(#stadiumNightSky)'}
          />

          {/* Outer Amphitheater Tiers */}
          <ellipse
            cx="400"
            cy="232"
            rx="394"
            ry="215"
            fill={isLightTheme ? '#FFCB56' : '#3b2a3f'}
            stroke={isLightTheme ? '#FF7E7E' : '#fb8500'}
            strokeOpacity="0.7"
            strokeWidth="3"
          />
          <ellipse
            cx="400"
            cy="232"
            rx="386"
            ry="209"
            fill={isLightTheme ? '#FFEDB9' : '#241928'}
            stroke={isLightTheme ? '#FFA259' : '#523b57'}
            strokeWidth="1.5"
          />
          <ellipse
            cx="400"
            cy="232"
            rx="344"
            ry="186"
            fill={isLightTheme ? '#FFA259' : '#3b2a3f'}
            stroke={isLightTheme ? '#FF7E7E' : isSix ? '#ffb703' : '#fb8500'}
            strokeWidth={isExcited ? '4.5' : '2.5'}
          />
          <ellipse
            cx="400"
            cy="232"
            rx="338"
            ry="182"
            fill={isLightTheme ? '#475569' : '#1a121d'}
            stroke={isLightTheme ? '#94a3b8' : '#523b57'}
            strokeWidth="1"
          />

          {/* Cheering Crowd Gallery */}
          <g className={isExcited ? 'gcetts-crowd-cheer' : ''}>
            {spectators.map((fan) => (
              <g key={fan.id}>
                <circle cx={fan.x} cy={fan.y} r={fan.r} fill={fan.color} opacity="0.92" />
                {fan.hasFlag && (
                  <line
                    x1={fan.x + 1.5}
                    y1={fan.y}
                    x2={fan.x + 3.5}
                    y2={fan.y - (isExcited ? 9 : 6)}
                    stroke={isExcited ? '#ffb703' : '#fb8500'}
                    strokeWidth="1.3"
                  />
                )}
              </g>
            ))}
          </g>

          {isExcited && (
            <g>
              {[
                [140, 125], [660, 130], [115, 290], [685, 295], [275, 76], [530, 80], [320, 392], [510, 388]
              ].map(([fx, fy], idx) => (
                <circle key={idx} cx={fx} cy={fy} r="5.5" fill={isLightTheme ? '#FFEDB9' : '#ffb703'} opacity="0.95" />
              ))}
            </g>
          )}

          {/* Pavilion / Press Box */}
          <g>
            <rect
              x="318"
              y="14"
              width="164"
              height="44"
              rx="8"
              fill={isLightTheme ? '#FFEDB9' : '#1a121d'}
              stroke={isLightTheme ? '#FFA259' : '#fb8500'}
              strokeWidth="2"
            />
            <rect
              x="328"
              y="24"
              width="144"
              height="16"
              rx="3"
              fill={isLightTheme ? '#FFCB56' : '#3b2a3f'}
              stroke={isLightTheme ? '#FFA259' : '#ffb703'}
              strokeWidth="1"
            />
            <text
              x="400"
              y="35"
              textAnchor="middle"
              fontSize="8.5"
              fontWeight="900"
              fill={isLightTheme ? '#241610' : '#f8fafc'}
              letterSpacing="1.2"
            >
              GCETTS PAVILION
            </text>
            <rect x="358" y="44" width="84" height="10" rx="2" fill={isLightTheme ? '#FF7E7E' : '#fb8500'} />
            <text
              x="400"
              y="51.5"
              textAnchor="middle"
              fontSize="6.5"
              fontWeight="900"
              fill={isLightTheme ? '#241610' : '#1a121d'}
            >
              OFFICIAL PRESS BOX
            </text>
          </g>

          {/* Outfield Turf */}
          <ellipse
            cx="400"
            cy="232"
            rx="284"
            ry="152"
            fill={isLightTheme ? '#166534' : '#0f291e'}
            stroke={isLightTheme ? '#86efac' : '#523b57'}
            strokeWidth="2.5"
          />
          <ellipse
            cx="400"
            cy="232"
            rx="276"
            ry="147"
            fill="none"
            stroke={isSix ? '#ffb703' : '#fb8500'}
            strokeWidth="3.8"
            strokeDasharray="24 8"
          />

          <ellipse
            cx="400"
            cy="232"
            rx="264"
            ry="140"
            fill={isLightTheme ? 'url(#turfMorningGlow)' : 'url(#turfGlow)'}
          />

          <g clipPath="url(#groundClip)" opacity={isLightTheme ? '0.24' : '0.16'}>
            {Array.from({ length: 14 }).map((_, idx) => (
              <rect key={idx} x={120 + idx * 42} y="80" width="21" height="310" fill="#bbf7d0" />
            ))}
          </g>

          {/* Diagonal Morning Sunlight Shafts Falling Across the Ground in Light Mode */}
          {isLightTheme && (
            <g clipPath="url(#groundClip)" className="pointer-events-none">
              <polygon points="80,60 360,60 640,380 280,380" fill="url(#morningSunlightBeam)" />
              <polygon points="410,60 560,60 760,340 580,340" fill="url(#morningSunlightBeam)" opacity="0.7" />
            </g>
          )}

          {/* Boundary Rope & 30-Yard Circle */}
          <ellipse cx="400" cy="232" rx="252" ry="132" fill="none" stroke="#f8fafc" strokeWidth="2.8" />
          <path
            d="M 300 202 A 100 54 0 0 1 500 202 L 500 262 A 100 54 0 0 1 300 262 Z"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1.8"
            strokeDasharray="6 5"
            opacity="0.9"
          />

          {/* Sightscreens */}
          <rect x="378" y="88" width="44" height="8" rx="2" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
          <rect x="378" y="368" width="44" height="8" rx="2" fill="#f8fafc" stroke="#475569" strokeWidth="1" />

          {/* Pitch Strip & Crease Lines */}
          <rect x="372" y="182" width="12" height="100" rx="2" fill="#86efac" opacity="0.24" />
          <rect x="416" y="182" width="12" height="100" rx="2" fill="#86efac" opacity="0.24" />
          <rect x="387" y="182" width="26" height="100" rx="3" fill="url(#pitchClay)" stroke="#a16207" strokeWidth="1" />

          <line x1="383" y1="196" x2="417" y2="196" stroke="#ffffff" strokeWidth="1.5" />
          <line x1="383" y1="268" x2="417" y2="268" stroke="#ffffff" strokeWidth="1.5" />

          {/* Stumps & Flying Bails */}
          <g>
            <line x1="396" y1="186" x2="396" y2="195" stroke="#fef08a" strokeWidth="1.8" />
            <line x1="400" y1="186" x2="400" y2="195" stroke="#fef08a" strokeWidth="1.8" />
            <line x1="404" y1="186" x2="404" y2="195" stroke="#fef08a" strokeWidth="1.8" />
            <line
              x1="395"
              y1="186"
              x2="405"
              y2="186"
              stroke="#fb8500"
              strokeWidth="2"
              className={isWicket ? 'gcetts-bails-fly' : ''}
            />
          </g>

          <g>
            <line x1="396" y1="270" x2="396" y2="279" stroke="#fef08a" strokeWidth="1.8" />
            <line x1="400" y1="270" x2="400" y2="279" stroke="#fef08a" strokeWidth="1.8" />
            <line x1="404" y1="270" x2="404" y2="279" stroke="#fef08a" strokeWidth="1.8" />
          </g>

          {/* Fielders */}
          {fielders.map((f, idx) => (
            <g key={idx} transform={`translate(${f.x}, ${f.y})`}>
              <ellipse cx="0" cy="7" rx="5" ry="2.2" fill="#052e16" opacity="0.5" />
              <circle cx="0" cy="-4" r="3.2" fill="#fde68a" />
              <rect x="-3.5" y="-1" width="7" height="7" rx="2" fill={bowlingPlateColor} stroke="#ffffff" strokeWidth="0.6" />
            </g>
          ))}

          {/* Wicketkeeper & Umpire */}
          <g transform="translate(400, 171)">
            <ellipse cx="0" cy="8" rx="6" ry="2.5" fill="#052e16" opacity="0.5" />
            <circle cx="0" cy="-4" r="4" fill="#fde68a" stroke={bowlingPlateColor} strokeWidth="1.2" />
            <rect x="-4.5" y="0" width="9" height="8" rx="2.5" fill={bowlingPlateColor} stroke="#ffffff" strokeWidth="0.8" />
          </g>

          <g transform="translate(400, 294)">
            <ellipse cx="0" cy="9" rx="6" ry="2.5" fill="#052e16" opacity="0.5" />
            <circle cx="0" cy="-5" r="4" fill="#f8fafc" stroke="#1a121d" strokeWidth="1" />
            <rect x="-4.5" y="-1" width="9" height="9" rx="2" fill="#e2e8f0" stroke="#1a121d" strokeWidth="0.8" />
          </g>

          {/* Striker */}
          <g>
            <ellipse cx="400" cy="214" rx="8" ry="3" fill="#451a03" opacity="0.35" />
            <rect x="395" y="206" width="4" height="8" rx="1.5" fill="#f8fafc" />
            <rect x="401" y="206" width="4" height="8" rx="1.5" fill="#f8fafc" />
            <rect x="394" y="196" width="12" height="11" rx="3" fill={battingPlateColor} stroke="#ffffff" strokeWidth="1" />
            <circle cx="400" cy="191" r="4.8" fill={battingPlateColor} stroke="#ffffff" strokeWidth="1" />
            <rect x="397" y="190" width="6" height="2.4" rx="1" fill="#e2e8f0" />
            <g className={isFour || isSix ? 'gcetts-bat-swing' : ''}>
              <line x1="406" y1="201" x2="416" y2="213" stroke="#d97706" strokeWidth="3.2" strokeLinecap="round" />
              <line x1="405" y1="199" x2="408" y2="203" stroke="#1a121d" strokeWidth="1.8" />
            </g>
          </g>

          {/* Non-Striker */}
          <g transform="translate(382, 260)">
            <ellipse cx="0" cy="10" rx="7" ry="2.8" fill="#451a03" opacity="0.3" />
            <rect x="-4.5" y="2" width="3.8" height="7.5" rx="1.2" fill="#f8fafc" />
            <rect x="0.7" y="2" width="3.8" height="7.5" rx="1.2" fill="#f8fafc" />
            <rect x="-5.5" y="-7" width="11" height="10" rx="2.5" fill={battingPlateColor} stroke="#ffffff" strokeWidth="0.9" />
            <circle cx="0" cy="-12" r="4.3" fill={battingPlateColor} stroke="#ffffff" strokeWidth="0.9" />
            <line x1="5" y1="-2" x2="9" y2="9" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* Bowler */}
          <g>
            <ellipse cx="416" cy="272" rx="7.5" ry="2.8" fill="#451a03" opacity="0.3" />
            <rect x="411.5" y="264" width="3.8" height="8" rx="1.2" fill="#f8fafc" />
            <rect x="416.7" y="264" width="3.8" height="8" rx="1.2" fill="#f8fafc" />
            <rect x="410.5" y="254" width="11" height="10.5" rx="2.5" fill={bowlingPlateColor} stroke="#ffffff" strokeWidth="0.9" />
            <circle cx="416" cy="249" r="4.3" fill="#fde68a" stroke="#1a121d" strokeWidth="0.8" />
            <g className="gcetts-bowl-arm">
              <line x1="416" y1="256" x2="424" y2="245" stroke={bowlingPlateColor} strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="425" cy="244" r="2.2" fill="#fb8500" />
            </g>
          </g>

          {/* Ball Trajectory on 4 or 6 */}
          {(isFour || isSix) && (
            <g className={isSix ? 'gcetts-ball-six' : 'gcetts-ball-four'}>
              <circle cx="410" cy="208" r="4.8" fill="#ffb703" stroke="#ffffff" strokeWidth="1.2" />
            </g>
          )}

          {/* Floodlight Towers: Glowing in Dark Mode, Turned Off in Morning Light Mode */}
          {[
            { x: 64, y: 58 }, { x: 736, y: 58 }, { x: 64, y: 392 }, { x: 736, y: 392 }
          ].map((tower, idx) => (
            <g key={idx}>
              {!isLightTheme && <circle cx={tower.x} cy={tower.y} r="44" fill="url(#floodHalo)" />}
              <rect
                x={tower.x - 14}
                y={tower.y - 8}
                width="28"
                height="16"
                rx="4"
                fill={isLightTheme ? '#cbd5e1' : '#3b2a3f'}
                stroke={isLightTheme ? '#64748b' : '#ffb703'}
                strokeWidth="1.5"
              />
              {[-7, 0, 7].map((dx) =>
                [-2, 3.5].map((dy) => (
                  <circle
                    key={`${dx}-${dy}`}
                    cx={tower.x + dx}
                    cy={tower.y + dy}
                    r="2.3"
                    fill={isLightTheme ? '#64748b' : '#ffb703'}
                  />
                ))
              )}
            </g>
          ))}

          {/* Enlarged Readable On-Field Player Nameplates */}
          <g>
            {/* Striker Plate */}
            <rect
              x="432"
              y="168"
              width="218"
              height="36"
              rx="8"
              fill={isLightTheme ? '#FFEDB9' : '#1a121d'}
              fillOpacity="0.96"
              stroke={isLightTheme ? '#FFA259' : '#fb8500'}
              strokeWidth="1.8"
            />
            <text x="443" y="181" fontSize="8.2" fontWeight="900" fill={isLightTheme ? '#9a3412' : '#ffb703'}>
              STRIKER ★
            </text>
            <text
              x="443"
              y="196"
              fontSize={isFullScreen ? '13.5' : '11.5'}
              fontWeight="900"
              fill={isLightTheme ? '#241610' : '#ffffff'}
            >
              {(striker || 'Select Striker').slice(0, 22)}
            </text>

            {/* Non-Striker Plate */}
            <rect
              x="148"
              y="246"
              width="218"
              height="36"
              rx="8"
              fill={isLightTheme ? '#FFEDB9' : '#1a121d'}
              fillOpacity="0.96"
              stroke={isLightTheme ? '#FFCB56' : '#ffb703'}
              strokeWidth="1.6"
            />
            <text x="159" y="259" fontSize="8.2" fontWeight="900" fill={isLightTheme ? '#7c2d12' : '#ffb703'}>
              NON-STRIKER
            </text>
            <text
              x="159"
              y="274"
              fontSize={isFullScreen ? '13.5' : '11.5'}
              fontWeight="900"
              fill={isLightTheme ? '#241610' : '#f1f5f9'}
            >
              {(nonStriker || 'Select Non-Striker').slice(0, 22)}
            </text>

            {/* Bowler Plate */}
            <rect
              x="436"
              y="251"
              width="218"
              height="36"
              rx="8"
              fill={isLightTheme ? '#FFEDB9' : '#1a121d'}
              fillOpacity="0.96"
              stroke={isLightTheme ? '#FF7E7E' : '#ffb703'}
              strokeWidth="1.8"
            />
            <text x="447" y="264" fontSize="8.2" fontWeight="900" fill={isLightTheme ? '#9f1239' : '#fb8500'}>
              BOWLING
            </text>
            <text
              x="447"
              y="279"
              fontSize={isFullScreen ? '13.5' : '11.5'}
              fontWeight="900"
              fill={isLightTheme ? '#241610' : '#ffffff'}
            >
              {(bowler || 'Select Bowler').slice(0, 22)}
            </text>
          </g>
        </svg>

        {renderPopupOverlay()}
      </div>

      {/* FULL-SCREEN BOTTOM-RIGHT CORNER SCORE, WICKETS & BOWLERS BUG */}
      {isFullScreen && (
        <div
          style={{
            bottom: 'max(0.75rem, env(safe-area-inset-bottom, 0.75rem))',
            right: 'max(0.75rem, env(safe-area-inset-right, 0.75rem))'
          }}
          className={`fixed z-30 rounded-2xl border px-3.5 py-2.5 shadow-2xl backdrop-blur-md sm:px-4 sm:py-3 ${
            isLightTheme
              ? 'border-[#FFA259] bg-[#FFEDB9]/95 text-[#241610]'
              : 'border-[#fb8500]/45 bg-[#1a121d]/90 text-white'
          }`}
        >
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black tracking-tight sm:text-2xl">
              {scoreRuns}/{scoreWickets}
            </span>
            <span className={`text-xs font-extrabold ${isLightTheme ? 'text-[#9a3412]' : 'text-[#ffb703]'}`}>
              ({scoreOvers}/{oversLimit} ov)
            </span>
          </div>
          <div
            className={`mt-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isLightTheme ? 'text-[#7c2d12]' : 'text-slate-300'
            }`}
          >
            Bowlers Used: <span className={isLightTheme ? 'text-[#9f1239]' : 'text-[#fb8500]'}>{bowlersUsedCount}</span>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// CREX-INSPIRED ANIMATED PLAYER PROFILE MODAL (INCLUDES WICKETS & SUBTLE POP)
// ============================================================================
const PlayerProfileModal = ({
  playerName,
  team,
  jerseyNumber,
  stream,
  stats,
  officialAwards,
  isAdminUnlocked,
  onToggleOfficialAward,
  onClose,
  isLightTheme = false
}) => {
  const [animMode, setAnimMode] = useState('bat');
  const [swingBurst, setSwingBurst] = useState(false);
  const [statReaction, setStatReaction] = useState(null);
  const reactionTimerRef = useRef(null);

  const jerseyColor = team?.color || '#fb8500';

  const autoBadges = useMemo(() => {
    const badges = [];
    if (stats.runs >= 50) badges.push({ label: 'Half-Century Hero', icon: '🔥' });
    else if (stats.runs >= 30) badges.push({ label: '30+ Impact Knock', icon: '⚡' });
    if (stats.sixes >= 3) badges.push({ label: 'Six Machine', icon: '💥' });
    if (stats.fours >= 3) badges.push({ label: 'Boundary Master', icon: '🏏' });
    if (stats.wickets >= 3) badges.push({ label: '3-Wicket Wrecker', icon: '🎯' });
    else if (stats.wickets >= 1) badges.push({ label: 'Wicket Taker', icon: '⭐' });
    return badges;
  }, [stats]);

  const triggerStatReaction = (mode) => {
    if (reactionTimerRef.current) {
      clearTimeout(reactionTimerRef.current);
    }
    if (mode === 'bat') {
      setStatReaction({
        id: Date.now(),
        key: 'bat',
        label: `🏏 ${stats.runs} Runs`,
        sub: `${stats.fours}×4s • ${stats.sixes}×6s`
      });
    } else if (mode === 'bowl' && stats.wickets > 0) {
      setStatReaction({
        id: Date.now(),
        key: 'bowl',
        label: `🎯 ${stats.wickets} Wkt${stats.wickets > 1 ? 's' : ''}`,
        sub: `Best ${stats.bestBowling}`
      });
    } else {
      setStatReaction(null);
      return;
    }

    reactionTimerRef.current = setTimeout(() => {
      setStatReaction(null);
    }, 1900);
  };

  useEffect(() => {
    return () => {
      if (reactionTimerRef.current) clearTimeout(reactionTimerRef.current);
    };
  }, []);

  const handleSelectMode = (mode) => {
    setAnimMode(mode);
    setSwingBurst(true);
    setTimeout(() => setSwingBurst(false), 550);
    triggerStatReaction(mode);
  };

  const triggerInteractiveAction = () => {
    setSwingBurst(true);
    setTimeout(() => setSwingBurst(false), 550);
    triggerStatReaction(animMode);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 pb-16 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className={`max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-3xl border shadow-2xl ${
          isLightTheme ? 'border-[#FFA259] bg-[#FFEDB9] text-[#241610]' : 'border-[#fb8500]/40 bg-[#1a121d] text-slate-100'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`relative overflow-hidden border-b p-4 sm:p-5 ${
            isLightTheme ? 'border-[#FFA259]' : 'border-[#fb8500]/25'
          }`}
          style={{
            background: isLightTheme
              ? 'linear-gradient(135deg, #FFEDB9 0%, #FFCB56 55%, #FFA259 100%)'
              : 'radial-gradient(circle at 20% 20%, rgba(251,133,0,0.22), #1a121d 68%)'
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className={`absolute right-3 top-3 rounded-xl border p-2 transition ${
              isLightTheme
                ? 'border-[#FFA259] bg-[#FFEDB9] text-[#241610] hover:bg-[#FF7E7E]'
                : 'border-[#fb8500]/30 bg-[#241928] text-slate-300 hover:bg-[#3b2a3f] hover:text-white'
            }`}
            aria-label="Close Player Profile"
          >
            <XIcon className="h-4 w-4" />
          </button>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:gap-5">
            {/* Animated Character Frame */}
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={triggerInteractiveAction}
                title="Tap character to animate"
                className={`relative flex h-40 w-40 items-center justify-center overflow-hidden rounded-2xl border shadow-inner sm:h-44 sm:w-44 ${
                  isLightTheme ? 'border-[#FFA259] bg-[#FFEDB9]/90' : 'border-[#fb8500]/35 bg-[#241928]'
                }`}
              >
                {/* Subtle Non-Obstructive Floating Pill in Top-Right Corner (Away from Face) */}
                {statReaction && (
                  <div
                    key={statReaction.id}
                    className={`crex-subtle-pop pointer-events-none absolute right-2 top-2 z-10 rounded-xl border px-2 py-1 text-right shadow-md backdrop-blur-md ${
                      isLightTheme
                        ? 'border-[#FF7E7E] bg-[#FFEDB9]/95 text-[#241610]'
                        : 'border-[#ffb703]/50 bg-[#1a121d]/95 text-[#ffb703]'
                    }`}
                  >
                    <div className="text-[11px] font-black leading-tight">{statReaction.label}</div>
                    <div className={`text-[9px] font-bold ${isLightTheme ? 'text-[#7c2d12]' : 'text-slate-300'}`}>
                      {statReaction.sub}
                    </div>
                  </div>
                )}

                <svg viewBox="0 0 200 200" className="h-36 w-36 sm:h-40 sm:w-40">
                  <circle cx="100" cy="105" r="72" fill={isLightTheme ? '#FFA259' : jerseyColor} opacity="0.2" />
                  <ellipse cx="100" cy="176" rx="44" ry="9" fill="#020617" opacity="0.3" />
                  <g className={animMode === 'celebrate' || swingBurst ? 'crex-celebrate-anim' : 'crex-float'}>
                    <rect x="81" y="136" width="14" height="36" rx="5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                    <rect x="105" y="136" width="14" height="36" rx="5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                    <rect x="78" y="166" width="18" height="8" rx="4" fill={isLightTheme ? '#FF7E7E' : jerseyColor} />
                    <rect x="104" y="166" width="18" height="8" rx="4" fill={isLightTheme ? '#FF7E7E' : jerseyColor} />
                    <path
                      d="M74 88 Q100 80 126 88 L122 140 L78 140 Z"
                      fill={isLightTheme ? '#FFA259' : jerseyColor}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text x="100" y="121" textAnchor="middle" fontSize="22" fontWeight="900" fill={isLightTheme ? '#241610' : '#ffffff'}>
                      {jerseyNumber || '7'}
                    </text>
                    <line
                      x1="78"
                      y1="96"
                      x2={animMode === 'celebrate' ? '52' : '64'}
                      y2={animMode === 'celebrate' ? '64' : '122'}
                      stroke={isLightTheme ? '#FFA259' : jerseyColor}
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    <circle cx="100" cy="64" r="18" fill="#fde68a" stroke="#0f172a" strokeWidth="1.5" />
                    <path
                      d="M82 61 A18 18 0 0 1 118 61 Z"
                      fill={isLightTheme ? '#FF7E7E' : jerseyColor}
                      stroke="#ffffff"
                      strokeWidth="1.5"
                    />
                    <rect x="88" y="61" width="24" height="5" rx="2.5" fill="#1e293b" />
                    <circle cx="94" cy="69" r="1.8" fill="#0f172a" />
                    <circle cx="106" cy="69" r="1.8" fill="#0f172a" />
                    <path d="M95 75 Q100 79 105 75" fill="none" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />

                    {animMode === 'bat' && (
                      <g className="crex-bat-anim">
                        <line
                          x1="120"
                          y1="98"
                          x2="136"
                          y2="118"
                          stroke={isLightTheme ? '#FFA259' : jerseyColor}
                          strokeWidth="10"
                          strokeLinecap="round"
                        />
                        <line x1="134" y1="114" x2="152" y2="158" stroke="#d97706" strokeWidth="11" strokeLinecap="round" />
                        <line x1="130" y1="106" x2="137" y2="120" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                      </g>
                    )}

                    {animMode === 'bowl' && (
                      <g className="crex-bowl-anim">
                        <line
                          x1="118"
                          y1="100"
                          x2="146"
                          y2="70"
                          stroke={isLightTheme ? '#FFA259' : jerseyColor}
                          strokeWidth="10"
                          strokeLinecap="round"
                        />
                        <circle cx="151" cy="65" r="7" fill="#FF7E7E" stroke="#ffffff" strokeWidth="1.5" />
                      </g>
                    )}

                    {animMode === 'celebrate' && (
                      <g>
                        <line
                          x1="122"
                          y1="96"
                          x2="148"
                          y2="62"
                          stroke={isLightTheme ? '#FFA259' : jerseyColor}
                          strokeWidth="10"
                          strokeLinecap="round"
                        />
                        <text x="148" y="55" textAnchor="middle" fontSize="24">🏆</text>
                        <text x="50" y="52" textAnchor="middle" fontSize="18">✨</text>
                      </g>
                    )}
                  </g>
                </svg>
                <span
                  className={`absolute bottom-2 rounded-full px-2.5 py-0.5 text-[9px] font-black ${
                    isLightTheme ? 'bg-[#FFCB56] text-[#241610]' : 'bg-[#1a121d]/90 text-[#ffb703]'
                  }`}
                >
                  Tap to Animate
                </span>
              </button>

              <div className="mt-2.5 flex gap-1.5">
                {[
                  { id: 'bat', label: 'Bat' },
                  { id: 'bowl', label: 'Bowl' },
                  { id: 'celebrate', label: 'Award' }
                ].map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleSelectMode(mode.id)}
                    className={`rounded-lg px-3 py-1.5 text-[10px] font-black uppercase transition ${
                      animMode === mode.id
                        ? isLightTheme
                          ? 'bg-[#FF7E7E] text-[#241610] shadow'
                          : 'bg-[#fb8500] text-slate-950'
                        : isLightTheme
                        ? 'border border-[#FFA259] bg-[#FFEDB9] text-[#241610] hover:bg-[#FFCB56]'
                        : 'border border-[#fb8500]/30 bg-[#241928] text-slate-300 hover:text-white'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Player Summary Header + Career Stat Boxes (Includes Wickets Taken) */}
            <div className="flex flex-1 flex-col justify-between text-center sm:text-left">
              <div>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                      isLightTheme ? 'bg-[#FF7E7E] text-[#241610]' : 'bg-[#fb8500] text-slate-950'
                    }`}
                  >
                    {team?.name || 'GCETTS Squad'}
                  </span>
                  {stream && (
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${
                        isLightTheme
                          ? 'border-[#FFA259] bg-[#FFEDB9] text-[#241610]'
                          : 'border-[#fb8500]/35 bg-[#241928] text-slate-200'
                      }`}
                    >
                      {stream} Dept
                    </span>
                  )}
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                      isLightTheme
                        ? 'border-[#FFA259] bg-[#FFEDB9]/80 text-[#7c2d12]'
                        : 'border-[#fb8500]/25 bg-[#1a121d] text-slate-300'
                    }`}
                  >
                    Jersey #{jerseyNumber || '-'}
                  </span>
                </div>

                <h2 className="mt-2 text-xl font-black tracking-tight sm:text-2xl">{playerName}</h2>
                <p className={`mt-0.5 text-xs font-semibold ${isLightTheme ? 'text-[#7c2d12]' : 'text-slate-400'}`}>
                  GCETTS Cricket Tournament • {stats.matchBreakdown.length} Match{stats.matchBreakdown.length === 1 ? '' : 'es'} Played
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
                <div
                  className={`rounded-xl border p-2.5 text-center transition-transform duration-300 ${
                    statReaction?.key === 'bat' ? 'scale-105 ring-2 ring-[#FF7E7E]' : ''
                  } ${
                    isLightTheme ? 'border-[#FFA259] bg-[#FFEDB9]' : 'border-[#fb8500]/30 bg-[#241928]'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase opacity-75">Total Runs</div>
                  <div className={`mt-0.5 text-lg font-black ${isLightTheme ? 'text-[#9a3412]' : 'text-[#fb8500]'}`}>
                    {stats.runs}
                  </div>
                </div>
                <div
                  className={`rounded-xl border p-2.5 text-center ${
                    isLightTheme ? 'border-[#FFA259] bg-[#FFEDB9]' : 'border-[#fb8500]/30 bg-[#241928]'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase opacity-75">Fours (4s)</div>
                  <div className={`mt-0.5 text-lg font-black ${isLightTheme ? 'text-[#241610]' : 'text-[#ffb703]'}`}>
                    {stats.fours}
                  </div>
                </div>
                <div
                  className={`rounded-xl border p-2.5 text-center ${
                    isLightTheme ? 'border-[#FFA259] bg-[#FFEDB9]' : 'border-[#fb8500]/30 bg-[#241928]'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase opacity-75">Sixes (6s)</div>
                  <div className={`mt-0.5 text-lg font-black ${isLightTheme ? 'text-[#9f1239]' : 'text-[#fb8500]'}`}>
                    {stats.sixes}
                  </div>
                </div>
                <div
                  className={`rounded-xl border p-2.5 text-center transition-transform duration-300 ${
                    statReaction?.key === 'bowl' ? 'scale-105 ring-2 ring-[#FF7E7E]' : ''
                  } ${
                    isLightTheme ? 'border-[#FFA259] bg-[#FFEDB9]' : 'border-[#fb8500]/30 bg-[#241928]'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase opacity-75">Wickets</div>
                  <div className={`mt-0.5 text-lg font-black ${isLightTheme ? 'text-[#9f1239]' : 'text-[#ffb703]'}`}>
                    {stats.wickets}
                  </div>
                </div>
                <div
                  className={`col-span-2 rounded-xl border p-2.5 text-center sm:col-span-1 ${
                    isLightTheme ? 'border-[#FFA259] bg-[#FFEDB9]' : 'border-[#fb8500]/30 bg-[#241928]'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase opacity-75">Awards</div>
                  <div className="mt-0.5 text-lg font-black">
                    {officialAwards.length + autoBadges.length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Deduplicated Match-by-Match Breakdown */}
          <div
            className={`rounded-2xl border p-3.5 ${
              isLightTheme ? 'border-[#FFA259] bg-[#fff7dc]' : 'border-[#fb8500]/25 bg-[#241928]'
            }`}
          >
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className={`text-xs font-black uppercase tracking-wider ${isLightTheme ? 'text-[#9a3412]' : 'text-[#ffb703]'}`}>
                Match-by-Match Performance ({stats.matchBreakdown.length})
              </h3>
              <span className="text-[11px] font-bold opacity-75">SR {calcStrikeRate(stats.runs, stats.balls)}</span>
            </div>

            {stats.matchBreakdown.length === 0 ? (
              <p className="py-2 text-xs opacity-75">No match performances recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-current/15 text-[10px] uppercase opacity-75">
                    <tr>
                      <th className="pb-2 pr-2">Match</th>
                      <th className="px-2 pb-2 text-right">Runs</th>
                      <th className="px-2 pb-2 text-right">Balls</th>
                      <th className="px-2 pb-2 text-right">4s</th>
                      <th className="px-2 pb-2 text-right">6s</th>
                      <th className="pl-2 pb-2 text-right">Wkts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-current/10">
                    {stats.matchBreakdown.map((mb) => (
                      <tr key={mb.matchId}>
                        <td className="py-2 pr-2">
                          <div className="font-bold">{mb.matchTitle}</div>
                          <div className="text-[10px] opacity-75">
                            {mb.date} • {mb.dismissal}
                          </div>
                        </td>
                        <td className={`px-2 py-2 text-right font-mono font-black ${isLightTheme ? 'text-[#9a3412]' : 'text-[#fb8500]'}`}>
                          {mb.runs}
                        </td>
                        <td className="px-2 py-2 text-right font-mono">{mb.balls}</td>
                        <td className="px-2 py-2 text-right font-mono font-bold">{mb.fours}</td>
                        <td className="px-2 py-2 text-right font-mono font-bold">{mb.sixes}</td>
                        <td className={`pl-2 py-2 text-right font-mono font-black ${isLightTheme ? 'text-[#9f1239]' : 'text-[#ffb703]'}`}>
                          {mb.wickets}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Awards & Honours */}
          <div
            className={`rounded-2xl border p-3.5 ${
              isLightTheme ? 'border-[#FFA259] bg-[#FFCB56]/35' : 'border-[#ffb703]/30 bg-[#241928]'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className={`flex items-center gap-2 text-xs font-black uppercase tracking-wider ${isLightTheme ? 'text-[#9a3412]' : 'text-[#ffb703]'}`}>
                <AwardIcon className="h-4 w-4" />
                Awards & Honours
              </h3>
              <span className="text-[11px] font-bold opacity-80">
                {officialAwards.length} Official • {autoBadges.length} Milestones
              </span>
            </div>

            {officialAwards.length === 0 && autoBadges.length === 0 ? (
              <p className="mt-2.5 text-xs opacity-80">
                No tournament awards recorded yet. Score boundaries, take wickets, or assign official awards in Admin Mode.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {officialAwards.map((awardId) => {
                  const meta = OFFICIAL_AWARD_OPTIONS.find((a) => a.id === awardId);
                  if (!meta) return null;
                  return (
                    <span
                      key={awardId}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black ${
                        isLightTheme
                          ? 'border-[#FF7E7E] bg-[#FF7E7E]/30 text-[#241610]'
                          : 'border-[#ffb703]/50 bg-[#3b2a3f] text-[#ffb703]'
                      }`}
                    >
                      <span>{meta.icon}</span>
                      {meta.label}
                    </span>
                  );
                })}
                {autoBadges.map((b) => (
                  <span
                    key={b.label}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                      isLightTheme
                        ? 'border-[#FFA259] bg-[#FFEDB9] text-[#241610]'
                        : 'border-[#fb8500]/40 bg-[#3b2a3f]/80 text-[#fb8500]'
                    }`}
                  >
                    <span>{b.icon}</span>
                    {b.label}
                  </span>
                ))}
              </div>
            )}

            {isAdminUnlocked && (
              <div className="mt-4 border-t border-current/15 pt-3">
                <div className="mb-2 text-[10px] font-black uppercase tracking-wider opacity-75">
                  Admin Quick Grant / Revoke Awards
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {OFFICIAL_AWARD_OPTIONS.map((award) => {
                    const active = officialAwards.includes(award.id);
                    return (
                      <button
                        key={award.id}
                        type="button"
                        onClick={() => onToggleOfficialAward(playerName, award.id)}
                        className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-bold transition ${
                          active
                            ? isLightTheme
                              ? 'bg-[#FF7E7E] text-[#241610]'
                              : 'bg-[#ffb703] text-slate-950'
                            : isLightTheme
                            ? 'border border-[#FFA259] bg-[#FFEDB9] text-[#241610]'
                            : 'border border-[#fb8500]/30 bg-[#1a121d] text-slate-300'
                        }`}
                      >
                        <span>{award.icon}</span>
                        {award.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================
function GcettsTournamentApp() {
  const initialAccess = useMemo(() => parseUrlAccessMode(), []);

  // Theme State ('dark' | 'light')
  const [uiTheme, setUiTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {}
    return 'dark';
  });
  const isLightTheme = uiTheme === 'light';

  const toggleUiTheme = () => {
    setUiTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch (e) {}
      return next;
    });
  };

  // Navigation & Access State
  const [activePage, setActivePage] = useState(initialAccess.initialPage);
  const [isPublicViewOnly, setIsPublicViewOnly] = useState(initialAccess.isPublicLocked);
  const [previewingPublicFromAdmin, setPreviewingPublicFromAdmin] = useState(false);
  const [shareBaseUrl, setShareBaseUrl] = useState(getDefaultBaseUrl);
  const [copiedKey, setCopiedKey] = useState('');
  const [isStadiumFullScreen, setIsStadiumFullScreen] = useState(false);

  // Load saved tournament state synchronously on initial mount
  const savedState = useMemo(() => {
    try {
      const raw = localStorage.getItem(STATE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.teams) && parsed.match) {
          return parsed;
        }
      }
    } catch (err) {
      console.error('Tournament state load fallback:', err);
    }
    return null;
  }, []);

  const [adminPin, setAdminPin] = useState(() => readSavedAdminPin());
  const [teams, setTeams] = useState(() => savedState?.teams || cloneOfficialTeams());
  const [match, setMatch] = useState(() => {
    const loadedMatch = savedState?.match || createDec2CompletedMatch();
    return loadedMatch?.id === 'M-2026-12-02-AC'
      ? { ...loadedMatch, title: 'Match 1 • Team A vs Team C' }
      : loadedMatch;
  });
  const [history, setHistory] = useState(() => {
    const firstMatch = { ...createDec2CompletedMatch(), title: 'Match 1 • Team A vs Team C' };
    const savedHistory = Array.isArray(savedState?.history) ? savedState.history : [];
    // The preloaded Team A vs Team C scorecard is the tournament's Match 1.
    // Always retain it even when an older saved state has an empty history.
    const hasPreloadedFirstMatch = savedHistory.some((item) => item?.id === firstMatch.id);
    return hasPreloadedFirstMatch
      ? savedHistory.map((item) => item.id === firstMatch.id ? { ...item, title: 'Match 1 • Team A vs Team C' } : item)
      : [firstMatch, ...savedHistory];
  });
  const [selectedHistoryMatch, setSelectedHistoryMatch] = useState(null);
  const [editingHistoryMatchId, setEditingHistoryMatchId] = useState(null);
  const [matchBeforeHistoryEdit, setMatchBeforeHistoryEdit] = useState(null);
  const [playerAwards, setPlayerAwards] = useState(() => savedState?.playerAwards || {});
  const [customLogoUrl, setCustomLogoUrl] = useState(() => {
    try {
      return localStorage.getItem(LOGO_STORAGE_KEY) || savedState?.customLogoUrl || '';
    } catch (e) {
      return '';
    }
  });

  // PeerJS + BroadcastChannel Automatic Live Sync
  const [livePeerId, setLivePeerId] = useState(MASTER_LIVE_PEER_ID);
  const [peerStatus, setPeerStatus] = useState('offline');
  const [connectedViewersCount, setConnectedViewersCount] = useState(0);
  const peerInstanceRef = useRef(null);
  const hostConnRef = useRef(null);
  const viewerConnectionsRef = useRef([]);
  const latestPayloadRef = useRef(null);
  const lastSyncTimestampRef = useRef(savedState?.updatedAt || 0);
  const isApplyingRemoteRef = useRef(false);
  const broadcastChannelRef = useRef(null);

  // Admin Auth & Sub-Tab State
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [pinDigits, setPinDigits] = useState(['', '', '', '', '', '']);
  const [pinError, setPinError] = useState('');
  const [adminSubTab, setAdminSubTab] = useState('scorer');
  const pinRefs = useRef([]);

  // PIN Change Form State
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmNewPinInput, setConfirmNewPinInput] = useState('');
  const [pinUpdateBanner, setPinUpdateBanner] = useState('');
  const [pinUpdateError, setPinUpdateError] = useState('');

  // Scorecard & Player Modal State
  const [scorecardInningsIdx, setScorecardInningsIdx] = useState(1);
  const [selectedPlayerName, setSelectedPlayerName] = useState('');

  // Stadium Pop-up & Toast Notification State
  const [activePopup, setActivePopup] = useState(null);
  const [toast, setToast] = useState(null);

  // Match Setup Form State
  const [setupTeam1, setSetupTeam1] = useState('A');
  const [setupTeam2, setSetupTeam2] = useState('B');
  const [setupTossWinner, setSetupTossWinner] = useState('A');
  const [setupTossDecision, setSetupTossDecision] = useState('bat');
  const [setupOvers, setSetupOvers] = useState(8);

  // On-the-Fly Live Scorer Dropdowns & Wicket Modal
  const [strikerInput, setStrikerInput] = useState('');
  const [nonStrikerInput, setNonStrikerInput] = useState('');
  const [bowlerInput, setBowlerInput] = useState('');
  const [wicketModalOpen, setWicketModalOpen] = useState(false);
  const [wicketType, setWicketType] = useState('Caught');
  const [wicketFielder, setWicketFielder] = useState('');
  const [wicketOutPlayer, setWicketOutPlayer] = useState('striker');
  const [nextBatterInput, setNextBatterInput] = useState('');

  // Settings & Team Editor State
  const [logoUrlDraft, setLogoUrlDraft] = useState('');
  const [selectedEditTeamId, setSelectedEditTeamId] = useState('A');
  const [confirmResetModal, setConfirmResetModal] = useState(false);
  const [confirmMatchResetModal, setConfirmMatchResetModal] = useState(false);
  const [showStartMatchConfirmModal, setShowStartMatchConfirmModal] = useState(false);
  const [selectedMatchNumber, setSelectedMatchNumber] = useState('');
  const [squadSavedBanner, setSquadSavedBanner] = useState('');

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr && curr.msg === msg ? null : curr));
    }, 3200);
  };

  // Escape key exits full screen stadium
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isStadiumFullScreen) {
        setIsStadiumFullScreen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isStadiumFullScreen]);

  const applyIncomingSyncData = (data, updatedAt = Date.now()) => {
    if (!data || typeof data !== 'object') return;
    // PeerJS host messages are the live room's current state. Do not reject them
    // using a per-device wall-clock timestamp: a newly opened stale tab can have
    // a newer local timestamp than the actual live match and block valid updates.
    lastSyncTimestampRef.current = Math.max(lastSyncTimestampRef.current || 0, Number(updatedAt) || Date.now());
    isApplyingRemoteRef.current = true;
    if (Array.isArray(data.teams)) setTeams(data.teams);
    if (data.match) setMatch(data.match);
    if (Array.isArray(data.history)) setHistory(data.history);
    if (data.playerAwards) setPlayerAwards(data.playerAwards);
    if (typeof data.customLogoUrl === 'string') setCustomLogoUrl(data.customLogoUrl);
    setTimeout(() => {
      isApplyingRemoteRef.current = false;
    }, 50);
  };

  const broadcastStateEverywhere = (payloadData, ts) => {
    const packet = {
      type: 'GCETTS_STATE_SYNC',
      updatedAt: ts,
      data: payloadData
    };
    if (broadcastChannelRef.current) {
      try {
        broadcastChannelRef.current.postMessage(packet);
      } catch (e) {}
    }
    viewerConnectionsRef.current.forEach((conn) => {
      if (conn && conn.open) {
        try {
          conn.send(packet);
        } catch (e) {}
      }
    });
    if (hostConnRef.current && hostConnRef.current.open) {
      try {
        hostConnRef.current.send(packet);
      } catch (e) {}
    }
  };

  useEffect(() => {
    latestPayloadRef.current = { teams, match, history, playerAwards, customLogoUrl };
  }, [teams, match, history, playerAwards, customLogoUrl]);

  // Persist tournament state + PIN and broadcast automatically on any change
  useEffect(() => {
    if (isApplyingRemoteRef.current) return;
    const nowTs = Date.now();
    lastSyncTimestampRef.current = nowTs;
    const snapshotData = { teams, match, history, playerAwards, customLogoUrl };

    try {
      localStorage.setItem(PIN_STORAGE_KEY, adminPin);
      localStorage.setItem(LOGO_STORAGE_KEY, customLogoUrl || '');
      localStorage.setItem(
        STATE_STORAGE_KEY,
        JSON.stringify({
          ...snapshotData,
          adminPin,
          updatedAt: nowTs
        })
      );
    } catch (err) {
      console.error('Storage save warning:', err);
    }

    broadcastStateEverywhere(snapshotData, nowTs);
  }, [teams, match, history, playerAwards, adminPin, customLogoUrl]);

  // Cross-tab BroadcastChannel & storage listener
  useEffect(() => {
    if (typeof window.BroadcastChannel !== 'undefined') {
      try {
        const bc = new window.BroadcastChannel('gcetts_cricket_sync_channel');
        broadcastChannelRef.current = bc;
        bc.onmessage = (event) => {
          if (event?.data?.type === 'GCETTS_STATE_SYNC') {
            applyIncomingSyncData(event.data.data, event.data.updatedAt || Date.now());
          }
        };
      } catch (e) {}
    }

    const onStorage = (e) => {
      if (e.key === PIN_STORAGE_KEY && e.newValue && /^\d{6}$/.test(e.newValue)) {
        setAdminPin(e.newValue);
      }
      if (e.key === STATE_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          applyIncomingSyncData(parsed, parsed.updatedAt || Date.now());
          if (parsed.adminPin && /^\d{6}$/.test(parsed.adminPin)) setAdminPin(parsed.adminPin);
        } catch (err) {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      if (broadcastChannelRef.current) {
        try {
          broadcastChannelRef.current.close();
        } catch (e) {}
      }
    };
  }, []);

  // Load PeerJS dynamically & establish automatic two-way sync on deployed domains
  useEffect(() => {
    if (isSandboxedEnvironment()) {
      setPeerStatus('offline');
      return;
    }

    let cancelled = false;
    const targetRoomId = initialAccess.hostPeerId || MASTER_LIVE_PEER_ID;

    const cleanupPeer = () => {
      try {
        if (hostConnRef.current) hostConnRef.current.close();
      } catch (e) {}
      try {
        if (peerInstanceRef.current) peerInstanceRef.current.destroy();
      } catch (e) {}
      hostConnRef.current = null;
      peerInstanceRef.current = null;
      viewerConnectionsRef.current = [];
    };

    const connectAsViewer = () => {
      if (cancelled || typeof window.Peer === 'undefined') return;
      cleanupPeer();
      setPeerStatus('connecting');
      const clientPeer = new window.Peer();
      peerInstanceRef.current = clientPeer;

      clientPeer.on('open', () => {
        if (cancelled) return;
        const conn = clientPeer.connect(targetRoomId, { reliable: true });
        hostConnRef.current = conn;
        conn.on('open', () => {
          if (cancelled) return;
          setPeerStatus('connected');
          // Do not push this device's localStorage snapshot on connection.
          // It may be stale (for example, still showing Match 1) and overwrite
          // the live room. The room host sends its current snapshot to this viewer.
        });
        conn.on('data', (msg) => {
          if (msg?.type === 'GCETTS_STATE_SYNC' && msg.data) {
            applyIncomingSyncData(msg.data, msg.updatedAt || Date.now());
          }
        });
        conn.on('close', () => {
          if (!cancelled) setPeerStatus('offline');
        });
        conn.on('error', () => {
          if (!cancelled) setPeerStatus('offline');
        });
      });

      clientPeer.on('error', () => {
        if (!cancelled) setPeerStatus('offline');
      });
    };

    const initAutoSyncMesh = () => {
      if (cancelled || typeof window.Peer === 'undefined') return;
      cleanupPeer();
      setPeerStatus('connecting');

      const hostPeer = new window.Peer(targetRoomId);
      peerInstanceRef.current = hostPeer;

      hostPeer.on('open', (id) => {
        if (cancelled) return;
        setLivePeerId(id);
        setPeerStatus('broadcasting');
      });

      hostPeer.on('connection', (conn) => {
        viewerConnectionsRef.current.push(conn);
        const updateViewerCount = () => {
          setConnectedViewersCount(viewerConnectionsRef.current.filter((c) => c.open).length);
        };
        conn.on('open', () => {
          updateViewerCount();
          if (latestPayloadRef.current) {
            try {
              conn.send({
                type: 'GCETTS_STATE_SYNC',
                updatedAt: lastSyncTimestampRef.current || Date.now(),
                data: latestPayloadRef.current
              });
            } catch (e) {}
          }
        });
        conn.on('data', (msg) => {
          if (msg?.type === 'GCETTS_STATE_SYNC' && msg.data) {
            const incomingTs = msg.updatedAt || Date.now();
            applyIncomingSyncData(msg.data, incomingTs);
            viewerConnectionsRef.current.forEach((otherConn) => {
              if (otherConn !== conn && otherConn.open) {
                try {
                  otherConn.send({ type: 'GCETTS_STATE_SYNC', updatedAt: incomingTs, data: msg.data });
                } catch (e) {}
              }
            });
          }
        });
        conn.on('close', () => {
          viewerConnectionsRef.current = viewerConnectionsRef.current.filter((c) => c !== conn);
          updateViewerCount();
        });
      });

      hostPeer.on('error', (err) => {
        if (cancelled) return;
        if (err?.type === 'unavailable-id') {
          connectAsViewer();
        } else {
          setPeerStatus('offline');
        }
      });
    };

    if (typeof window.Peer !== 'undefined') {
      initAutoSyncMesh();
    } else {
      const existingScript = document.querySelector('script[data-peerjs-cdn="true"]');
      if (existingScript) {
        existingScript.addEventListener('load', initAutoSyncMesh);
      } else {
        const script = document.createElement('script');
        script.src = 'https://unpkg.com/peerjs@1.5.2/dist/peerjs.min.js';
        script.async = true;
        script.dataset.peerjsCdn = 'true';
        script.onload = initAutoSyncMesh;
        script.onerror = () => setPeerStatus('offline');
        document.head.appendChild(script);
      }
    }

    const handleVisibilityOrOnline = () => {
      if (document.visibilityState === 'visible') {
        const peerObj = peerInstanceRef.current;
        if (!peerObj || peerObj.destroyed || peerObj.disconnected) {
          initAutoSyncMesh();
        } else if (latestPayloadRef.current) {
          broadcastStateEverywhere(latestPayloadRef.current, lastSyncTimestampRef.current || Date.now());
        }
      }
    };

    window.addEventListener('online', handleVisibilityOrOnline);
    document.addEventListener('visibilitychange', handleVisibilityOrOnline);

    return () => {
      cancelled = true;
      window.removeEventListener('online', handleVisibilityOrOnline);
      document.removeEventListener('visibilitychange', handleVisibilityOrOnline);
      cleanupPeer();
    };
  }, [initialAccess.hostPeerId]);

  const startLiveBroadcast = () => {
    if (isSandboxedEnvironment()) {
      showToast('Local tab sync active (PeerJS WebSockets activate automatically once deployed to Vercel).', 'info');
      return;
    }
    if (typeof window.Peer === 'undefined') {
      showToast('Live sync library still loading. Please retry in a second.', 'error');
      return;
    }
    try {
      if (hostConnRef.current) hostConnRef.current.close();
      if (peerInstanceRef.current) peerInstanceRef.current.destroy();
    } catch (e) {}

    setPeerStatus('connecting');
    const hostPeer = new window.Peer(MASTER_LIVE_PEER_ID);
    peerInstanceRef.current = hostPeer;

    hostPeer.on('open', (id) => {
      setLivePeerId(id);
      setPeerStatus('broadcasting');
      if (latestPayloadRef.current) {
        broadcastStateEverywhere(latestPayloadRef.current, Date.now());
      }
      showToast('Live Host Room Claimed! All connected phones synced.', 'success');
    });

    hostPeer.on('connection', (conn) => {
      viewerConnectionsRef.current.push(conn);
      setConnectedViewersCount(viewerConnectionsRef.current.filter((c) => c.open).length);
      conn.on('open', () => {
        setConnectedViewersCount(viewerConnectionsRef.current.filter((c) => c.open).length);
        if (latestPayloadRef.current) {
          conn.send({
            type: 'GCETTS_STATE_SYNC',
            updatedAt: lastSyncTimestampRef.current || Date.now(),
            data: latestPayloadRef.current
          });
        }
      });
      conn.on('close', () => {
        viewerConnectionsRef.current = viewerConnectionsRef.current.filter((c) => c !== conn);
        setConnectedViewersCount(viewerConnectionsRef.current.filter((c) => c.open).length);
      });
    });

    hostPeer.on('error', (err) => {
      if (err?.type === 'unavailable-id') {
        showToast('Master room already active on another tab; auto-relaying your updates!', 'info');
      } else {
        setPeerStatus('offline');
        showToast('Could not claim live room. Check internet connection.', 'error');
      }
    });
  };

  const currentInnings = match.innings[match.currentInningsIndex] || match.innings[0];
  const battingTeam = teams.find((t) => t.id === currentInnings.battingTeamId) || teams[0];
  const bowlingTeam = teams.find((t) => t.id === currentInnings.bowlingTeamId) || teams[1];

  useEffect(() => {
    setStrikerInput(currentInnings.striker || '');
    setNonStrikerInput(currentInnings.nonStriker || '');
    setBowlerInput(currentInnings.bowler || '');
  }, [currentInnings.striker, currentInnings.nonStriker, currentInnings.bowler, match.currentInningsIndex]);

  useEffect(() => {
    if (!match.lastEvent?.id) return;
    setActivePopup(match.lastEvent);
    const timer = setTimeout(() => setActivePopup(null), 2200);
    return () => clearTimeout(timer);
  }, [match.lastEvent]);

  // Share URLs
  const cleanBaseUrl = useMemo(() => {
    const trimmed = (shareBaseUrl || '').trim().replace(/\/+$/, '');
    return trimmed || 'https://gcetts-cricket.vercel.app';
  }, [shareBaseUrl]);

  const publicScorecardLink = `${cleanBaseUrl}?mode=public&tab=scorecard#scorecard`;
  const publicLiveLink = `${cleanBaseUrl}?mode=public#public`;
  const adminPanelLink = `${cleanBaseUrl}?mode=admin#admin`;

  const handleCopyShareLink = (key, url, label) => {
    const copied = copyTextToClipboard(url);
    if (copied) {
      setCopiedKey(key);
      showToast(`${label} copied!`, 'success');
      setTimeout(() => setCopiedKey(''), 2200);
    } else {
      showToast('Select the link and copy manually.', 'info');
    }
  };

  const openPublicPreview = (targetTab = 'scorecard') => {
    setPreviewingPublicFromAdmin(true);
    setIsPublicViewOnly(true);
    setActivePage(targetTab);
    showToast('Previewing Public Spectator Mode (Admin tab hidden).', 'info');
  };

  const exitPublicPreview = () => {
    setPreviewingPublicFromAdmin(false);
    setIsPublicViewOnly(false);
    setActivePage('admin');
    setAdminSubTab('links');
    showToast('Returned to Admin Panel.', 'success');
  };

  // ============================================================================
  // PLAYER STATS AGGREGATOR (DEDUPLICATED BY MATCH ID + WICKETS & 4s/6s)
  // ============================================================================
  const findPlayerMetadata = (playerName) => {
    const target = normalizePlayerName(playerName);
    for (const t of teams) {
      const idx = t.players.findIndex((p) => normalizePlayerName(p.name) === target);
      if (idx !== -1) {
        return {
          team: t,
          jerseyNumber: idx + 1,
          stream: t.players[idx].stream || t.streamLabel
        };
      }
    }
    return { team: null, jerseyNumber: null, stream: '' };
  };

  const getAggregatedPlayerStats = (playerName) => {
    const target = normalizePlayerName(playerName);
    const agg = {
      runs: 0,
      balls: 0,
      fours: 0,
      sixes: 0,
      battingInnings: 0,
      notOuts: 0,
      highestScore: 0,
      ballsBowled: 0,
      runsConceded: 0,
      wickets: 0,
      dotsBowled: 0,
      bestWickets: -1,
      bestRuns: 9999,
      bestBowling: '-',
      matchBreakdown: []
    };

    const uniqueMatchesMap = new Map();
    [...history, match].forEach((m) => {
      if (m && m.id && !uniqueMatchesMap.has(m.id)) {
        uniqueMatchesMap.set(m.id, m);
      }
    });
    const allMatches = Array.from(uniqueMatchesMap.values());

    allMatches.forEach((m) => {
      let matchRuns = 0;
      let matchBalls = 0;
      let matchFours = 0;
      let matchSixes = 0;
      let matchWickets = 0;
      let playedInMatch = false;
      let dismissalText = 'DNB';

      (m.innings || []).forEach((inn) => {
        Object.entries(inn.batters || {}).forEach(([bName, bStats]) => {
          if (normalizePlayerName(bName) === target) {
            playedInMatch = true;
            const r = bStats.runs || 0;
            const b = bStats.balls || 0;
            const f4 = bStats.fours || 0;
            const s6 = bStats.sixes || 0;

            agg.runs += r;
            agg.balls += b;
            agg.fours += f4;
            agg.sixes += s6;
            agg.battingInnings += 1;
            if (!bStats.isOut) agg.notOuts += 1;
            if (r > agg.highestScore) agg.highestScore = r;

            matchRuns += r;
            matchBalls += b;
            matchFours += f4;
            matchSixes += s6;
            dismissalText = bStats.dismissal || (bStats.isOut ? 'out' : 'not out');
          }
        });
        Object.entries(inn.bowlers || {}).forEach(([bwName, bwStats]) => {
          if (normalizePlayerName(bwName) === target) {
            playedInMatch = true;
            const w = bwStats.wickets || 0;
            const r = bwStats.runs || 0;
            agg.ballsBowled += bwStats.balls || 0;
            agg.runsConceded += r;
            agg.wickets += w;
            agg.dotsBowled += bwStats.dots || 0;
            matchWickets += w;
            if (w > agg.bestWickets || (w === agg.bestWickets && r < agg.bestRuns)) {
              agg.bestWickets = w;
              agg.bestRuns = r;
              agg.bestBowling = `${w}/${r}`;
            }
          }
        });
      });

      if (playedInMatch) {
        agg.matchBreakdown.push({
          matchId: m.id,
          matchTitle: m.title || 'GCETTS Match',
          date: m.date || '',
          runs: matchRuns,
          balls: matchBalls,
          fours: matchFours,
          sixes: matchSixes,
          wickets: matchWickets,
          dismissal: dismissalText
        });
      }
    });

    return agg;
  };

  const handleToggleOfficialAward = (playerName, awardId) => {
    const key = normalizePlayerName(playerName);
    setPlayerAwards((prev) => {
      const existing = prev[key] || [];
      const updated = existing.includes(awardId)
        ? existing.filter((id) => id !== awardId)
        : [...existing, awardId];
      return { ...prev, [key]: updated };
    });
    showToast(`Updated award for ${playerName}`, 'success');
  };

  // ============================================================================
  // POINTS TABLE CALCULATION
  // ============================================================================
  const pointsTable = useMemo(() => {
    const map = {};
    teams.forEach((t) => {
      map[t.id] = {
        id: t.id,
        name: t.name,
        shortName: t.shortName,
        color: t.color,
        played: 0,
        won: 0,
        lost: 0,
        tied: 0,
        points: 0,
        runsFor: 0,
        oversFor: 0,
        runsAgainst: 0,
        oversAgainst: 0
      };
    });

    history.forEach((m) => {
      if (m.status !== 'completed' || !m.innings || m.innings.length < 2) return;
      const inn1 = m.innings[0];
      const inn2 = m.innings[1];
      const t1 = map[inn1.battingTeamId];
      const t2 = map[inn2.battingTeamId];
      if (!t1 || !t2) return;

      t1.played += 1;
      t2.played += 1;

      const maxOvers = m.oversLimit || 8;
      const t1Overs = inn1.wickets >= 10 ? maxOvers : Math.max(inn1.legalBalls / 6, 0.1667);
      const t2Overs = inn2.wickets >= 10 ? maxOvers : Math.max(inn2.legalBalls / 6, 0.1667);

      t1.runsFor += inn1.runs;
      t1.oversFor += t1Overs;
      t1.runsAgainst += inn2.runs;
      t1.oversAgainst += t2Overs;

      t2.runsFor += inn2.runs;
      t2.oversFor += t2Overs;
      t2.runsAgainst += inn1.runs;
      t2.oversAgainst += t1Overs;

      if (inn1.runs > inn2.runs) {
        t1.won += 1;
        t1.points += 2;
        t2.lost += 1;
      } else if (inn2.runs > inn1.runs) {
        t2.won += 1;
        t2.points += 2;
        t1.lost += 1;
      } else {
        t1.tied += 1;
        t2.tied += 1;
        t1.points += 1;
        t2.points += 1;
      }
    });

    return Object.values(map)
      .map((row) => {
        const forRate = row.oversFor > 0 ? row.runsFor / row.oversFor : 0;
        const againstRate = row.oversAgainst > 0 ? row.runsAgainst / row.oversAgainst : 0;
        const nrr = row.played > 0 ? forRate - againstRate : 0;
        return { ...row, nrr };
      })
      .sort((a, b) => b.points - a.points || b.nrr - a.nrr);
  }, [teams, history]);

  // ============================================================================
  // ADMIN 6-DIGIT PIN VERIFICATION & PERMANENT SAVE HANDLERS
  // ============================================================================
  const handlePinChange = (index, val) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const updated = [...pinDigits];
    updated[index] = clean;
    setPinDigits(updated);
    setPinError('');

    if (clean && index < 5) {
      pinRefs.current[index + 1]?.focus();
    }

    const joined = updated.join('');
    if (joined.length === 6) {
      const currentSavedPin = readSavedAdminPin();
      if (joined === currentSavedPin || joined === adminPin) {
        setIsAdminUnlocked(true);
        setPinDigits(['', '', '', '', '', '']);
        setPinError('');
        showToast('Admin Panel Unlocked!', 'success');
      } else {
        setPinError('Incorrect 6-digit Admin PIN. Please try again.');
      }
    }
  };

  const handlePinKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      pinRefs.current[index - 1]?.focus();
    }
  };

  const handleSaveNewAdminPin = (e) => {
    e?.preventDefault();
    setPinUpdateBanner('');
    setPinUpdateError('');

    const cleanNew = newPinInput.replace(/\D/g, '');
    const cleanConfirm = confirmNewPinInput.replace(/\D/g, '');

    if (cleanNew.length !== 6) {
      setPinUpdateError('New PIN must be exactly 6 numeric digits.');
      showToast('PIN must be exactly 6 digits.', 'error');
      return;
    }

    if (cleanNew !== cleanConfirm) {
      setPinUpdateError('The two 6-digit PIN entries do not match.');
      showToast('Confirmation PIN does not match.', 'error');
      return;
    }

    try {
      localStorage.setItem(PIN_STORAGE_KEY, cleanNew);
      const existingRaw = localStorage.getItem(STATE_STORAGE_KEY);
      const existingObj = existingRaw ? JSON.parse(existingRaw) : {};
      localStorage.setItem(
        STATE_STORAGE_KEY,
        JSON.stringify({
          ...existingObj,
          teams,
          match,
          history,
          playerAwards,
          customLogoUrl,
          adminPin: cleanNew
        })
      );
    } catch (err) {
      console.error('Failed writing PIN to localStorage:', err);
    }

    setAdminPin(cleanNew);
    setNewPinInput('');
    setConfirmNewPinInput('');
    setIsAdminUnlocked(true);
    const successMsg = `PIN updated to ${cleanNew} and saved permanently to this device!`;
    setPinUpdateBanner(successMsg);
    showToast(successMsg, 'success');
  };



  // ============================================================================
  // LIVE SCORING ENGINE
  // ============================================================================
  const ensureBatterRecord = (inn, name) => {
    if (!name) return;
    if (!inn.batters[name]) {
      inn.batters[name] = {
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        isOut: false,
        dismissal: 'not out'
      };
      if (!inn.battingOrder.includes(name)) {
        inn.battingOrder.push(name);
      }
    }
  };

  const ensureBowlerRecord = (inn, name) => {
    if (!name) return;
    if (!inn.bowlers[name]) {
      inn.bowlers[name] = {
        balls: 0,
        runs: 0,
        wickets: 0,
        dots: 0
      };
      if (!inn.bowlingOrder.includes(name)) {
        inn.bowlingOrder.push(name);
      }
    }
  };

  const handleApplyCreasePlayers = (e) => {
    e?.preventDefault();
    const s = strikerInput.trim();
    const ns = nonStrikerInput.trim();
    const bw = bowlerInput.trim();

    if (!s || !bw) {
      showToast('Select both Striker and Bowler from the dropdown first.', 'error');
      return;
    }

    if (ns && normalizePlayerName(s) === normalizePlayerName(ns)) {
      showToast('Striker and Non-Striker cannot be the same player!', 'error');
      return;
    }

    if (currentInnings.batters[s]?.isOut || (ns && currentInnings.batters[ns]?.isOut)) {
      showToast('An OUT batter cannot be placed back on the crease!', 'error');
      return;
    }

    setMatch((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const inn = next.innings[next.currentInningsIndex];
      inn.striker = s;
      inn.nonStriker = ns;
      inn.bowler = bw;
      ensureBatterRecord(inn, s);
      if (ns) ensureBatterRecord(inn, ns);
      ensureBowlerRecord(inn, bw);
      return next;
    });
    showToast('Active batters & bowler updated live on field!', 'success');
  };

  const handleSwapStrike = () => {
    setMatch((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const inn = next.innings[next.currentInningsIndex];
      const temp = inn.striker;
      inn.striker = inn.nonStriker;
      inn.nonStriker = temp;
      return next;
    });
    showToast('Strike rotated!', 'info');
  };

  const recordBall = ({
    runs = 0,
    extraType = null,
    isWicket = false,
    dismissalKind = 'Bowled',
    fielder = '',
    outSlot = 'striker',
    newBatter = ''
  }) => {
    if (match.status !== 'live') {
      showToast('Match is not currently live. Start 2nd innings or a new match.', 'error');
      return;
    }

    const sName = (currentInnings.striker || strikerInput).trim();
    const nsName = (currentInnings.nonStriker || nonStrikerInput).trim();
    const bwName = (currentInnings.bowler || bowlerInput).trim();

    if (!sName || !bwName) {
      showToast('Select Striker and Bowler from the dropdowns first!', 'error');
      return;
    }

    let overCompleted = false;

    setMatch((prev) => {
      const snapshot = JSON.parse(JSON.stringify(prev));
      const next = JSON.parse(JSON.stringify(prev));
      const inn = next.innings[next.currentInningsIndex];

      const prevSnapshots = inn.ballHistory || [];
      const cleanSnap = JSON.parse(JSON.stringify(snapshot));
      cleanSnap.innings[cleanSnap.currentInningsIndex].ballHistory = [];
      inn.ballHistory = [...prevSnapshots.slice(-24), cleanSnap];

      inn.striker = sName;
      inn.nonStriker = nsName;
      inn.bowler = bwName;
      ensureBatterRecord(inn, sName);
      if (nsName) ensureBatterRecord(inn, nsName);
      ensureBowlerRecord(inn, bwName);

      const batter = inn.batters[inn.striker];
      const bowlerObj = inn.bowlers[inn.bowler];

      const isWide = extraType === 'wd';
      const isNoBall = extraType === 'nb';
      const isBye = extraType === 'b';
      const isLegBye = extraType === 'lb';
      const isLegalDelivery = !isWide && !isNoBall;

      let totalRunsAdded = runs;
      if (isWide || isNoBall) {
        totalRunsAdded += 1;
        inn.extras[extraType] += 1 + (isWide ? runs : 0);
      } else if (isBye || isLegBye) {
        inn.extras[extraType] += runs;
      }

      inn.runs += totalRunsAdded;

      if (!isWide) batter.balls += 1;
      if (!isWide && !isBye && !isLegBye) {
        batter.runs += runs;
        if (runs === 4) batter.fours += 1;
        if (runs === 6) batter.sixes += 1;
      }

      if (isLegalDelivery) {
        inn.legalBalls += 1;
        bowlerObj.balls += 1;
      }
      if (!isBye && !isLegBye) {
        bowlerObj.runs += totalRunsAdded;
      }
      if (isLegalDelivery && totalRunsAdded === 0 && !isWicket) {
        bowlerObj.dots += 1;
      }

      let ballLabel = String(runs);
      if (isWicket) ballLabel = runs > 0 ? `${runs}+W` : 'W';
      else if (isWide) ballLabel = runs > 0 ? `${runs + 1}Wd` : 'Wd';
      else if (isNoBall) ballLabel = runs > 0 ? `${runs}Nb` : 'Nb';
      else if (isBye) ballLabel = `${runs}B`;
      else if (isLegBye) ballLabel = `${runs}Lb`;

      if (inn.legalBalls > 0 && isLegalDelivery && (inn.legalBalls - 1) % 6 === 0 && inn.currentOverBalls.length > 0) {
        inn.currentOverBalls = [];
      }
      inn.currentOverBalls.push(ballLabel);

      const overStr = formatOvers(inn.legalBalls);
      let commText = `${bwName} to ${sName}, ${
        isWide
          ? `WIDE (+${totalRunsAdded})`
          : isNoBall
          ? `NO BALL (+${totalRunsAdded})`
          : runs === 0
          ? 'no run, solid defense.'
          : runs === 4
          ? 'FOUR! Cracked through the outfield!'
          : runs === 6
          ? 'SIX! Launched straight into the GCETTS gallery!'
          : `${runs} run${runs > 1 ? 's' : ''}.`
      }`;

      if (isWicket) {
        inn.wickets += 1;
        const outName = outSlot === 'nonStriker' && inn.nonStriker ? inn.nonStriker : inn.striker;
        const outBatter = inn.batters[outName];
        if (outBatter) {
          outBatter.isOut = true;
          if (dismissalKind === 'Bowled') outBatter.dismissal = `b ${bwName}`;
          else if (dismissalKind === 'LBW') outBatter.dismissal = `lbw b ${bwName}`;
          else if (dismissalKind === 'Caught')
            outBatter.dismissal = fielder ? `c ${fielder} b ${bwName}` : `c & b ${bwName}`;
          else if (dismissalKind === 'Stumped')
            outBatter.dismissal = fielder ? `st ${fielder} b ${bwName}` : `st b ${bwName}`;
          else outBatter.dismissal = fielder ? `run out (${fielder})` : 'run out';
        }
        if (dismissalKind !== 'Run Out') {
          bowlerObj.wickets += 1;
        }
        inn.fow.push({
          wicketNum: inn.wickets,
          score: inn.runs,
          overs: overStr,
          player: outName
        });

        commText = `WICKET! ${outName} is OUT (${outBatter?.dismissal || dismissalKind})! ${inn.runs}/${inn.wickets}`;
        next.lastEvent = {
          id: Date.now(),
          type: 'WICKET',
          title: 'WICKET! OUT',
          subtitle: `${outName} • ${outBatter?.dismissal || dismissalKind}`
        };

        const cleanNext = newBatter.trim();
        if (outSlot === 'nonStriker') {
          inn.nonStriker = cleanNext;
        } else {
          inn.striker = cleanNext;
        }
        if (cleanNext) ensureBatterRecord(inn, cleanNext);
      } else if (isWide) {
        next.lastEvent = {
          id: Date.now(),
          type: 'WIDE',
          title: `WIDE (+${totalRunsAdded})`,
          subtitle: `${bwName} strays down the leg/off side`
        };
      } else if (isNoBall) {
        next.lastEvent = {
          id: Date.now(),
          type: 'NO BALL',
          title: `NO BALL (+${totalRunsAdded})`,
          subtitle: `Free hit delivery coming up!`
        };
      } else if (isBye || isLegBye) {
        next.lastEvent = {
          id: Date.now(),
          type: isBye ? 'BYE' : 'LEG BYE',
          title: `${isBye ? 'BYE' : 'LEG BYE'} (+${runs})`,
          subtitle: `Sneaked a quick extra run`
        };
      } else if (runs === 6) {
        next.lastEvent = {
          id: Date.now(),
          type: 'SIX',
          title: 'SIX! 6',
          subtitle: `${sName} smashes ${bwName} into the stands!`
        };
      } else if (runs === 4) {
        next.lastEvent = {
          id: Date.now(),
          type: 'FOUR',
          title: 'FOUR! 4',
          subtitle: `${sName} pierces the gap for FOUR!`
        };
      } else if (runs === 0) {
        next.lastEvent = {
          id: Date.now(),
          type: 'DOT',
          title: 'DOT BALL • 0',
          subtitle: `Tight delivery by ${bwName}`
        };
      } else {
        next.lastEvent = {
          id: Date.now(),
          type: String(runs),
          title: runs === 1 ? '1 RUN' : `${runs} RUNS`,
          subtitle: `${sName} rotates strike cleanly`
        };
      }

      inn.commentary = [
        { id: Date.now(), over: overStr, label: ballLabel, text: commText },
        ...(inn.commentary || []).slice(0, 40)
      ];

      if (!isWicket && runs % 2 === 1 && inn.nonStriker) {
        const tmp = inn.striker;
        inn.striker = inn.nonStriker;
        inn.nonStriker = tmp;
      }

      if (isLegalDelivery && inn.legalBalls > 0 && inn.legalBalls % 6 === 0) {
        if (inn.nonStriker) {
          const tmp = inn.striker;
          inn.striker = inn.nonStriker;
          inn.nonStriker = tmp;
        }
        inn.bowler = '';
        overCompleted = true;
      }

      const maxBalls = (next.oversLimit || 8) * 6;
      const inningsFinished = inn.wickets >= 10 || inn.legalBalls >= maxBalls;

      if (next.currentInningsIndex === 0 && inningsFinished) {
        next.status = 'innings_break';
        next.target = inn.runs + 1;
      } else if (next.currentInningsIndex === 1) {
        const targetScore = next.target || next.innings[0].runs + 1;
        if (inn.runs >= targetScore) {
          next.status = 'completed';
          const batTeamObj = teams.find((t) => t.id === inn.battingTeamId);
          next.resultText = `${batTeamObj?.name || 'Chasing Team'} won by ${10 - inn.wickets} wicket${
            10 - inn.wickets === 1 ? '' : 's'
          }`;
        } else if (inningsFinished) {
          next.status = 'completed';
          const firstTeamObj = teams.find((t) => t.id === next.innings[0].battingTeamId);
          if (inn.runs === targetScore - 1) {
            next.resultText = 'Match Tied!';
          } else {
            const margin = targetScore - 1 - inn.runs;
            next.resultText = `${firstTeamObj?.name || 'Defending Team'} won by ${margin} run${
              margin === 1 ? '' : 's'
            }`;
          }
        }
      }

      return next;
    });

    if (overCompleted) {
      setBowlerInput('');
      showToast('Over complete! Please choose the next bowler from the dropdown.', 'info');
    }
  };

  const handleUndoLastBall = () => {
    const snaps = currentInnings.ballHistory || [];
    if (snaps.length === 0) {
      showToast('No previous ball to undo.', 'info');
      return;
    }
    const previousState = snaps[snaps.length - 1];
    previousState.innings[previousState.currentInningsIndex].ballHistory = snaps.slice(0, -1);
    setMatch(previousState);
    showToast('Last ball undone!', 'info');
  };

  const handleStartSecondInnings = () => {
    setMatch((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      next.target = next.innings[0].runs + 1;
      next.currentInningsIndex = 1;
      next.status = 'live';
      next.lastEvent = null;
      return next;
    });
    setScorecardInningsIdx(1);
    showToast('2nd Innings is LIVE! Pick opening batters & bowler from dropdown.', 'success');
  };

  const updateArchivedScorecardField = (inningsIndex, section, playerName, field, value) => {
    if (!isAdminUnlocked || !editingHistoryMatchId) {
      showToast('Admin access is required to edit a saved scorecard.', 'error');
      return;
    }
    setMatch((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      const innings = next.innings?.[inningsIndex];
      if (!innings) return prev;
      if (section === 'summary') {
        const numeric = Number(value);
        innings[field] = Number.isFinite(numeric) ? Math.max(0, numeric) : 0;
      } else {
        const record = innings[section]?.[playerName];
        if (!record) return prev;
        if (field === 'isOut') {
          record.isOut = Boolean(value);
          if (!record.isOut) record.dismissal = 'not out';
        } else if (field === 'dismissal') {
          record.dismissal = String(value);
        } else {
          const numeric = Number(value);
          record[field] = Number.isFinite(numeric) ? Math.max(0, numeric) : 0;
        }
      }
      return next;
    });
  };

  const updateArchivedExtra = (inningsIndex, extraKey, value) => {
    if (!isAdminUnlocked || !editingHistoryMatchId) return;
    setMatch((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      next.innings[inningsIndex].extras[extraKey] = Math.max(0, Number(value) || 0);
      return next;
    });
  };

  const handleFinishAndArchiveMatch = () => {
    const inn1 = match.innings[0];
    const inn2 = match.innings[1];
    const t1 = teams.find((t) => t.id === inn1.battingTeamId);
    const t2 = teams.find((t) => t.id === inn2.battingTeamId);
    let finalResult = editingHistoryMatchId ? '' : match.resultText;
    if (!finalResult) {
      if (inn1.runs > inn2.runs) finalResult = `${t1?.name || 'Team 1'} won by ${inn1.runs - inn2.runs} runs`;
      else if (inn2.runs > inn1.runs) finalResult = `${t2?.name || 'Team 2'} won by ${10 - inn2.wickets} wickets`;
      else finalResult = 'Match Tied!';
    }
    const archived = { ...match, status: 'completed', resultText: finalResult };
    setMatch(archived);
    setHistory((prev) => {
      const exists = prev.some((m) => m.id === archived.id);
      return exists ? prev.map((m) => (m.id === archived.id ? archived : m)) : [archived, ...prev];
    });
    if (editingHistoryMatchId && matchBeforeHistoryEdit) {
      setMatch(matchBeforeHistoryEdit);
      setMatchBeforeHistoryEdit(null);
      setEditingHistoryMatchId(null);
      setActivePage('history');
      showToast('Edited scorecard saved to Match History.', 'success');
      return;
    }
    showToast('Match completed & Points Table updated!', 'success');
  };

  const handleResetCurrentMatchOnly = () => {
    // Resetting a newly started match means CANCEL that match and return to
    // the most recently completed match. Prefer the exact rollback snapshot;
    // fall back to Match History for older saved states where rollbackSnapshot
    // may be missing (for example, after an older app version was deployed).
    const rollbackSnapshot = match?.rollbackSnapshot;
    const fallbackPrevious = history.find((item) =>
      item?.id !== match?.id && item?.status === 'completed'
    ) || history.find((item) => item?.id !== match?.id && item?.status === 'archived');
    const previousToRestore = rollbackSnapshot?.previousMatch || fallbackPrevious;

    if (previousToRestore) {
      const restoredMatch = { ...previousToRestore };
      delete restoredMatch.rollbackSnapshot;

      // Restore the history snapshot, but always ensure the previous match is
      // present. This protects against a race where match completion and
      // starting the next match happen before React commits the history state.
      let restoredHistory = Array.isArray(rollbackSnapshot?.history)
        ? [...rollbackSnapshot.history]
        : history.filter((item) => item?.id !== match?.id);
      const restoredEntry = {
        ...restoredMatch,
        status: restoredMatch.status === 'completed' ? 'completed' : 'archived'
      };
      const restoredEntryExists = restoredHistory.some((item) => item?.id === restoredEntry.id);
      restoredHistory = restoredEntryExists
        ? restoredHistory.map((item) => item?.id === restoredEntry.id ? restoredEntry : item)
        : [restoredEntry, ...restoredHistory];

      const restoredAwards = rollbackSnapshot?.playerAwards || {};
      const nowTs = Date.now();
      const snapshotData = {
        teams,
        match: restoredMatch,
        history: restoredHistory,
        playerAwards: restoredAwards,
        customLogoUrl
      };

      lastSyncTimestampRef.current = nowTs;
      latestPayloadRef.current = snapshotData;
      setMatch(restoredMatch);
      setHistory(restoredHistory);
      setPlayerAwards(restoredAwards);
      setSelectedHistoryMatch(null);
      setScorecardInningsIdx(0);
      setStrikerInput('');
      setNonStrikerInput('');
      setBowlerInput('');
      setActivePopup(null);
      setConfirmMatchResetModal(false);

      try {
        localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify({
          ...snapshotData,
          adminPin,
          updatedAt: nowTs
        }));
      } catch (err) {
        console.error('Could not persist cancelled-match rollback:', err);
      }
      broadcastStateEverywhere(snapshotData, nowTs);
      showToast('New match cancelled. Previous completed match and scorecard restored.', 'success');
      return;
    }

    const t1Id = match.team1Id || currentInnings.battingTeamId || 'A';
    const t2Id = match.team2Id || currentInnings.bowlingTeamId || 'B';
    const tossWin = match.tossWinnerId || t1Id;
    const tossDec = match.tossDecision || 'bat';
    const firstBat = tossDec === 'bat' ? tossWin : tossWin === t1Id ? t2Id : t1Id;
    const firstBowl = firstBat === t1Id ? t2Id : t1Id;

    const fresh = createInitialMatch(firstBat, firstBowl, match.oversLimit || 8);
    fresh.title = match.title || 'Match 1 • GCETTS 8-Over League';
    fresh.team1Id = t1Id;
    fresh.team2Id = t2Id;
    fresh.tossWinnerId = tossWin;
    fresh.tossDecision = tossDec;

    setMatch(fresh);
    setPlayerAwards({});
    setScorecardInningsIdx(0);
    setStrikerInput('');
    setNonStrikerInput('');
    setBowlerInput('');
    setActivePopup(null);
    setConfirmMatchResetModal(false);
    showToast('Current match reset to 0/0. Saved match history is preserved.', 'success');
  };

  const nextMatchNumber = (() => {
    const knownMatches = [...history];
    if (match?.id && !knownMatches.some((item) => item.id === match.id)) knownMatches.push(match);
    const usedNumbers = knownMatches
      .map((item) => String(item?.title || '').match(/^Match\s+(\d+)/i))
      .filter(Boolean)
      .map((found) => Number(found[1]));
    return Math.max(1, ...usedNumbers) + 1;
  })();

  const handleStartNewMatch = (e) => {
    e.preventDefault();
    if (setupTeam1 === setupTeam2) {
      showToast('Please select two different teams!', 'error');
      return;
    }
    setSelectedMatchNumber(String(nextMatchNumber));
    setShowStartMatchConfirmModal(true);
  };

  const handleConfirmStartNewMatch = () => {
    const firstBat =
      setupTossDecision === 'bat'
        ? setupTossWinner
        : setupTossWinner === setupTeam1
        ? setupTeam2
        : setupTeam1;
    const firstBowl = firstBat === setupTeam1 ? setupTeam2 : setupTeam1;

    const chosenMatchNumber = Number(selectedMatchNumber || nextMatchNumber);
    // Match numbers are labels chosen by the admin, not unique record IDs.
    // Reusing a number is allowed; each match remains a separate history entry.
    if (!Number.isInteger(chosenMatchNumber) || chosenMatchNumber < 1) {
      showToast('Please select a valid match number.', 'error');
      return;
    }
    const fresh = createInitialMatch(firstBat, firstBowl, Number(setupOvers) || 8);
    fresh.title = `Match ${chosenMatchNumber} • ${Number(setupOvers) || 8}-Over League`;
    fresh.team1Id = setupTeam1;
    fresh.team2Id = setupTeam2;
    fresh.tossWinnerId = setupTossWinner;
    fresh.tossDecision = setupTossDecision;

    const previousMatch = match;
    let nextHistory = [...history];
    let previousMatchForRollback = null;

    if (previousMatch?.id && Array.isArray(previousMatch.innings) && previousMatch.innings.length) {
      const hasAnyScore = previousMatch.innings.some((inn) =>
        Number(inn?.runs || 0) > 0 || Number(inn?.legalBalls || 0) > 0 || Number(inn?.wickets || 0) > 0
      );
      const archivedPrevious = {
        ...previousMatch,
        status: previousMatch.status === 'completed' ? 'completed' : 'archived',
        resultText: previousMatch.resultText || (hasAnyScore ? 'Saved before starting a new match' : 'Unplayed match saved')
      };
      const exists = nextHistory.some((item) => item.id === archivedPrevious.id);
      nextHistory = exists
        ? nextHistory.map((item) => (item.id === archivedPrevious.id ? archivedPrevious : item))
        : [archivedPrevious, ...nextHistory];

      // Store the exact previous match and the fully updated history together.
      // The old code captured history BEFORE archiving this match, which could
      // lose the completed match during a fast reset or stale state update.
      previousMatchForRollback = { ...previousMatch };
      delete previousMatchForRollback.rollbackSnapshot;
    }

    fresh.rollbackSnapshot = previousMatchForRollback ? {
      previousMatch: previousMatchForRollback,
      history: [...nextHistory],
      playerAwards: { ...playerAwards }
    } : null;

    // Commit the archive + new active match as ONE complete sync snapshot.
    // This avoids broadcasting a new match without its updated history (or vice versa).
    const nowTs = Date.now();
    const nextAwards = {};
    const snapshotData = { teams, match: fresh, history: nextHistory, playerAwards: nextAwards, customLogoUrl };
    lastSyncTimestampRef.current = nowTs;
    latestPayloadRef.current = snapshotData;
    setHistory(nextHistory);
    setMatch(fresh);
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify({ ...snapshotData, adminPin, updatedAt: nowTs }));
    } catch (err) {
      console.error('Could not persist new match snapshot:', err);
    }
    broadcastStateEverywhere(snapshotData, nowTs);
    setPlayerAwards({});
    setScorecardInningsIdx(0);
    setAdminSubTab('scorer');
    setShowStartMatchConfirmModal(false);
    showToast(`Previous match saved. Match ${chosenMatchNumber} started!`, 'success');
  };

  const handleUpdateTeamName = (teamId, newName) => {
    setTeams((prev) => prev.map((t) => (t.id === teamId ? { ...t, name: newName } : t)));
    setSquadSavedBanner('');
  };

  const handleUpdatePlayerSlot = (teamId, idx, field, value) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const nextPlayers = t.players.map((p, i) => (i === idx ? { ...p, [field]: value } : p));
        return { ...t, players: nextPlayers };
      })
    );
    setSquadSavedBanner('');
  };

  const handleMovePlayerSlot = (teamId, idx, direction) => {
    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const targetIdx = idx + direction;
        if (targetIdx < 0 || targetIdx >= t.players.length) return t;
        const updated = [...t.players];
        const [moved] = updated.splice(idx, 1);
        updated.splice(targetIdx, 0, moved);
        return { ...t, players: updated };
      })
    );
    setSquadSavedBanner('');
  };

  const handleAddPlayerSlot = (teamId) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId ? { ...t, players: [...t.players, { name: `PLAYER ${t.players.length + 1}`, stream: 'CSE' }] } : t
      )
    );
    setSquadSavedBanner('');
  };

  const handleRemovePlayerSlot = (teamId, idx) => {
    setTeams((prev) =>
      prev.map((t) =>
        t.id === teamId && t.players.length > 1
          ? { ...t, players: t.players.filter((_, i) => i !== idx) }
          : t
      )
    );
    setSquadSavedBanner('');
  };

  const handleSaveSquadChangesLive = () => {
    const nowTs = Date.now();
    lastSyncTimestampRef.current = nowTs;
    const cleanedTeams = teams.map((t) => ({
      ...t,
      name: t.name.trim() || `Team ${t.id}`,
      players: t.players
        .map((p, idx) => ({
          ...p,
          name: (p.name || '').trim() || `PLAYER ${idx + 1}`
        }))
        .filter((p) => p.name.length > 0)
    }));

    // Keep the live stadium selections and player scorecard keys aligned with
    // renamed/reordered squad slots. Existing runs and bowling figures are retained.
    const renameMaps = new Map();
    teams.forEach((oldTeam) => {
      const nextTeam = cleanedTeams.find((team) => team.id === oldTeam.id);
      if (!nextTeam) return;
      const mapping = new Map();
      oldTeam.players.forEach((oldPlayer, index) => {
        const nextPlayer = nextTeam.players[index];
        if (nextPlayer && normalizePlayerName(oldPlayer.name) !== normalizePlayerName(nextPlayer.name)) {
          mapping.set(oldPlayer.name, nextPlayer.name);
        }
      });
      renameMaps.set(oldTeam.id, mapping);
    });
    const reconciledMatch = {
      ...match,
      innings: (match.innings || []).map((inn) => {
        const battingNames = renameMaps.get(inn.battingTeamId) || new Map();
        const bowlingNames = renameMaps.get(inn.bowlingTeamId) || new Map();
        const renameRecordKeys = (record, mapping) => Object.fromEntries(
          Object.entries(record || {}).map(([name, stats]) => [mapping.get(name) || name, stats])
        );
        return {
          ...inn,
          striker: battingNames.get(inn.striker) || inn.striker,
          nonStriker: battingNames.get(inn.nonStriker) || inn.nonStriker,
          bowler: bowlingNames.get(inn.bowler) || inn.bowler,
          batters: renameRecordKeys(inn.batters, battingNames),
          bowlers: renameRecordKeys(inn.bowlers, bowlingNames)
        };
      })
    };
    setTeams(cleanedTeams);
    setMatch(reconciledMatch);
    const snapshotData = { teams: cleanedTeams, match: reconciledMatch, history, playerAwards, customLogoUrl };

    try {
      localStorage.setItem(
        STATE_STORAGE_KEY,
        JSON.stringify({
          ...snapshotData,
          adminPin,
          updatedAt: nowTs
        })
      );
    } catch (e) {}

    broadcastStateEverywhere(snapshotData, nowTs);
    setSquadSavedBanner('All squad & naming sequence changes saved and reflected live across the website!');
    showToast('Squad changes saved & synced live!', 'success');
  };

  // ============================================================================
  // OFFICIAL PDF SCORE SHEET & MATCH RESULT GENERATOR
  // ============================================================================
  const handleDownloadScorecardPdf = (matchToExport = match) => {
    const escapeHtml = (str) =>
      String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const renderInningsHtml = (inn, idx) => {
      const batTeam = teams.find((t) => t.id === inn.battingTeamId) || teams[0];
      const bowlTeam = teams.find((t) => t.id === inn.bowlingTeamId) || teams[1];
      const totalExtras = inn.extras.wd + inn.extras.nb + inn.extras.b + inn.extras.lb;
      const battedNames = new Set((inn.battingOrder || []).map(normalizePlayerName));
      const yetToBat = batTeam.players
        .filter((p) => !battedNames.has(normalizePlayerName(p.name)))
        .map((p) => p.name);

      const batterRows =
        (inn.battingOrder || []).length === 0
          ? `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:10px;">No batting records</td></tr>`
          : inn.battingOrder
              .map((bName) => {
                const st = inn.batters[bName] || {};
                const isNotOut = !st.isOut;
                return `
                  <tr>
                    <td><strong>${escapeHtml(bName)}${isNotOut ? ' *' : ''}</strong><br/><span style="font-size:10px;color:#475569;">${escapeHtml(st.dismissal || 'not out')}</span></td>
                    <td style="text-align:right;font-weight:700;">${st.runs ?? 0}</td>
                    <td style="text-align:right;">${st.balls ?? 0}</td>
                    <td style="text-align:right;">${st.fours ?? 0}</td>
                    <td style="text-align:right;">${st.sixes ?? 0}</td>
                    <td style="text-align:right;">${calcStrikeRate(st.runs, st.balls)}</td>
                  </tr>
                `;
              })
              .join('');

      const fowRows =
        (inn.fow || []).length === 0
          ? `<div style="font-size:11px;color:#64748b;">No wickets fell in this innings.</div>`
          : `
            <table style="width:100%;border-collapse:collapse;margin-top:6px;font-size:11px;">
              <thead>
                <tr style="background:#f1f5f9;">
                  <th style="text-align:left;padding:5px 8px;border:1px solid #cbd5e1;">Wkt</th>
                  <th style="text-align:left;padding:5px 8px;border:1px solid #cbd5e1;">Batter Out</th>
                  <th style="text-align:right;padding:5px 8px;border:1px solid #cbd5e1;">Score</th>
                  <th style="text-align:right;padding:5px 8px;border:1px solid #cbd5e1;">Over</th>
                </tr>
              </thead>
              <tbody>
                ${inn.fow
                  .map(
                    (fw) => `
                  <tr>
                    <td style="padding:5px 8px;border:1px solid #cbd5e1;font-weight:700;">#${fw.wicketNum}</td>
                    <td style="padding:5px 8px;border:1px solid #cbd5e1;font-weight:700;">${escapeHtml(fw.player)}</td>
                    <td style="padding:5px 8px;border:1px solid #cbd5e1;text-align:right;font-weight:700;">${fw.score}-${fw.wicketNum}</td>
                    <td style="padding:5px 8px;border:1px solid #cbd5e1;text-align:right;">${escapeHtml(fw.overs)} ov</td>
                  </tr>
                `
                  )
                  .join('')}
              </tbody>
            </table>
          `;

      const bowlerRows =
        (inn.bowlingOrder || []).length === 0
          ? `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:10px;">No bowling records</td></tr>`
          : inn.bowlingOrder
              .map((bwName) => {
                const bw = inn.bowlers[bwName] || {};
                return `
                  <tr>
                    <td><strong>${escapeHtml(bwName)}</strong></td>
                    <td style="text-align:right;">${formatOvers(bw.balls)}</td>
                    <td style="text-align:right;">${bw.runs ?? 0}</td>
                    <td style="text-align:right;font-weight:700;">${bw.wickets ?? 0}</td>
                    <td style="text-align:right;">${bw.dots ?? 0}</td>
                    <td style="text-align:right;">${calcRunRate(bw.runs, bw.balls)}</td>
                  </tr>
                `;
              })
              .join('');

      return `
        <div style="margin-top:18px;border:1px solid #94a3b8;border-radius:8px;overflow:hidden;page-break-inside:avoid;">
          <div style="background:#1a121d;color:#ffffff;padding:8px 12px;display:flex;justify-content:space-between;align-items:center;">
            <strong style="font-size:13px;">INNINGS ${idx + 1}: ${escapeHtml(batTeam.name)} Batting</strong>
            <strong style="font-size:13px;color:#ffb703;">${inn.runs}/${inn.wickets} (${formatOvers(inn.legalBalls)} ov • RR ${calcRunRate(inn.runs, inn.legalBalls)})</strong>
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <thead>
              <tr style="background:#f8fafc;border-bottom:1px solid #cbd5e1;">
                <th style="text-align:left;padding:6px 10px;">Batter</th>
                <th style="text-align:right;padding:6px 8px;">R</th>
                <th style="text-align:right;padding:6px 8px;">B</th>
                <th style="text-align:right;padding:6px 8px;">4s</th>
                <th style="text-align:right;padding:6px 8px;">6s</th>
                <th style="text-align:right;padding:6px 10px;">SR</th>
              </tr>
            </thead>
            <tbody>${batterRows}</tbody>
          </table>
          <div style="background:#f1f5f9;padding:6px 10px;font-size:11px;border-top:1px solid #cbd5e1;display:flex;justify-content:space-between;">
            <span><strong>Extras:</strong> ${totalExtras} (wd ${inn.extras.wd}, nb ${inn.extras.nb}, b ${inn.extras.b}, lb ${inn.extras.lb})</span>
            <span><strong>Total:</strong> ${inn.runs}/${inn.wickets} (${formatOvers(inn.legalBalls)} ov)</span>
          </div>
          ${
            yetToBat.length > 0
              ? `<div style="padding:6px 10px;font-size:10px;color:#334155;border-top:1px solid #e2e8f0;"><strong>Yet to Bat:</strong> ${escapeHtml(yetToBat.join(', '))}</div>`
              : ''
          }
          <div style="padding:8px 10px;border-top:1px solid #cbd5e1;">
            <strong style="font-size:11px;color:#be123c;text-transform:uppercase;">Fall of Wickets</strong>
            ${fowRows}
          </div>
          <div style="background:#f8fafc;padding:6px 10px;border-top:1px solid #cbd5e1;font-weight:700;font-size:11px;">
            ${escapeHtml(bowlTeam.name)} Bowling
          </div>
          <table style="width:100%;border-collapse:collapse;font-size:11px;">
            <thead>
              <tr style="background:#f1f5f9;border-top:1px solid #cbd5e1;border-bottom:1px solid #cbd5e1;">
                <th style="text-align:left;padding:6px 10px;">Bowler</th>
                <th style="text-align:right;padding:6px 8px;">O</th>
                <th style="text-align:right;padding:6px 8px;">R</th>
                <th style="text-align:right;padding:6px 8px;">W</th>
                <th style="text-align:right;padding:6px 8px;">Dots</th>
                <th style="text-align:right;padding:6px 10px;">ECO</th>
              </tr>
            </thead>
            <tbody>${bowlerRows}</tbody>
          </table>
        </div>
      `;
    };

    const inn1 = matchToExport.innings[0];
    const inn2 = matchToExport.innings[1];
    const t1 = teams.find((t) => t.id === inn1?.battingTeamId) || teams[0];
    const t2 = teams.find((t) => t.id === inn2?.battingTeamId) || teams[1];
    const exportCurrentInnings =
      matchToExport.innings?.[matchToExport.currentInningsIndex] || inn1;
    const exportBattingTeam =
      teams.find((t) => t.id === exportCurrentInnings?.battingTeamId) || t1;
    const resultSummary =
      matchToExport.resultText ||
      (matchToExport.status === 'live'
        ? `Match In Progress • ${exportBattingTeam?.name || 'Batting team'} ${exportCurrentInnings?.runs ?? 0}/${exportCurrentInnings?.wickets ?? 0} (${formatOvers(exportCurrentInnings?.legalBalls ?? 0)} ov)`
        : 'Innings Break');

    const htmlDoc = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(matchToExport.title || "GCETTS Match")} - Scorecard</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 20px; }
    td { padding: 5px 8px; border-bottom: 1px solid #e2e8f0; }
    @media print { body { margin: 8mm; } }
  </style>
</head>
<body>
  <div style="border-bottom:2px solid #1a121d;padding-bottom:10px;display:flex;justify-content:space-between;align-items:center;">
    <div>
      <div style="font-size:18px;font-weight:900;letter-spacing:0.5px;">GCETTS CRICKET TOURNAMENT</div>
      <div style="font-size:11px;color:#475569;margin-top:2px;">Official Match Score Sheet • ${escapeHtml(matchToExport.title)} • ${escapeHtml(matchToExport.date)} (${matchToExport.oversLimit} Overs)</div>
    </div>
    <div style="text-align:right;font-size:12px;">
      <div><strong>${escapeHtml(t1.name)}:</strong> ${inn1.runs}/${inn1.wickets} (${formatOvers(inn1.legalBalls)} ov)</div>
      <div><strong>${escapeHtml(t2.name)}:</strong> ${inn2.runs}/${inn2.wickets} (${formatOvers(inn2.legalBalls)} ov)</div>
    </div>
  </div>
  <div style="margin-top:12px;padding:10px 14px;background:#fff7ed;border:1px solid #fb8500;border-radius:6px;font-size:13px;font-weight:800;color:#9a3412;">
    MATCH RESULT: ${escapeHtml(resultSummary)}
  </div>
  ${renderInningsHtml(inn1, 0)}
  ${renderInningsHtml(inn2, 1)}
  <div style="margin-top:16px;font-size:10px;color:#64748b;text-align:center;">
    Generated by GCETTS Cricket Tournament Official Live Scorer • ${new Date().toLocaleString('en-IN')}
  </div>
  <script>window.onload = function() { setTimeout(function() { window.print(); }, 250); };</script>
</body>
</html>`;

    const printWindow = window.open('', '_blank', 'width=900,height=750');
    if (printWindow) {
      printWindow.document.open();
      printWindow.document.write(htmlDoc);
      printWindow.document.close();
      showToast('PDF Score Sheet opened! Choose "Save as PDF" in the print dialog.', 'success');
    } else {
      showToast('Your browser blocked the scorecard window. Allow pop-ups for this site, then select Download PDF again.', 'error');
    }
  };

  const handleLogoFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomLogoUrl(reader.result);
        showToast('College logo updated!', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  const PlayerLink = ({ name, className = '', suffix = '' }) => {
    if (!name) return <span className="italic opacity-50">Not assigned</span>;
    return (
      <button
        type="button"
        onClick={() => setSelectedPlayerName(name)}
        className={`inline-flex items-center gap-1 text-left font-bold underline decoration-dotted underline-offset-4 transition ${
          isLightTheme
            ? 'text-[#9a3412] decoration-[#FFA259] hover:text-[#be123c]'
            : 'text-[#ffb703] decoration-[#fb8500]/50 hover:text-[#fb8500]'
        } ${className}`}
      >
        <span className="break-words">{name}</span>
        {suffix && (
          <span className={`no-underline ${isLightTheme ? 'text-[#be123c]' : 'text-[#fb8500]'}`}>
            {suffix}
          </span>
        )}
      </button>
    );
  };

  // ============================================================================
  // PAGE 1: LIVE MATCH VIEW
  // ============================================================================
  const renderLivePage = () => {
    const crr = calcRunRate(currentInnings.runs, currentInnings.legalBalls);
    const maxBalls = (match.oversLimit || 8) * 6;
    const ballsRem = Math.max(0, maxBalls - currentInnings.legalBalls);
    const runsNeeded =
      match.currentInningsIndex === 1 && match.target ? Math.max(0, match.target - currentInnings.runs) : null;
    const rrr = runsNeeded !== null && ballsRem > 0 ? ((runsNeeded / ballsRem) * 6).toFixed(2) : null;

    const strikerStats = currentInnings.batters[currentInnings.striker] || null;
    const nonStrikerStats = currentInnings.batters[currentInnings.nonStriker] || null;
    const bowlerStats = currentInnings.bowlers[currentInnings.bowler] || null;
    const totalExtras =
      currentInnings.extras.wd +
      currentInnings.extras.nb +
      currentInnings.extras.b +
      currentInnings.extras.lb;

    return (
      <div className="space-y-4 sm:space-y-5">
        <section className="overflow-hidden rounded-2xl border border-[#fb8500]/30 bg-gradient-to-br from-[#241928] via-[#241928] to-[#1a121d] shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#fb8500]/20 bg-[#1a121d]/60 px-3.5 py-2.5 text-xs sm:px-4">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                  match.status === 'live'
                    ? 'bg-[#fb8500]/20 text-[#fb8500] ring-1 ring-[#fb8500]/50'
                    : 'bg-[#ffb703]/20 text-[#ffb703] ring-1 ring-[#ffb703]/40'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    match.status === 'live' ? 'animate-pulse bg-[#fb8500]' : 'bg-[#ffb703]'
                  }`}
                />
                {match.status === 'live' ? 'LIVE' : match.status === 'innings_break' ? 'INNINGS BREAK' : 'COMPLETED'}
              </span>
              <span className="truncate font-bold text-slate-200">{match.title}</span>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              {match.oversLimit} Overs • {match.date}
            </span>
          </div>

          <div className="grid items-center gap-4 p-3.5 sm:grid-cols-12 sm:p-5">
            <div className="sm:col-span-7">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fb8500] text-sm font-black text-slate-950 shadow"
                >
                  {battingTeam.shortName}
                </span>
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    {battingTeam.name} ({match.currentInningsIndex === 0 ? '1st Inn' : '2nd Inn'})
                  </div>
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="text-3xl font-black tracking-tight text-white sm:text-4xl">
                      {currentInnings.runs}/{currentInnings.wickets}
                    </span>
                    <span className="text-sm font-bold text-[#ffb703] sm:text-base">
                      ({formatOvers(currentInnings.legalBalls)} / {match.oversLimit} ov)
                    </span>
                  </div>
                </div>
              </div>

              {match.resultText ? (
                <div className="mt-3 inline-flex rounded-xl border border-[#ffb703]/50 bg-[#fb8500]/20 px-3 py-1.5 text-xs font-black text-[#ffb703]">
                  🏆 {match.resultText}
                </div>
              ) : runsNeeded !== null ? (
                <div className="mt-3 text-xs font-bold text-[#ffb703]">
                  {battingTeam.name} need <span className="text-white">{runsNeeded}</span> runs in{' '}
                  <span className="text-white">{ballsRem}</span> balls (Target {match.target})
                </div>
              ) : (
                <div className="mt-2.5 text-xs text-slate-400">
                  Bowling: <span className="font-bold text-slate-200">{bowlingTeam.name}</span>
                </div>
              )}
            </div>

            <div className="space-y-2.5 sm:col-span-5">
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/80 p-2.5 text-center">
                  <div className="text-[10px] font-bold uppercase text-slate-400">CRR</div>
                  <div className="text-lg font-black text-[#fb8500]">{crr}</div>
                </div>
                <div className="rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/80 p-2.5 text-center">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    {rrr ? 'REQ RATE' : 'EXTRAS'}
                  </div>
                  <div className="text-lg font-black text-[#ffb703]">{rrr || totalExtras}</div>
                </div>
              </div>

              <div className="rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/80 p-2.5">
                <div className="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  <span>This Over (Over {Math.floor(currentInnings.legalBalls / 6) + 1})</span>
                  {currentInnings.currentOverBalls.length === 0 && (
                    <span className="font-normal normal-case text-slate-500">Waiting...</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {currentInnings.currentOverBalls.length === 0 ? (
                    <span className="text-xs text-slate-500">Waiting for first delivery...</span>
                  ) : (
                    currentInnings.currentOverBalls.map((b, i) => (
                      <span
                        key={i}
                        className={`flex h-7 min-w-[28px] items-center justify-center rounded-full px-1.5 text-[11px] font-black ${
                          b.includes('W') && !b.includes('Wd')
                            ? 'bg-rose-600 text-white'
                            : b === '6'
                            ? 'bg-[#ffb703] text-slate-950'
                            : b === '4'
                            ? 'bg-[#fb8500] text-slate-950'
                            : 'bg-[#3b2a3f] text-slate-200'
                        }`}
                      >
                        {b}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        <CricketStadium
          striker={currentInnings.striker}
          nonStriker={currentInnings.nonStriker}
          bowler={currentInnings.bowler}
          activePopup={activePopup}
          battingTeamName={battingTeam.name}
          bowlingTeamName={bowlingTeam.name}
          isFullScreen={isStadiumFullScreen}
          onToggleFullScreen={() => setIsStadiumFullScreen((prev) => !prev)}
          scoreRuns={currentInnings.runs}
          scoreWickets={currentInnings.wickets}
          scoreOvers={formatOvers(currentInnings.legalBalls)}
          oversLimit={match.oversLimit || 8}
          bowlersUsedCount={(currentInnings.bowlingOrder || []).length}
          isLightTheme={isLightTheme}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-3.5 sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#fb8500]">
                At The Crease
              </h3>
              <span className="text-[11px] font-semibold text-slate-400">Extras: {totalExtras}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#fb8500]/20 text-[10px] uppercase text-slate-400">
                  <tr>
                    <th className="pb-2 pr-2">Batter</th>
                    <th className="px-1.5 pb-2 text-right">R</th>
                    <th className="px-1.5 pb-2 text-right">B</th>
                    <th className="px-1.5 pb-2 text-right">4s</th>
                    <th className="px-1.5 pb-2 text-right">6s</th>
                    <th className="pb-2 pl-1.5 text-right">SR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#fb8500]/15">
                  {[
                    { name: currentInnings.striker, stats: strikerStats, isStriker: true },
                    { name: currentInnings.nonStriker, stats: nonStrikerStats, isStriker: false }
                  ].map((row, idx) => (
                    <tr key={idx} className={row.isStriker ? 'bg-[#fb8500]/10' : ''}>
                      <td className="py-3 pr-2">
                        <PlayerLink name={row.name} suffix={row.isStriker ? '★' : ''} />
                      </td>
                      <td className="px-1.5 py-3 text-right font-mono font-black text-white">
                        {row.stats?.runs ?? 0}
                      </td>
                      <td className="px-1.5 py-3 text-right font-mono text-slate-300">
                        {row.stats?.balls ?? 0}
                      </td>
                      <td className="px-1.5 py-3 text-right font-mono text-[#fb8500]">
                        {row.stats?.fours ?? 0}
                      </td>
                      <td className="px-1.5 py-3 text-right font-mono text-[#ffb703]">
                        {row.stats?.sixes ?? 0}
                      </td>
                      <td className="py-3 pl-1.5 text-right font-mono text-slate-300">
                        {calcStrikeRate(row.stats?.runs, row.stats?.balls)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-3.5 sm:p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#ffb703]">
                  Current Bowler
                </h3>
                <span className="text-[11px] font-semibold text-slate-400">{bowlingTeam.name}</span>
              </div>
              <div className="mb-3 text-sm">
                <PlayerLink name={currentInnings.bowler} />
              </div>
              <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-xs">
                <div className="rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/80 py-2">
                  <div className="text-[10px] text-slate-400">O</div>
                  <div className="mt-0.5 font-black text-white">{formatOvers(bowlerStats?.balls)}</div>
                </div>
                <div className="rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/80 py-2">
                  <div className="text-[10px] text-slate-400">DOT</div>
                  <div className="mt-0.5 font-black text-slate-200">{bowlerStats?.dots ?? 0}</div>
                </div>
                <div className="rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/80 py-2">
                  <div className="text-[10px] text-slate-400">R</div>
                  <div className="mt-0.5 font-black text-slate-200">{bowlerStats?.runs ?? 0}</div>
                </div>
                <div className="rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/80 py-2">
                  <div className="text-[10px] text-slate-400">W</div>
                  <div className="mt-0.5 font-black text-[#fb8500]">{bowlerStats?.wickets ?? 0}</div>
                </div>
                <div className="rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/80 py-2">
                  <div className="text-[10px] text-slate-400">EC</div>
                  <div className="mt-0.5 font-black text-[#ffb703]">
                    {calcRunRate(bowlerStats?.runs, bowlerStats?.balls)}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-3.5 sm:p-4">
              <h3 className="mb-2.5 text-xs font-black uppercase tracking-wider text-[#fb8500]">
                Live Ball-by-Ball Commentary
              </h3>
              <div className="max-h-48 space-y-2 overflow-y-auto pr-1 text-xs">
                {currentInnings.commentary.length === 0 ? (
                  <p className="py-4 text-center text-slate-500">No deliveries bowled yet.</p>
                ) : (
                  currentInnings.commentary.map((c) => (
                    <div key={c.id} className="flex items-start gap-2.5 rounded-xl bg-[#1a121d]/70 p-2.5">
                      <span className="shrink-0 rounded bg-[#3b2a3f] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#ffb703]">
                        {c.over}
                      </span>
                      <p className="text-slate-200">{c.text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // PAGE 2: FULL SCORECARD
  // ============================================================================
  const renderScorecardPage = () => {
    const scorecardMatch = selectedHistoryMatch || match;
    const inn = scorecardMatch.innings[scorecardInningsIdx] || scorecardMatch.innings[0];
    const batTeam = teams.find((t) => t.id === inn.battingTeamId) || teams[0];
    const bowlTeam = teams.find((t) => t.id === inn.bowlingTeamId) || teams[1];
    const totalExtras = inn.extras.wd + inn.extras.nb + inn.extras.b + inn.extras.lb;

    const battedNames = new Set((inn.battingOrder || []).map(normalizePlayerName));
    const yetToBat = batTeam.players.filter((p) => !battedNames.has(normalizePlayerName(p.name)));

    return (
      <div className="space-y-4 sm:space-y-5">
        {selectedHistoryMatch && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ffb703]/35 bg-[#ffb703]/10 px-4 py-3 text-xs">
            <span className="font-bold text-[#ffb703]">Viewing archived scorecard: {selectedHistoryMatch.title}</span>
            <button type="button" onClick={() => { setSelectedHistoryMatch(null); setActivePage('history'); }} className="rounded-lg bg-[#3b2a3f] px-3 py-1.5 font-black text-white hover:bg-[#fb8500]">Back to Match History</button>
          </div>
        )}
        <div className="flex flex-col gap-3 rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
            {scorecardMatch.innings.map((inningObj, idx) => {
              const tObj = teams.find((t) => t.id === inningObj.battingTeamId);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setScorecardInningsIdx(idx)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-black transition ${
                    scorecardInningsIdx === idx
                      ? 'bg-[#fb8500] text-slate-950 shadow'
                      : 'border border-[#fb8500]/30 bg-[#1a121d] text-slate-300 hover:text-white'
                  }`}
                >
                  {tObj?.name || `Innings ${idx + 1}`} — {inningObj.runs}/{inningObj.wickets} (
                  {formatOvers(inningObj.legalBalls)})
                </button>
              );
            })}
          </div>

          <div className="no-print flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopyShareLink('scorecard-top', publicScorecardLink, 'Public Scorecard Link')}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-[#fb8500]/40 bg-[#fb8500]/15 px-3.5 py-2.5 text-xs font-bold text-[#ffb703] transition hover:bg-[#fb8500]/25 sm:flex-none"
            >
              {copiedKey === 'scorecard-top' ? (
                <>
                  <CheckIcon className="h-4 w-4" /> Copied!
                </>
              ) : (
                <>
                  <Share2Icon className="h-4 w-4" /> Share Public Link
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleDownloadScorecardPdf(selectedHistoryMatch || match)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#ffb703] px-3.5 py-2.5 text-xs font-black text-slate-950 shadow transition hover:bg-[#fb8500]"
            >
              <FileDownIcon className="h-4 w-4" /> Download PDF Score Sheet
            </button>
          </div>
        </div>

        <div className="no-print rounded-xl border border-[#fb8500]/30 bg-[#fb8500]/10 px-3.5 py-2.5 text-xs text-[#ffb703]">
          💡 <strong>Tap any player name</strong> to view their animated profile card, total runs, 4s, 6s, wickets taken & match-by-match stats.
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#fb8500]/25 bg-[#241928]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#fb8500]/20 bg-[#1a121d]/70 px-4 py-3">
            <h3 className="text-sm font-black text-white">{batTeam.name} Batting</h3>
            <span className="text-xs font-bold text-[#ffb703]">
              {inn.runs}/{inn.wickets} ({formatOvers(inn.legalBalls)} ov • RR {calcRunRate(inn.runs, inn.legalBalls)})
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] text-left text-xs">
              <thead className="border-b border-[#fb8500]/20 bg-[#1a121d]/40 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-3.5 py-2.5">Batter</th>
                  <th className="px-2 py-2.5 text-right">R</th>
                  <th className="px-2 py-2.5 text-right">B</th>
                  <th className="px-2 py-2.5 text-right">4s</th>
                  <th className="px-2 py-2.5 text-right">6s</th>
                  <th className="px-3.5 py-2.5 text-right">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#fb8500]/15">
                {inn.battingOrder.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-6 text-center text-slate-500">
                      No batting stats recorded yet for this innings.
                    </td>
                  </tr>
                ) : (
                  inn.battingOrder.map((bName) => {
                    const st = inn.batters[bName];
                    const isStriker = inn.striker === bName && !st?.isOut;
                    return (
                      <tr key={bName} className="hover:bg-[#3b2a3f]/40">
                        <td className="px-3.5 py-3">
                          <PlayerLink name={bName} suffix={isStriker ? '*' : ''} />
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {st?.dismissal || 'not out'}
                          </div>
                        </td>
                        <td className="px-2 py-3 text-right font-mono text-sm font-black text-white">
                          {st?.runs ?? 0}
                        </td>
                        <td className="px-2 py-3 text-right font-mono text-slate-300">{st?.balls ?? 0}</td>
                        <td className="px-2 py-3 text-right font-mono text-[#fb8500]">{st?.fours ?? 0}</td>
                        <td className="px-2 py-3 text-right font-mono text-[#ffb703]">{st?.sixes ?? 0}</td>
                        <td className="px-3.5 py-3 text-right font-mono text-slate-300">
                          {calcStrikeRate(st?.runs, st?.balls)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#fb8500]/20 bg-[#1a121d]/60 px-4 py-3 text-xs">
            <span className="text-slate-400">
              Extras: <strong className="text-white">{totalExtras}</strong> (wd {inn.extras.wd}, nb {inn.extras.nb}, b {inn.extras.b}, lb {inn.extras.lb})
            </span>
            <span className="font-black text-[#ffb703]">
              Total: {inn.runs}/{inn.wickets} ({formatOvers(inn.legalBalls)} ov)
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-3.5 sm:p-4">
          <h4 className="mb-2.5 text-xs font-black uppercase tracking-wider text-slate-400">
            Yet To Bat — {batTeam.name} ({yetToBat.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {yetToBat.map((p) => (
              <span
                key={p.name}
                className="rounded-xl border border-[#fb8500]/25 bg-[#1a121d] px-3 py-1.5 text-xs"
              >
                <PlayerLink name={p.name} />
                <span className="ml-1.5 text-[10px] text-slate-500">({p.stream})</span>
              </span>
            ))}
          </div>
        </div>

        {/* FALL OF WICKETS COLUMNAR TABLE */}
        {inn.fow.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-[#fb8500]/30 bg-[#241928]">
            <div className="flex items-center justify-between border-b border-[#fb8500]/20 bg-[#1a121d]/70 px-4 py-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#fb8500]">
                Fall of Wickets
              </h4>
              <span className="text-[11px] font-bold text-slate-400">{inn.fow.length} Wicket{inn.fow.length > 1 ? 's' : ''}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[340px] text-left text-xs">
                <thead className="border-b border-[#fb8500]/20 bg-[#1a121d]/40 text-[10px] uppercase text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2.5">Wkt</th>
                    <th className="px-2.5 py-2.5">Batter Out</th>
                    <th className="px-2.5 py-2.5 text-right">Score</th>
                    <th className="px-3.5 py-2.5 text-right">Over</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#fb8500]/15">
                  {inn.fow.map((fw) => (
                    <tr key={fw.wicketNum} className="hover:bg-[#3b2a3f]/40">
                      <td className="px-3.5 py-2.5 font-mono font-black text-[#fb8500]">
                        #{fw.wicketNum}
                      </td>
                      <td className="px-2.5 py-2.5">
                        <PlayerLink name={fw.player} className="text-xs" />
                      </td>
                      <td className="px-2.5 py-2.5 text-right font-mono font-black text-white">
                        {fw.score}-{fw.wicketNum}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono text-[#ffb703]">
                        {fw.overs} ov
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#fb8500]/25 bg-[#241928]">
          <div className="border-b border-[#fb8500]/20 bg-[#1a121d]/70 px-4 py-3">
            <h3 className="text-sm font-black text-white">{bowlTeam.name} Bowling</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-xs">
              <thead className="border-b border-[#fb8500]/20 bg-[#1a121d]/40 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-3.5 py-2.5">Bowler</th>
                  <th className="px-2 py-2.5 text-right">O</th>
                  <th className="px-2 py-2.5 text-right">R</th>
                  <th className="px-2 py-2.5 text-right">W</th>
                  <th className="px-2 py-2.5 text-right">Dots</th>
                  <th className="px-3.5 py-2.5 text-right">ECO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#fb8500]/15">
                {inn.bowlingOrder.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-6 text-center text-slate-500">
                      No bowling figures recorded yet.
                    </td>
                  </tr>
                ) : (
                  inn.bowlingOrder.map((bwName) => {
                    const bw = inn.bowlers[bwName];
                    return (
                      <tr key={bwName} className="hover:bg-[#3b2a3f]/40">
                        <td className="px-3.5 py-3">
                          <PlayerLink name={bwName} />
                        </td>
                        <td className="px-2 py-3 text-right font-mono text-white">
                          {formatOvers(bw?.balls)}
                        </td>
                        <td className="px-2 py-3 text-right font-mono text-slate-300">{bw?.runs ?? 0}</td>
                        <td className="px-2 py-3 text-right font-mono font-black text-[#fb8500]">
                          {bw?.wickets ?? 0}
                        </td>
                        <td className="px-2 py-3 text-right font-mono text-slate-300">{bw?.dots ?? 0}</td>
                        <td className="px-3.5 py-3 text-right font-mono text-[#ffb703]">
                          {calcRunRate(bw?.runs, bw?.balls)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // PAGE 3: TEAMS A-E SQUADS & POINTS TABLE
  // ============================================================================
  const renderTeamsPage = () => (
    <div className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-[#fb8500]/25 bg-[#241928]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#fb8500]/20 bg-[#1a121d]/70 px-4 py-3">
          <h2 className="flex items-center gap-2 text-sm font-black text-white">
            <TrophyIcon className="h-4 w-4 text-[#ffb703]" />
            GCETTS Points Table
          </h2>
          <span className="text-[11px] text-slate-400">Win = 2 pts • Tie = 1 pt</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-xs">
            <thead className="border-b border-[#fb8500]/20 bg-[#1a121d]/40 text-[10px] uppercase text-slate-400">
              <tr>
                <th className="px-3.5 py-2.5">#</th>
                <th className="px-2 py-2.5">Team</th>
                <th className="px-2 py-2.5 text-center">M</th>
                <th className="px-2 py-2.5 text-center">W</th>
                <th className="px-2 py-2.5 text-center">L</th>
                <th className="px-2 py-2.5 text-center">T</th>
                <th className="px-2 py-2.5 text-right">NRR</th>
                <th className="px-3.5 py-2.5 text-right">PTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#fb8500]/15">
              {pointsTable.map((row, idx) => (
                <tr key={row.id} className="hover:bg-[#3b2a3f]/40">
                  <td className="px-3.5 py-3 font-black text-slate-400">{idx + 1}</td>
                  <td className="px-2 py-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: row.color }} />
                      <span className="font-bold text-white">{row.name}</span>
                    </div>
                  </td>
                  <td className="px-2 py-3 text-center font-mono text-slate-300">{row.played}</td>
                  <td className="px-2 py-3 text-center font-mono text-[#fb8500]">{row.won}</td>
                  <td className="px-2 py-3 text-center font-mono text-rose-400">{row.lost}</td>
                  <td className="px-2 py-3 text-center font-mono text-slate-400">{row.tied}</td>
                  <td className="px-2 py-3 text-right font-mono text-slate-300">
                    {row.nrr >= 0 ? `+${row.nrr.toFixed(2)}` : row.nrr.toFixed(2)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono text-sm font-black text-[#ffb703]">
                    {row.points}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => (
          <div key={team.id} className="overflow-hidden rounded-2xl border border-[#fb8500]/25 bg-[#241928]">
            <div
              className="flex items-center justify-between border-b border-[#fb8500]/20 px-4 py-3"
              style={{ background: 'linear-gradient(90deg, rgba(251,133,0,0.2), transparent)' }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#fb8500] text-xs font-black text-slate-950"
                >
                  {team.id}
                </span>
                <div>
                  <h3 className="text-sm font-black text-white">{team.name}</h3>
                  <p className="text-[10px] font-bold text-slate-400">
                    {team.players.length} Players • {team.streamLabel}
                  </p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-[#fb8500]/15 p-2">
              {team.players.map((player, idx) => (
                <div
                  key={`${team.id}-${idx}`}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs hover:bg-[#3b2a3f]/40"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 font-mono text-[11px] font-bold text-slate-500">
                      {idx + 1}.
                    </span>
                    <PlayerLink name={player.name} />
                  </div>
                  <span className="shrink-0 rounded bg-[#3b2a3f] px-1.5 py-0.5 text-[10px] font-bold text-slate-200">
                    {player.stream}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {history.length > 0 && (
        <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4">
          <h3 className="mb-3 text-xs font-black uppercase tracking-wider text-slate-400">
            Completed Match Results ({history.length})
          </h3>
          <div className="space-y-2.5">
            {history.map((m) => {
              const t1 = teams.find((t) => t.id === m.innings[0]?.battingTeamId);
              const t2 = teams.find((t) => t.id === m.innings[1]?.battingTeamId);
              return (
                <div
                  key={m.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/70 p-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{m.title}</div>
                    <div className="mt-1 text-slate-400">
                      {t1?.name}: {m.innings[0]?.runs}/{m.innings[0]?.wickets} ({formatOvers(m.innings[0]?.legalBalls)}) vs{' '}
                      {t2?.name}: {m.innings[1]?.runs}/{m.innings[1]?.wickets} ({formatOvers(m.innings[1]?.legalBalls)})
                    </div>
                  </div>
                  <span className="rounded-full bg-[#fb8500]/20 px-3 py-1 font-black text-[#ffb703]">
                    {m.resultText}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  // ============================================================================
  // PAGE 3: INDEPENDENT MATCH HISTORY
  // ============================================================================
  const renderMatchHistoryPage = () => (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4">
        <div>
          <h2 className="text-lg font-black text-white">Match History</h2>
          <p className="mt-1 text-xs text-slate-400">Each saved match is stored separately. Archived scorecards are read-only until you choose Edit.</p>
        </div>
        <span className="rounded-full bg-[#fb8500]/20 px-3 py-1 text-xs font-black text-[#ffb703]">{history.length} saved</span>
      </div>
      {history.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#fb8500]/30 bg-[#241928]/70 p-8 text-center text-sm text-slate-400">
          No saved matches yet. Finish a match or start a new match to archive the current one.
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((m) => {
            const first = m.innings?.[0];
            const second = m.innings?.[1];
            const t1 = teams.find((t) => t.id === first?.battingTeamId);
            const t2 = teams.find((t) => t.id === second?.battingTeamId);
            return (
              <article key={m.id} className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-black text-white">{m.title || 'Untitled Match'}</h3>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${m.status === 'completed' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-amber-500/15 text-amber-300'}`}>
                        {m.status || 'archived'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">{m.date || 'Date not recorded'}{m.oversLimit ? ` • ${m.oversLimit} overs` : ''}</p>
                    <p className="mt-2 text-xs font-semibold text-slate-300">
                      {t1?.name || first?.battingTeamId || 'Team 1'}: {first?.runs ?? 0}/{first?.wickets ?? 0} ({formatOvers(first?.legalBalls || 0)})
                      {' '}vs{' '}
                      {t2?.name || second?.battingTeamId || 'Team 2'}: {second?.runs ?? 0}/{second?.wickets ?? 0} ({formatOvers(second?.legalBalls || 0)})
                    </p>
                    <p className="mt-1 text-xs font-black text-[#ffb703]">{m.resultText || 'Result not recorded'}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" onClick={() => { setSelectedHistoryMatch(m); setScorecardInningsIdx(0); setActivePage('scorecard'); }} className="rounded-lg border border-[#fb8500]/40 bg-[#3b2a3f] px-3 py-2 text-[11px] font-black text-white hover:bg-[#fb8500] hover:text-slate-950">View Scorecard</button>
                    <button type="button" onClick={() => handleDownloadScorecardPdf(m)} className="rounded-lg border border-[#ffb703]/40 bg-[#ffb703]/10 px-3 py-2 text-[11px] font-black text-[#ffb703] hover:bg-[#ffb703] hover:text-slate-950">Download PDF</button>
                    {isAdminUnlocked && !isPublicViewOnly && (
                      <>
                        <button type="button" onClick={() => { if (!isAdminUnlocked || isPublicViewOnly) { showToast('Admin access is required to edit a saved match.', 'error'); return; } setMatchBeforeHistoryEdit(match); setMatch({ ...m, status: 'live' }); setEditingHistoryMatchId(m.id); setSelectedHistoryMatch(null); setScorecardInningsIdx(0); setAdminSubTab('scorer'); setActivePage('admin'); showToast('Manual edit enabled for this archived match.', 'info'); }} className="rounded-lg border border-sky-400/40 bg-sky-500/10 px-3 py-2 text-[11px] font-black text-sky-300 hover:bg-sky-500 hover:text-white">Edit</button>
                        <button type="button" onClick={() => { if (window.confirm(`Delete “${m.title || 'this match'}” from Match History? This cannot be undone.`)) { setHistory((prev) => prev.filter((item) => item.id !== m.id)); if (selectedHistoryMatch?.id === m.id) setSelectedHistoryMatch(null); showToast('Match deleted from history.', 'success'); } }} className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-[11px] font-black text-rose-300 hover:bg-rose-500 hover:text-white">Delete</button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );

  // ============================================================================
  // PAGE 4: ADMIN PANEL (6-DIGIT PIN PROTECTED)
  // ============================================================================
  const renderAdminPage = () => {
    if (!isAdminUnlocked) {
      return (
        <div className="mx-auto max-w-md rounded-3xl border border-[#fb8500]/30 bg-[#241928] p-6 text-center shadow-2xl sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fb8500]/20 text-[#fb8500] ring-1 ring-[#fb8500]/40">
            <LockIcon className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-xl font-black text-white">GCETTS Admin Access</h2>
          <p className="mt-1 text-xs text-slate-400">
            Enter your 6-digit Admin PIN to manage live ball-by-ball scoring, squads, and share links.
          </p>

          <div className="mt-6 flex justify-center gap-2">
            {pinDigits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => (pinRefs.current[idx] = el)}
                type="password"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={(e) => handlePinChange(idx, e.target.value)}
                onKeyDown={(e) => handlePinKeyDown(idx, e)}
                aria-label={`PIN digit ${idx + 1}`}
                className="h-12 w-10 rounded-xl border border-[#fb8500]/40 bg-[#1a121d] text-center text-lg font-black text-[#ffb703] outline-none focus:border-[#fb8500] focus:ring-2 focus:ring-[#fb8500]/30 sm:h-14 sm:w-12"
              />
            ))}
          </div>

          {pinError && <p className="mt-3 text-xs font-bold text-rose-400">{pinError}</p>}

          <div className="mt-5 rounded-xl border border-[#fb8500]/20 bg-[#1a121d]/70 p-3 text-[11px] text-slate-400">
            Protected by your 6-digit Admin PIN saved on this device.
          </div>
        </div>
      );
    }

    const editTeam = teams.find((t) => t.id === selectedEditTeamId) || teams[0];

    const outBatterSet = new Set(
      Object.entries(currentInnings.batters || {})
        .filter(([, st]) => st?.isOut)
        .map(([name]) => normalizePlayerName(name))
    );

    const isPlayerOut = (name) => outBatterSet.has(normalizePlayerName(name));

    const battingSquadNames = battingTeam.players
      .map((p) => p.name)
      .filter((name) => !isPlayerOut(name));

    const strikerOptions = battingSquadNames.filter(
      (name) => !nonStrikerInput || normalizePlayerName(name) !== normalizePlayerName(nonStrikerInput)
    );
    const nonStrikerOptions = battingSquadNames.filter(
      (name) => !strikerInput || normalizePlayerName(name) !== normalizePlayerName(strikerInput)
    );
    const bowlingSquadNames = bowlingTeam.players.map((p) => p.name);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-2.5">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'scorer', label: 'Live Scorer', icon: ZapIcon },
              { id: 'setup', label: 'Match Setup', icon: PlayIcon },
              { id: 'teams', label: 'Teams A-E', icon: UsersIcon },
              { id: 'links', label: 'Public & Admin Links', icon: LinkIcon },
              { id: 'settings', label: 'PIN Settings', icon: SettingsIcon }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAdminSubTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-black transition ${
                    adminSubTab === tab.id
                      ? 'bg-[#fb8500] text-slate-950 shadow'
                      : 'bg-[#1a121d]/70 text-slate-300 hover:bg-[#3b2a3f] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsAdminUnlocked(false);
              showToast('Admin Panel Locked.', 'info');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/20"
          >
            <UnlockIcon className="h-3.5 w-3.5" /> Lock
          </button>
        </div>

        {adminSubTab === 'scorer' && (
          <div className="space-y-4">
            {editingHistoryMatchId && (
              <section className="rounded-2xl border border-sky-400/40 bg-sky-950/20 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-sky-200">Manual Scorecard Editor • {match.title}</h3>
                    <p className="mt-1 text-xs text-slate-300">Admin-only editing. Change any batter's runs, balls, fours, sixes, dismissal, or any bowler's figures. Innings totals and extras can also be corrected.</p>
                  </div>
                  <span className="rounded-full bg-sky-400/15 px-2.5 py-1 text-[10px] font-black uppercase text-sky-200">Admin edit mode</span>
                </div>
                <div className="mt-4 space-y-3">
                  {(match.innings || []).map((inn, inningsIndex) => {
                    const battingSide = teams.find((team) => team.id === inn.battingTeamId);
                    const bowlingSide = teams.find((team) => team.id === inn.bowlingTeamId);
                    const numericInput = (label, value, onChange, width = 'w-20') => (
                      <label className="flex flex-col gap-1 text-[10px] font-bold text-slate-400">
                        {label}
                        <input type="number" min="0" value={value ?? 0} onChange={(event) => onChange(event.target.value)} className={`${width} rounded-lg border border-sky-400/25 bg-[#1a121d] px-2 py-1.5 text-xs font-black text-white outline-none focus:border-sky-300`} />
                      </label>
                    );
                    return (
                      <details key={`manual-edit-${inningsIndex}`} open className="rounded-xl border border-white/10 bg-[#1a121d]/80 p-3">
                        <summary className="cursor-pointer text-xs font-black text-white">{inningsIndex + 1}{inningsIndex === 0 ? 'st' : 'nd'} Innings — {battingSide?.name || inn.battingTeamId || 'Batting team'} vs {bowlingSide?.name || inn.bowlingTeamId || 'Bowling team'}</summary>
                        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                          {numericInput('Team runs', inn.runs, (v) => updateArchivedScorecardField(inningsIndex, 'summary', null, 'runs', v))}
                          {numericInput('Wickets', inn.wickets, (v) => updateArchivedScorecardField(inningsIndex, 'summary', null, 'wickets', v))}
                          {numericInput('Legal balls', inn.legalBalls, (v) => updateArchivedScorecardField(inningsIndex, 'summary', null, 'legalBalls', v))}
                          {numericInput('Wides', inn.extras?.wd, (v) => updateArchivedExtra(inningsIndex, 'wd', v))}
                          {numericInput('No balls', inn.extras?.nb, (v) => updateArchivedExtra(inningsIndex, 'nb', v))}
                          {numericInput('Byes', inn.extras?.b, (v) => updateArchivedExtra(inningsIndex, 'b', v))}
                          {numericInput('Leg byes', inn.extras?.lb, (v) => updateArchivedExtra(inningsIndex, 'lb', v))}
                        </div>
                        <h4 className="mt-4 text-[11px] font-black uppercase tracking-wider text-[#ffb703]">Batting figures</h4>
                        <div className="mt-2 space-y-2">
                          {Object.entries(inn.batters || {}).map(([playerName, stats]) => (
                            <div key={playerName} className="rounded-lg border border-white/10 bg-white/[0.03] p-2">
                              <div className="mb-2 text-xs font-black text-white">{playerName}</div>
                              <div className="flex flex-wrap items-end gap-2">
                                {numericInput('Runs', stats.runs, (v) => updateArchivedScorecardField(inningsIndex, 'batters', playerName, 'runs', v), 'w-16')}
                                {numericInput('Balls', stats.balls, (v) => updateArchivedScorecardField(inningsIndex, 'batters', playerName, 'balls', v), 'w-16')}
                                {numericInput('Fours', stats.fours, (v) => updateArchivedScorecardField(inningsIndex, 'batters', playerName, 'fours', v), 'w-16')}
                                {numericInput('Sixes', stats.sixes, (v) => updateArchivedScorecardField(inningsIndex, 'batters', playerName, 'sixes', v), 'w-16')}
                                <label className="flex items-center gap-1.5 pb-2 text-[10px] font-bold text-slate-300"><input type="checkbox" checked={!!stats.isOut} onChange={(e) => updateArchivedScorecardField(inningsIndex, 'batters', playerName, 'isOut', e.target.checked)} /> Out</label>
                                <label className="flex min-w-[180px] flex-1 flex-col gap-1 text-[10px] font-bold text-slate-400">Dismissal
                                  <input value={stats.dismissal || (stats.isOut ? '' : 'not out')} onChange={(e) => updateArchivedScorecardField(inningsIndex, 'batters', playerName, 'dismissal', e.target.value)} className="rounded-lg border border-sky-400/25 bg-[#1a121d] px-2 py-1.5 text-xs text-white outline-none focus:border-sky-300" />
                                </label>
                              </div>
                            </div>
                          ))}
                        </div>
                        <h4 className="mt-4 text-[11px] font-black uppercase tracking-wider text-[#ffb703]">Bowling figures</h4>
                        <div className="mt-2 space-y-2">
                          {Object.entries(inn.bowlers || {}).map(([playerName, stats]) => (
                            <div key={playerName} className="rounded-lg border border-white/10 bg-white/[0.03] p-2">
                              <div className="mb-2 text-xs font-black text-white">{playerName}</div>
                              <div className="flex flex-wrap items-end gap-2">
                                {numericInput('Balls', stats.balls, (v) => updateArchivedScorecardField(inningsIndex, 'bowlers', playerName, 'balls', v), 'w-16')}
                                {numericInput('Runs', stats.runs, (v) => updateArchivedScorecardField(inningsIndex, 'bowlers', playerName, 'runs', v), 'w-16')}
                                {numericInput('Wickets', stats.wickets, (v) => updateArchivedScorecardField(inningsIndex, 'bowlers', playerName, 'wickets', v), 'w-16')}
                                {numericInput('Dots', stats.dots, (v) => updateArchivedScorecardField(inningsIndex, 'bowlers', playerName, 'dots', v), 'w-16')}
                                {numericInput('Wides', stats.wides, (v) => updateArchivedScorecardField(inningsIndex, 'bowlers', playerName, 'wides', v), 'w-16')}
                                {numericInput('No balls', stats.noBalls, (v) => updateArchivedScorecardField(inningsIndex, 'bowlers', playerName, 'noBalls', v), 'w-16')}
                              </div>
                            </div>
                          ))}
                        </div>
                      </details>
                    );
                  })}
                </div>
                <p className="mt-3 text-[10px] text-slate-400">Use “Save Edited Scorecard” above when all corrections are complete. Changes are not applied to the archived record until you save.</p>
              </section>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#fb8500]/40 bg-[#241928] p-4">
              <div>
                <div className="text-[11px] font-bold uppercase text-[#fb8500]">
                  {battingTeam.name} Batting • {match.currentInningsIndex === 0 ? '1st Innings' : '2nd Innings'}
                </div>
                <div className="mt-0.5 text-2xl font-black text-white">
                  {currentInnings.runs}/{currentInnings.wickets}{' '}
                  <span className="text-sm font-bold text-slate-400">
                    ({formatOvers(currentInnings.legalBalls)} / {match.oversLimit} ov)
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {match.status === 'innings_break' && (
                  <button
                    type="button"
                    onClick={handleStartSecondInnings}
                    className="rounded-xl bg-[#ffb703] px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-[#fb8500]"
                  >
                    Start 2nd Innings →
                  </button>
                )}
                {match.currentInningsIndex === 0 && match.status === 'live' && (
                  <button
                    type="button"
                    onClick={handleStartSecondInnings}
                    className="rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] px-3.5 py-2 text-xs font-bold text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
                  >
                    End 1st Innings
                  </button>
                )}
                {match.currentInningsIndex === 1 && (
                  <button
                    type="button"
                    onClick={handleFinishAndArchiveMatch}
                    className="rounded-xl bg-[#fb8500] px-4 py-2 text-xs font-black text-slate-950 hover:bg-[#ffb703]"
                  >
                    Finish & Save Game
                  </button>
                )}
                {editingHistoryMatchId && (
                  <button
                    type="button"
                    onClick={handleFinishAndArchiveMatch}
                    className="rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2 text-xs font-black text-sky-200 hover:bg-sky-500 hover:text-white"
                  >
                    Save Edited Scorecard
                  </button>
                )}
                {editingHistoryMatchId && (
                  <button
                    type="button"
                    onClick={() => {
                      setMatch(matchBeforeHistoryEdit || match);
                      setMatchBeforeHistoryEdit(null);
                      setEditingHistoryMatchId(null);
                      setActivePage('history');
                      showToast('Archived match edit cancelled.', 'info');
                    }}
                    className="rounded-xl border border-slate-500/40 bg-slate-700/30 px-4 py-2 text-xs font-black text-slate-300 hover:bg-slate-600"
                  >
                    Cancel Edit
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmMatchResetModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                >
                  <RotateCcwIcon className="h-3.5 w-3.5" /> Reset Whole Match
                </button>
              </div>
            </div>

            <form onSubmit={handleApplyCreasePlayers} className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#fb8500]">
                  On-The-Fly Active Players (Select from Dropdown)
                </h3>
                <button
                  type="button"
                  onClick={handleSwapStrike}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#fb8500]/30 bg-[#3b2a3f] px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-[#fb8500] hover:text-slate-950"
                >
                  <SwapIcon className="h-3.5 w-3.5" /> Swap Strike
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-400">
                    Striker ({battingTeam.name}) *
                  </label>
                  <select
                    value={strikerInput}
                    onChange={(e) => {
                      const chosen = e.target.value;
                      setStrikerInput(chosen);
                      if (chosen && normalizePlayerName(chosen) === normalizePlayerName(nonStrikerInput)) {
                        setNonStrikerInput('');
                      }
                    }}
                    className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                  >
                    <option value="">-- Select Striker --</option>
                    {strikerInput &&
                      !isPlayerOut(strikerInput) &&
                      !strikerOptions.some((n) => normalizePlayerName(n) === normalizePlayerName(strikerInput)) && (
                        <option value={strikerInput}>{strikerInput}</option>
                      )}
                    {strikerOptions.map((pName, idx) => (
                      <option key={`${pName}-${idx}`} value={pName}>
                        {idx + 1}. {pName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-400">
                    Non-Striker ({battingTeam.name})
                  </label>
                  <select
                    value={nonStrikerInput}
                    onChange={(e) => {
                      const chosen = e.target.value;
                      setNonStrikerInput(chosen);
                      if (chosen && normalizePlayerName(chosen) === normalizePlayerName(strikerInput)) {
                        setStrikerInput('');
                      }
                    }}
                    className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                  >
                    <option value="">-- Select Non-Striker --</option>
                    {nonStrikerInput &&
                      !isPlayerOut(nonStrikerInput) &&
                      !nonStrikerOptions.some((n) => normalizePlayerName(n) === normalizePlayerName(nonStrikerInput)) && (
                        <option value={nonStrikerInput}>{nonStrikerInput}</option>
                      )}
                    {nonStrikerOptions.map((pName, idx) => (
                      <option key={`${pName}-${idx}`} value={pName}>
                        {idx + 1}. {pName}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-400">
                    Current Bowler ({bowlingTeam.name}) *
                  </label>
                  <select
                    value={bowlerInput}
                    onChange={(e) => setBowlerInput(e.target.value)}
                    className={`w-full rounded-xl border px-3 py-2.5 text-xs font-bold text-white outline-none ${
                      !bowlerInput && currentInnings.legalBalls > 0 && currentInnings.legalBalls % 6 === 0
                        ? 'border-[#ffb703] bg-[#3b2a3f]/60 ring-2 ring-[#ffb703]/40'
                        : 'border-[#fb8500]/35 bg-[#1a121d] focus:border-[#ffb703]'
                    }`}
                  >
                    <option value="">-- Select Next Bowler --</option>
                    {bowlerInput && !bowlingSquadNames.includes(bowlerInput) && (
                      <option value={bowlerInput}>{bowlerInput}</option>
                    )}
                    {bowlingSquadNames.map((pName, idx) => (
                      <option key={`${pName}-${idx}`} value={pName}>
                        {idx + 1}. {pName}
                      </option>
                    ))}
                  </select>
                  {!bowlerInput && currentInnings.legalBalls > 0 && currentInnings.legalBalls % 6 === 0 && (
                    <div className="mt-1 text-[10px] font-bold text-[#ffb703]">
                      Over completed! Select the bowler for Over {Math.floor(currentInnings.legalBalls / 6) + 1}.
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="mt-3 w-full rounded-xl bg-[#fb8500] px-4 py-2.5 text-xs font-black text-slate-950 transition hover:bg-[#ffb703] sm:w-auto"
              >
                Update Players on Ground
              </button>
            </form>

            <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
                  Ball-by-Ball Scoring Controls
                </h3>
                <button
                  type="button"
                  onClick={handleUndoLastBall}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#fb8500]/30 bg-[#3b2a3f] px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-[#fb8500] hover:text-slate-950"
                >
                  <UndoIcon className="h-3.5 w-3.5" /> Undo Ball
                </button>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {[0, 1, 2, 3, 4, 6].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => recordBall({ runs: r })}
                    className={`min-h-[54px] rounded-2xl text-lg font-black transition active:scale-95 ${
                      r === 6
                        ? 'bg-[#ffb703] text-slate-950 shadow-lg shadow-[#ffb703]/20 hover:bg-[#fb8500]'
                        : r === 4
                        ? 'bg-[#fb8500] text-slate-950 shadow-lg shadow-[#fb8500]/20 hover:bg-[#ffb703]'
                        : 'border border-[#fb8500]/30 bg-[#1a121d] text-white hover:bg-[#3b2a3f]'
                    }`}
                  >
                    {r === 0 ? 'DOT' : r}
                  </button>
                ))}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                <button
                  type="button"
                  onClick={() => recordBall({ runs: 0, extraType: 'wd' })}
                  className="min-h-[46px] rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] text-xs font-black text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
                >
                  WIDE (+1)
                </button>
                <button
                  type="button"
                  onClick={() => recordBall({ runs: 0, extraType: 'nb' })}
                  className="min-h-[46px] rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] text-xs font-black text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
                >
                  NO BALL (+1)
                </button>
                <button
                  type="button"
                  onClick={() => recordBall({ runs: 1, extraType: 'b' })}
                  className="min-h-[46px] rounded-xl border border-[#fb8500]/30 bg-[#3b2a3f]/70 text-xs font-black text-slate-200 hover:bg-[#3b2a3f]"
                >
                  BYE (+1)
                </button>
                <button
                  type="button"
                  onClick={() => recordBall({ runs: 1, extraType: 'lb' })}
                  className="min-h-[46px] rounded-xl border border-[#fb8500]/30 bg-[#3b2a3f]/70 text-xs font-black text-slate-200 hover:bg-[#3b2a3f]"
                >
                  LEG BYE (+1)
                </button>
                <button
                  type="button"
                  onClick={() => setWicketModalOpen(true)}
                  className="col-span-2 min-h-[48px] rounded-xl bg-rose-600 text-sm font-black text-white shadow-lg shadow-rose-600/25 hover:bg-rose-500 sm:col-span-1"
                >
                  WICKET!
                </button>
              </div>
            </div>
          </div>
        )}

        {adminSubTab === 'setup' && (
          <form onSubmit={handleStartNewMatch} className="space-y-4 rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-black text-white">Start New GCETTS Match</h3>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmMatchResetModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-1.5 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                >
                  <RotateCcwIcon className="h-3.5 w-3.5" /> Reset Current Match
                </button>
              </div>
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-400">Team 1</label>
                <select
                  value={setupTeam1}
                  onChange={(e) => {
                    setSetupTeam1(e.target.value);
                    setSetupTossWinner(e.target.value);
                  }}
                  className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.streamLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-400">Team 2</label>
                <select
                  value={setupTeam2}
                  onChange={(e) => setSetupTeam2(e.target.value)}
                  className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none"
                >
                  {teams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.streamLabel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-400">Toss Winner</label>
                <select
                  value={setupTossWinner}
                  onChange={(e) => setSetupTossWinner(e.target.value)}
                  className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none"
                >
                  {[setupTeam1, setupTeam2].map((id) => {
                    const t = teams.find((item) => item.id === id);
                    return (
                      <option key={id} value={id}>
                        {t?.name || id}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-400">Decision & Overs</label>
                <div className="flex gap-2">
                  <select
                    value={setupTossDecision}
                    onChange={(e) => setSetupTossDecision(e.target.value)}
                    className="flex-1 rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-xs font-bold text-white outline-none"
                  >
                    <option value="bat">Elected to Bat</option>
                    <option value="bowl">Elected to Bowl</option>
                  </select>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={setupOvers}
                    onChange={(e) => setSetupOvers(e.target.value)}
                    className="w-20 rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 text-center text-xs font-black text-[#ffb703] outline-none"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-[#fb8500] px-5 py-3 text-xs font-black text-slate-950 hover:bg-[#ffb703] sm:w-auto"
            >
              Start Match Now
            </button>
          </form>
        )}

        {adminSubTab === 'teams' && (
          <div className="space-y-4 rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {teams.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedEditTeamId(t.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-black ${
                      selectedEditTeamId === t.id
                        ? 'bg-[#fb8500] text-slate-950'
                        : 'border border-[#fb8500]/30 bg-[#1a121d] text-slate-300'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setTeams(cloneOfficialTeams());
                  setSquadSavedBanner('');
                  showToast('Official GCETTS Teams A-E lists restored!', 'success');
                }}
                className="rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] px-3 py-2 text-xs font-bold text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
              >
                Load Official List
              </button>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-400">Team Display Name</label>
              <input
                value={editTeam.name}
                onChange={(e) => handleUpdateTeamName(editTeam.id, e.target.value)}
                className="w-full max-w-sm rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
              />
            </div>

            <div className="space-y-2">
              {editTeam.players.map((p, idx) => (
                <div key={idx} className="flex items-center gap-1.5 sm:gap-2">
                  <span className="w-6 text-right font-mono text-xs text-slate-500">{idx + 1}.</span>
                  <div className="flex shrink-0 flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMovePlayerSlot(editTeam.id, idx, -1)}
                      title="Move up in batting/squad order"
                      className="rounded border border-[#fb8500]/30 bg-[#1a121d] px-1.5 py-0.5 text-[9px] font-black text-slate-300 hover:bg-[#3b2a3f] disabled:opacity-30"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      disabled={idx === editTeam.players.length - 1}
                      onClick={() => handleMovePlayerSlot(editTeam.id, idx, 1)}
                      title="Move down in batting/squad order"
                      className="rounded border border-[#fb8500]/30 bg-[#1a121d] px-1.5 py-0.5 text-[9px] font-black text-slate-300 hover:bg-[#3b2a3f] disabled:opacity-30"
                    >
                      ▼
                    </button>
                  </div>
                  <input
                    value={p.name}
                    onChange={(e) => handleUpdatePlayerSlot(editTeam.id, idx, 'name', e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                  />
                  <select
                    value={p.stream}
                    onChange={(e) => handleUpdatePlayerSlot(editTeam.id, idx, 'stream', e.target.value)}
                    className="w-20 rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-2 py-2 text-xs font-bold text-slate-200 outline-none"
                  >
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="TT">TT</option>
                    <option value="APM">APM</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => handleRemovePlayerSlot(editTeam.id, idx)}
                    className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-2 text-rose-400 hover:bg-rose-500/20"
                    title="Remove player"
                  >
                    <XIcon className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#fb8500]/20 pt-4">
              <button
                type="button"
                onClick={() => handleAddPlayerSlot(editTeam.id)}
                className="rounded-xl border border-[#fb8500]/40 bg-[#3b2a3f] px-4 py-2.5 text-xs font-bold text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
              >
                + Add Player Slot
              </button>

              <button
                type="button"
                onClick={handleSaveSquadChangesLive}
                className="inline-flex items-center gap-2 rounded-xl bg-[#fb8500] px-5 py-2.5 text-xs font-black text-slate-950 shadow-lg shadow-[#fb8500]/20 transition hover:bg-[#ffb703]"
              >
                <CheckIcon className="h-4 w-4" />
                Save Changes & Reflect Live
              </button>
            </div>

            {squadSavedBanner && (
              <div className="rounded-xl border border-[#ffb703]/45 bg-[#3b2a3f] px-3.5 py-2.5 text-xs font-black text-[#ffb703]">
                ✅ {squadSavedBanner}
              </div>
            )}
          </div>
        )}

        {adminSubTab === 'links' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#fb8500]/35 bg-gradient-to-br from-[#fb8500]/15 via-[#241928] to-[#241928] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-black text-white">
                    <WifiIcon className="h-4 w-4 text-[#fb8500]" />
                    Automatic Multi-Device Live Score Sync
                  </h3>
                  <p className="mt-1 text-xs text-slate-300">
                    All phones opening your website connect automatically to the live room (<code className="text-[#ffb703]">{MASTER_LIVE_PEER_ID}</code>) so scores update in real time without extra link parameters.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startLiveBroadcast}
                  className="rounded-xl bg-[#fb8500] px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-[#ffb703]"
                >
                  {peerStatus === 'broadcasting' ? 'Sync / Claim Live Host' : 'Re-Sync Live Channel'}
                </button>
              </div>
              <div className="mt-3 rounded-xl border border-[#fb8500]/35 bg-[#1a121d]/90 px-3 py-2 text-xs text-[#ffb703]">
                {peerStatus === 'broadcasting' ? (
                  <>
                    ✅ <strong>Master Live Broadcaster Active!</strong> Channel: <code className="font-mono font-bold text-white">{livePeerId}</code> • Viewers online: <strong>{connectedViewersCount}</strong>
                  </>
                ) : peerStatus === 'connected' ? (
                  <>
                    ✅ <strong>Connected to Live Relay Mesh!</strong> Your score updates automatically relay to all devices.
                  </>
                ) : (
                  <>
                    🔄 <strong>Connecting to Live Sync Network...</strong> Make sure both devices are online.
                  </>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4 sm:p-5">
              <h3 className="text-sm font-black text-white">Hosted Website URL</h3>
              <p className="mt-1 text-xs text-slate-400">
                Your Vercel / hosted URL is detected automatically (or paste your custom domain below).
              </p>
              <input
                value={shareBaseUrl}
                onChange={(e) => setShareBaseUrl(e.target.value)}
                placeholder="https://gcetts-cricket.vercel.app"
                className="mt-3 w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3.5 py-2.5 font-mono text-xs text-[#ffb703] outline-none focus:border-[#fb8500]"
              />
            </div>

            {[
              {
                key: 'pub-scorecard',
                title: '1. Public Scorecard Link (Admin Hidden)',
                desc: 'Share on college WhatsApp groups. Opens directly on the Full Scorecard in read-only Spectator Mode.',
                url: publicScorecardLink,
                previewTab: 'scorecard'
              },
              {
                key: 'pub-live',
                title: '2. Public Live Stadium Link (Admin Hidden)',
                desc: 'Opens on the Live Animated Cricket Ground & Commentary with no Admin Panel tab.',
                url: publicLiveLink,
                previewTab: 'live'
              },
              {
                key: 'priv-admin',
                title: '3. Private Admin Scorer Link (For You Only)',
                desc: 'Bookmark this link on your phone to jump straight to your 6-digit PIN Admin Panel.',
                url: adminPanelLink,
                previewTab: null
              }
            ].map((item) => (
              <div key={item.key} className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4 sm:p-5">
                <h4 className="text-sm font-black text-white">{item.title}</h4>
                <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
                <div className="mt-3 overflow-x-auto rounded-xl border border-[#fb8500]/25 bg-[#1a121d] px-3 py-2.5 font-mono text-[11px] text-[#ffb703]">
                  {item.url}
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyShareLink(item.key, item.url, item.title)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#fb8500] px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-[#ffb703]"
                  >
                    {copiedKey === item.key ? <CheckIcon className="h-3.5 w-3.5" /> : <CopyIcon className="h-3.5 w-3.5" />}
                    {copiedKey === item.key ? 'Copied!' : 'Copy Link'}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`🏏 GCETTS Cricket Tournament Live!\n${item.url}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#fb8500]/40 bg-[#3b2a3f] px-3.5 py-2 text-xs font-bold text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
                  >
                    <Share2Icon className="h-3.5 w-3.5" /> Share on WhatsApp
                  </a>
                  {item.previewTab && (
                    <button
                      type="button"
                      onClick={() => openPublicPreview(item.previewTab)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#fb8500]/30 bg-[#1a121d] px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-[#3b2a3f]"
                    >
                      <EyeIcon className="h-3.5 w-3.5" /> Test Public View
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {adminSubTab === 'settings' && (
          <div className="space-y-4">
            <form
              onSubmit={handleSaveNewAdminPin}
              className="rounded-2xl border border-[#fb8500]/35 bg-[#241928] p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black text-white">Change 6-Digit Admin PIN</h3>
                <span className="rounded-full border border-[#fb8500]/35 bg-[#1a121d] px-3 py-1 font-mono text-[11px] font-bold text-[#ffb703]">
                  Active PIN: {adminPin}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-400">
                Your custom PIN is saved permanently in <code className="text-slate-300">localStorage</code> on this browser/device and will persist across page reloads.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-300">
                    New 6-Digit PIN *
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={newPinInput}
                    onChange={(e) => {
                      setNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setPinUpdateError('');
                      setPinUpdateBanner('');
                    }}
                    placeholder="Enter 6 digits"
                    className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3.5 py-2.5 font-mono text-sm tracking-widest text-white outline-none focus:border-[#fb8500]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-300">
                    Confirm New 6-Digit PIN *
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    value={confirmNewPinInput}
                    onChange={(e) => {
                      setConfirmNewPinInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setPinUpdateError('');
                      setPinUpdateBanner('');
                    }}
                    placeholder="Re-enter 6 digits"
                    className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3.5 py-2.5 font-mono text-sm tracking-widest text-white outline-none focus:border-[#fb8500]"
                  />
                </div>
              </div>

              {pinUpdateError && (
                <div className="mt-3 rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-bold text-rose-300">
                  ⚠️ {pinUpdateError}
                </div>
              )}

              {pinUpdateBanner && (
                <div className="mt-3 rounded-xl border border-[#ffb703]/50 bg-[#3b2a3f] px-3.5 py-2.5 text-xs font-black text-[#ffb703]">
                  ✅ {pinUpdateBanner}
                </div>
              )}

              <button
                type="submit"
                className="mt-4 rounded-xl bg-[#fb8500] px-5 py-2.5 text-xs font-black text-slate-950 transition hover:bg-[#ffb703]"
              >
                Save & Lock In New 6-Digit PIN
              </button>
            </form>

            <div className="rounded-2xl border border-[#fb8500]/25 bg-[#241928] p-4 sm:p-5">
              <h3 className="text-sm font-black text-white">Official College Crest / Custom Logo</h3>
              <p className="mt-1 text-xs text-slate-400">
                The GCETTS crest is active in the top-left corner. You may also upload a custom image or paste a URL.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#fb8500]/35 bg-[#3b2a3f] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#fb8500] hover:text-slate-950">
                  <UploadIcon className="h-4 w-4" /> Upload Image
                  <input type="file" accept="image/*" onChange={handleLogoFileUpload} className="hidden" />
                </label>
                <input
                  value={logoUrlDraft}
                  onChange={(e) => setLogoUrlDraft(e.target.value)}
                  placeholder="Or paste logo URL..."
                  className="min-w-[200px] flex-1 rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2 text-xs text-white outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setCustomLogoUrl(logoUrlDraft.trim());
                    showToast('Logo URL applied!', 'success');
                  }}
                  className="rounded-xl bg-[#fb8500] px-3.5 py-2 text-xs font-black text-slate-950"
                >
                  Apply
                </button>
                {customLogoUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomLogoUrl('');
                      setLogoUrlDraft('');
                      showToast('Restored official GCETTS crest.', 'info');
                    }}
                    className="rounded-xl border border-[#fb8500]/30 bg-[#1a121d] px-3.5 py-2 text-xs font-bold text-slate-300"
                  >
                    Restore Crest
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4 sm:p-5">
              <h3 className="text-sm font-black text-rose-400">Reset Tournament Data</h3>
              <p className="mt-1 text-xs text-slate-400">
                Clears match history, resets live scores, and restores official Teams A-E squads (keeps your saved Admin PIN).
              </p>
              <button
                type="button"
                onClick={() => setConfirmResetModal(true)}
                className="mt-3 rounded-xl border border-rose-500/50 bg-rose-600/20 px-4 py-2 text-xs font-black text-rose-300 hover:bg-rose-600/30"
              >
                Reset Match & Squads
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const navItems = useMemo(() => {
    const base = [
      { id: 'live', label: 'Live', icon: RadioIcon },
      { id: 'scorecard', label: 'Scorecard', icon: ClipboardListIcon },
      { id: 'teams', label: 'Table', icon: TrophyIcon },
      { id: 'history', label: 'History', icon: ClipboardListIcon }
    ];
    if (!isPublicViewOnly) {
      base.push({ id: 'admin', label: 'Admin', icon: ShieldCheckIcon });
    }
    return base;
  }, [isPublicViewOnly]);

  const selectedPlayerMeta = selectedPlayerName ? findPlayerMetadata(selectedPlayerName) : null;
  const selectedPlayerStats = selectedPlayerName ? getAggregatedPlayerStats(selectedPlayerName) : null;
  const selectedPlayerOfficialAwards = selectedPlayerName
    ? playerAwards[normalizePlayerName(selectedPlayerName)] || []
    : [];

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden font-sans transition-colors duration-200 ${
        isLightTheme
          ? 'gcetts-light-theme bg-[#FFEDB9] text-[#241610] selection:bg-[#FF7E7E]/40'
          : 'bg-[#1a121d] text-slate-100 selection:bg-[#fb8500]/30'
      }`}
    >
      <style>{`
        @keyframes gcettsBatSwing {
          0%, 100% { transform: rotate(0deg); }
          35% { transform: rotate(-32deg); }
          65% { transform: rotate(28deg); }
        }
        @keyframes gcettsBowlArm {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-165deg); }
        }
        @keyframes gcettsCrowdBounce {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-4px); }
        }
        @keyframes gcettsBallArcFour {
          0% { transform: translate(0px, 0px) scale(1); opacity: 1; }
          60% { transform: translate(115px, -38px) scale(1.1); opacity: 1; }
          100% { transform: translate(230px, -65px) scale(0.95); opacity: 0; }
        }
        @keyframes gcettsBallArcSix {
          0% { transform: translate(0px, 0px) scale(1); opacity: 1; }
          45% { transform: translate(135px, -110px) scale(1.55); opacity: 1; }
          100% { transform: translate(275px, -145px) scale(0.8); opacity: 0; }
        }
        @keyframes gcettsPopIn {
          0% { transform: scale(0.7) translateY(14px); opacity: 0; }
          65% { transform: scale(1.03) translateY(-2px); opacity: 1; }
          100% { transform: scale(1) translateY(0px); opacity: 1; }
        }
        @keyframes gcettsToastBar {
          0% { width: 100%; }
          100% { width: 0%; }
        }
        @keyframes gcettsBailsFly {
          0% { transform: translate(0, 0) rotate(0deg); opacity: 1; }
          100% { transform: translate(16px, -22px) rotate(145deg); opacity: 0; }
        }
        @keyframes crexCharFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        @keyframes crexBatHit {
          0%, 100% { transform: rotate(0deg); }
          45% { transform: rotate(-42deg); }
          75% { transform: rotate(34deg); }
        }
        @keyframes crexBowlSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(-360deg); }
        }
        @keyframes crexCelebrateJump {
          0%, 100% { transform: translateY(0px) scale(1); }
          50% { transform: translateY(-10px) scale(1.03); }
        }
        @keyframes crexSubtleFloat {
          0% { transform: translateY(6px) scale(0.92); opacity: 0; }
          20% { transform: translateY(0px) scale(1); opacity: 1; }
          85% { transform: translateY(0px) scale(1); opacity: 1; }
          100% { transform: translateY(-4px) scale(0.95); opacity: 0; }
        }

        .gcetts-bat-swing { animation: gcettsBatSwing 0.85s ease-in-out infinite; transform-origin: 400px 206px; }
        .gcetts-bowl-arm { animation: gcettsBowlArm 1.15s ease-in-out infinite; transform-origin: 416px 256px; }
        .gcetts-crowd-cheer { animation: gcettsCrowdBounce 0.45s ease-in-out infinite; }
        .gcetts-ball-four { animation: gcettsBallArcFour 1.2s ease-out infinite; }
        .gcetts-ball-six { animation: gcettsBallArcSix 1.3s ease-out infinite; }
        .gcetts-pop-banner { animation: gcettsPopIn 0.34s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .gcetts-toast-progress { animation: gcettsToastBar 2.2s linear forwards; }
        .gcetts-bails-fly { animation: gcettsBailsFly 0.8s ease-out infinite; }

        .crex-float { animation: crexCharFloat 2.4s ease-in-out infinite; }
        .crex-bat-anim { animation: crexBatHit 1.2s ease-in-out infinite; transform-origin: 112px 116px; }
        .crex-bowl-anim { animation: crexBowlSpin 1.1s linear infinite; transform-origin: 114px 104px; }
        .crex-celebrate-anim { animation: crexCelebrateJump 0.85s ease-in-out infinite; }
        .crex-subtle-pop { animation: crexSubtleFloat 1.9s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

        /* LIGHT MODE PALETTE (#FFEDB9, #FFCB56, #FFA259, #FF7E7E) + HIGH CONTRAST */
        .gcetts-light-theme section,
        .gcetts-light-theme .bg-\\[\\#241928\\] {
          background-color: #fff6db !important;
          background-image: none !important;
          border-color: #FFA259 !important;
          color: #241610 !important;
        }
        .gcetts-light-theme .bg-\\[\\#1a121d\\],
        .gcetts-light-theme .bg-\\[\\#1a121d\\]\\/95,
        .gcetts-light-theme .bg-\\[\\#1a121d\\]\\/90,
        .gcetts-light-theme .bg-\\[\\#1a121d\\]\\/80,
        .gcetts-light-theme .bg-\\[\\#1a121d\\]\\/70,
        .gcetts-light-theme .bg-\\[\\#1a121d\\]\\/60,
        .gcetts-light-theme .bg-\\[\\#1a121d\\]\\/40 {
          background-color: #FFEDB9 !important;
          border-color: #FFA259 !important;
          color: #241610 !important;
        }
        .gcetts-light-theme .bg-\\[\\#3b2a3f\\],
        .gcetts-light-theme .bg-\\[\\#3b2a3f\\]\\/80,
        .gcetts-light-theme .bg-\\[\\#3b2a3f\\]\\/70,
        .gcetts-light-theme .bg-\\[\\#3b2a3f\\]\\/50 {
          background-color: #FFCB56 !important;
          border-color: #FFA259 !important;
          color: #241610 !important;
        }
        .gcetts-light-theme .bg-\\[\\#fb8500\\]\\/20,
        .gcetts-light-theme .bg-\\[\\#fb8500\\]\\/15,
        .gcetts-light-theme .bg-\\[\\#fb8500\\]\\/10,
        .gcetts-light-theme .bg-\\[\\#ffb703\\]\\/20,
        .gcetts-light-theme .bg-\\[\\#ffb703\\]\\/15 {
          background-color: #FFCB56 !important;
          border-color: #FFA259 !important;
          color: #241610 !important;
        }
        .gcetts-light-theme .bg-\\[\\#fb8500\\] {
          background-color: #FFA259 !important;
          color: #241610 !important;
        }
        .gcetts-light-theme .bg-\\[\\#ffb703\\] {
          background-color: #FFCB56 !important;
          color: #241610 !important;
        }
        .gcetts-light-theme .bg-rose-600 {
          background-color: #FF7E7E !important;
          color: #241610 !important;
        }
        .gcetts-light-theme .text-white,
        .gcetts-light-theme .text-slate-100,
        .gcetts-light-theme .text-slate-200 {
          color: #241610 !important;
        }
        .gcetts-light-theme .text-slate-300,
        .gcetts-light-theme .text-slate-400,
        .gcetts-light-theme .text-slate-500 {
          color: #6b4228 !important;
        }
        .gcetts-light-theme .text-\\[\\#fb8500\\] {
          color: #9a3412 !important;
        }
        .gcetts-light-theme .text-\\[\\#ffb703\\] {
          color: #7c2d12 !important;
        }
        .gcetts-light-theme .border-\\[\\#fb8500\\]\\/30,
        .gcetts-light-theme .border-\\[\\#fb8500\\]\\/25,
        .gcetts-light-theme .border-\\[\\#fb8500\\]\\/20,
        .gcetts-light-theme .border-\\[\\#fb8500\\]\\/15,
        .gcetts-light-theme .border-\\[\\#fb8500\\]\\/40,
        .gcetts-light-theme .border-\\[\\#ffb703\\]\\/40,
        .gcetts-light-theme .border-\\[\\#ffb703\\]\\/30,
        .gcetts-light-theme .border-\\[\\#3b2a3f\\] {
          border-color: #FFA259 !important;
        }
        .gcetts-light-theme input,
        .gcetts-light-theme select {
          background-color: #ffffff !important;
          color: #241610 !important;
          border-color: #FFA259 !important;
        }
        .gcetts-light-theme .hover\\:bg-\\[\\#3b2a3f\\]:hover,
        .gcetts-light-theme .hover\\:bg-\\[\\#3b2a3f\\]\\/50:hover,
        .gcetts-light-theme .hover\\:bg-\\[\\#3b2a3f\\]\\/40:hover {
          background-color: #FFCB56 !important;
        }
      `}</style>

      {/* STICKY TOP HEADER + MOBILE-SAFE TOP NAVIGATION BAR */}
      <header
        className={`no-print sticky top-0 z-40 border-b backdrop-blur-md ${
          isLightTheme
            ? 'border-[#FFA259] bg-[#FFEDB9]/95'
            : 'border-[#fb8500]/25 bg-[#1a121d]/95'
        }`}
      >
        {previewingPublicFromAdmin && (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 text-[11px] font-black sm:px-5 ${
              isLightTheme ? 'bg-[#FF7E7E] text-[#241610]' : 'bg-[#ffb703] text-slate-950'
            }`}
          >
            <span>👁️ PUBLIC SPECTATOR PREVIEW — Admin tab is hidden from viewers</span>
            <button
              type="button"
              onClick={exitPublicPreview}
              className="rounded-lg bg-[#1a121d] px-2.5 py-1 text-[10px] font-black text-[#ffb703]"
            >
              Exit Preview
            </button>
          </div>
        )}

        <div className="mx-auto max-w-6xl px-3 py-2.5 sm:px-5">
          <div className="flex items-center justify-between gap-3">
            {/* TOP-LEFT OFFICIAL GCETTS COLLEGE CREST & TITLE */}
            <button
              type="button"
              onClick={() => setActivePage('live')}
              className="flex min-w-0 items-center gap-2.5 text-left transition hover:opacity-95 sm:gap-3"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border bg-white p-1 shadow-md sm:h-12 sm:w-12 ${
                  isLightTheme ? 'border-[#FFA259]' : 'border-[#fb8500]/50'
                }`}
              >
                {customLogoUrl ? (
                  <img
                    src={customLogoUrl}
                    alt="GCETTS College Logo"
                    className="h-full w-full object-contain"
                    onError={() => setCustomLogoUrl('')}
                  />
                ) : (
                  <OfficialGcettsCrest className="h-full w-full" />
                )}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-black tracking-tight sm:text-base">
                  GCETTS <span className={isLightTheme ? 'text-[#9a3412]' : 'text-[#fb8500]'}>CRICKET</span>
                </div>
                <div
                  className={`truncate text-[10px] font-bold uppercase tracking-wider ${
                    isLightTheme ? 'text-[#7c2d12]' : 'text-slate-400'
                  }`}
                >
                  GCETTS Cricket Tournament
                </div>
              </div>
            </button>

            {/* DESKTOP INLINE NAVIGATION */}
            <nav className="hidden items-center gap-1.5 md:flex" aria-label="Main Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePage(item.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-black transition ${
                      active
                        ? isLightTheme
                          ? 'bg-[#FFA259] text-[#241610] shadow-md'
                          : 'bg-[#fb8500] text-slate-950 shadow-lg shadow-[#fb8500]/20'
                        : isLightTheme
                        ? 'text-[#241610] hover:bg-[#FFCB56]'
                        : 'text-slate-300 hover:bg-[#3b2a3f] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* DARK / LIGHT THEME TOGGLE BUTTON AT TOP-MOST RIGHT CORNER */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {isPublicViewOnly && (
                <span
                  className={`hidden rounded-full border px-2.5 py-1 text-[10px] font-black uppercase sm:inline-block ${
                    isLightTheme
                      ? 'border-[#FFA259] bg-[#FFCB56] text-[#241610]'
                      : 'border-[#ffb703]/40 bg-[#3b2a3f] text-[#ffb703]'
                  }`}
                >
                  Public View
                </span>
              )}
              <span
                className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black sm:inline-flex ${
                  isLightTheme
                    ? 'border-[#FFA259] bg-[#FFEDB9] text-[#241610]'
                    : 'border-[#fb8500]/30 bg-[#3b2a3f] text-[#ffb703]'
                }`}
              >
                <span className={`h-1.5 w-1.5 animate-pulse rounded-full ${isLightTheme ? 'bg-[#FF7E7E]' : 'bg-[#fb8500]'}`} />
                {peerStatus === 'connected' ? 'P2P LIVE' : peerStatus === 'broadcasting' ? 'HOST LIVE' : 'AUTO SYNC'}
              </span>
              <button
                type="button"
                onClick={toggleUiTheme}
                aria-label={isLightTheme ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                title={isLightTheme ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-black transition active:scale-95 ${
                  isLightTheme
                    ? 'border-[#FFA259] bg-[#FFCB56] text-[#241610] hover:bg-[#FFA259]'
                    : 'border-[#fb8500]/40 bg-[#3b2a3f] text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950'
                }`}
              >
                {isLightTheme ? (
                  <>
                    <MoonIcon className="h-3.5 w-3.5" />
                    <span>Dark</span>
                  </>
                ) : (
                  <>
                    <SunIcon className="h-3.5 w-3.5" />
                    <span>Light</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* MOBILE STICKY TOP TAB BAR */}
          <nav
            className={`mt-2.5 grid gap-1.5 border-t pt-2.5 md:hidden ${
              isLightTheme ? 'border-[#FFA259]' : 'border-[#fb8500]/20'
            }`}
            style={{ gridTemplateColumns: `repeat(${navItems.length}, minmax(0, 1fr))` }}
            aria-label="Mobile Navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActivePage(item.id)}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[11px] font-black transition active:scale-95 ${
                    active
                      ? isLightTheme
                        ? 'bg-[#FFA259] text-[#241610] shadow-md'
                        : 'bg-[#fb8500] text-slate-950 shadow-md shadow-[#fb8500]/20'
                      : isLightTheme
                      ? 'border border-[#FFA259] bg-[#fff6db] text-[#241610]'
                      : 'border border-[#fb8500]/25 bg-[#241928]/90 text-slate-300'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT WITH SAFE-AREA BOTTOM CLEARANCE */}
      <main
        className="mx-auto max-w-6xl px-3 pt-4 sm:px-5 sm:pt-6"
        style={{ paddingBottom: 'calc(6.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        {activePage === 'live' && renderLivePage()}
        {activePage === 'scorecard' && renderScorecardPage()}
        {activePage === 'teams' && renderTeamsPage()}
        {activePage === 'history' && renderMatchHistoryPage()}
        {activePage === 'admin' && !isPublicViewOnly && renderAdminPage()}
      </main>

      {/* WICKET DISMISSAL MODAL */}
      {wicketModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 pb-16 backdrop-blur-sm"
          onClick={() => setWicketModalOpen(false)}
        >
          <div
            className={`w-full max-w-md rounded-3xl border p-5 shadow-2xl ${
              isLightTheme
                ? 'border-[#FF7E7E] bg-[#FFEDB9] text-[#241610]'
                : 'border-rose-500/40 bg-[#241928] text-white'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className={`text-base font-black ${isLightTheme ? 'text-[#9f1239]' : 'text-rose-400'}`}>
                Record Wicket
              </h3>
              <button
                type="button"
                onClick={() => setWicketModalOpen(false)}
                className="rounded-lg p-1.5 opacity-75 hover:opacity-100"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold opacity-80">Dismissal Type</label>
                <select
                  value={wicketType}
                  onChange={(e) => setWicketType(e.target.value)}
                  className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 font-bold text-white outline-none"
                >
                  {['Caught', 'Bowled', 'LBW', 'Run Out', 'Stumped'].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-bold opacity-80">Who is Out?</label>
                <select
                  value={wicketOutPlayer}
                  onChange={(e) => setWicketOutPlayer(e.target.value)}
                  className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 font-bold text-white outline-none"
                >
                  <option value="striker">Striker ({currentInnings.striker || 'Current'})</option>
                  {currentInnings.nonStriker && (
                    <option value="nonStriker">Non-Striker ({currentInnings.nonStriker})</option>
                  )}
                </select>
              </div>

              {['Caught', 'Run Out', 'Stumped'].includes(wicketType) && (
                <div>
                  <label className="mb-1 block font-bold opacity-80">Fielder / Keeper Name</label>
                  <select
                    value={wicketFielder}
                    onChange={(e) => setWicketFielder(e.target.value)}
                    className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 font-bold text-white outline-none"
                  >
                    <option value="">-- Optional: Select Fielder --</option>
                    {bowlingTeam.players.map((p, idx) => (
                      <option key={`${p.name}-${idx}`} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block font-bold opacity-80">New Batter Coming In</label>
                <select
                  value={nextBatterInput}
                  onChange={(e) => setNextBatterInput(e.target.value)}
                  className="w-full rounded-xl border border-[#fb8500]/35 bg-[#1a121d] px-3 py-2.5 font-bold text-white outline-none"
                >
                  <option value="">-- Select Next Batter --</option>
                  {battingTeam.players
                    .filter((p) => {
                      const norm = normalizePlayerName(p.name);
                      const isAlreadyOut = Boolean(currentInnings.batters?.[p.name]?.isOut);
                      const isCurrentCrease =
                        norm === normalizePlayerName(currentInnings.striker) ||
                        norm === normalizePlayerName(currentInnings.nonStriker);
                      return !isAlreadyOut && !isCurrentCrease;
                    })
                    .map((p, idx) => (
                      <option key={`${p.name}-${idx}`} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setWicketModalOpen(false)}
                className="flex-1 rounded-xl border border-[#fb8500]/30 bg-[#3b2a3f] py-2.5 text-xs font-bold text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  recordBall({
                    runs: 0,
                    isWicket: true,
                    dismissalKind: wicketType,
                    fielder: wicketFielder.trim(),
                    outSlot: wicketOutPlayer,
                    newBatter: nextBatterInput.trim()
                  });
                  setWicketModalOpen(false);
                  setWicketFielder('');
                  setNextBatterInput('');
                }}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-black text-white hover:bg-rose-500"
              >
                Confirm OUT!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESET CURRENT MATCH ONLY MODAL */}
      {showStartMatchConfirmModal && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/80 p-4" onClick={() => setShowStartMatchConfirmModal(false)}>
          <div className="w-full max-w-md rounded-2xl border border-[#fb8500]/40 bg-[#241928] p-5 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 text-[10px] font-black uppercase tracking-[0.2em] text-[#ffb703]">Confirm new match</div>
            <h3 className="text-xl font-black text-white">Choose match number</h3>
            <p className="mt-2 text-sm text-slate-300">
              Select the match number you want to assign. The current match will be saved automatically before the new match is created.
            </p>
            <label className="mt-4 block text-xs font-bold text-slate-300">Match number
              <select value={selectedMatchNumber || String(nextMatchNumber)} onChange={(e) => setSelectedMatchNumber(e.target.value)} className="mt-1.5 w-full rounded-xl border border-[#fb8500]/40 bg-[#1a121d] px-3 py-3 text-sm font-black text-white outline-none focus:border-[#ffb703]">
                {Array.from({ length: Math.max(10, nextMatchNumber + 10) }, (_, index) => index + 1)
                  .map((number) => <option key={number} value={String(number)}>Match {number}</option>)}
              </select>
            </label>
            <div className="mt-4 rounded-xl border border-[#fb8500]/25 bg-[#1a121d] p-3 text-xs text-slate-300">
              <div><strong className="text-white">Match:</strong> Match {selectedMatchNumber || nextMatchNumber}</div>
              <div className="mt-1"><strong className="text-white">Teams:</strong> {teams.find((t) => t.id === setupTeam1)?.name || setupTeam1} vs {teams.find((t) => t.id === setupTeam2)?.name || setupTeam2}</div>
              <div className="mt-1"><strong className="text-white">Overs:</strong> {Number(setupOvers) || 8}</div>
            </div>
            <div className="mt-5 flex flex-wrap justify-end gap-2">
              <button type="button" onClick={() => setShowStartMatchConfirmModal(false)} className="rounded-xl border border-slate-500/40 px-4 py-2.5 text-xs font-black text-slate-300 hover:bg-white/5">Cancel</button>
              <button type="button" onClick={handleConfirmStartNewMatch} className="rounded-xl bg-[#fb8500] px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-[#ffb703]">Save Previous & Start Match {selectedMatchNumber || nextMatchNumber}</button>
            </div>
          </div>
        </div>
      )}

      {confirmMatchResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setConfirmMatchResetModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-[#fb8500]/45 bg-[#241928] p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-[#ffb703]">Reset Current Match?</h3>
            <p className="mt-2 text-xs text-slate-300">
              {(match?.rollbackSnapshot?.previousMatch || history.some((item) => item?.id !== match?.id && item?.status === 'completed'))
                ? 'This will cancel the newly started match and restore the most recently completed match, including its score and scorecard. The cancelled match will not be added to history. Your Teams A-E squads and saved 6-digit Admin PIN will stay intact.'
                : 'This will reset only the current match back to 0/0 (0.0 ov). Previously saved match scorecards and history will remain untouched. Your Teams A-E squads and saved 6-digit Admin PIN will stay intact.'}
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmMatchResetModal(false)}
                className="flex-1 rounded-xl border border-[#fb8500]/30 bg-[#3b2a3f] py-2.5 text-xs font-bold text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetCurrentMatchOnly}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-black text-white hover:bg-rose-500"
              >
                {(match?.rollbackSnapshot?.previousMatch || history.some((item) => item?.id !== match?.id && item?.status === 'completed'))
                  ? 'Cancel New Match & Restore Previous'
                  : 'Yes, Reset Current Match'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL RESET CONFIRMATION MODAL */}
      {confirmResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setConfirmResetModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-rose-500/40 bg-[#241928] p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-rose-400">Reset Match & Squads?</h3>
            <p className="mt-2 text-xs text-slate-300">
              This clears current scores, Scorecard, and Points Table history and restores the official GCETTS Teams A-E squads. Your saved 6-digit Admin PIN will remain intact.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetModal(false)}
                className="flex-1 rounded-xl border border-[#fb8500]/30 bg-[#3b2a3f] py-2.5 text-xs font-bold text-slate-200"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setTeams(cloneOfficialTeams());
                  setMatch(createInitialMatch('A', 'B', 8));
                  setHistory([]);
                  setPlayerAwards({});
                  setScorecardInningsIdx(0);
                  setConfirmResetModal(false);
                  showToast('Match, Scorecard, Points Table & squads reset cleanly!', 'success');
                }}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-black text-white hover:bg-rose-500"
              >
                Yes, Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREX-INSPIRED ANIMATED PLAYER PROFILE MODAL */}
      {selectedPlayerName && (
        <PlayerProfileModal
          playerName={selectedPlayerName}
          team={selectedPlayerMeta?.team}
          jerseyNumber={selectedPlayerMeta?.jerseyNumber}
          stream={selectedPlayerMeta?.stream}
          stats={selectedPlayerStats}
          officialAwards={selectedPlayerOfficialAwards}
          isAdminUnlocked={isAdminUnlocked && !isPublicViewOnly}
          onToggleOfficialAward={handleToggleOfficialAward}
          onClose={() => setSelectedPlayerName('')}
          isLightTheme={isLightTheme}
        />
      )}

      {/* TOP-RIGHT TOAST NOTIFICATION */}
      {toast && (
        <div className="pointer-events-none fixed right-3 top-28 z-50 max-w-xs sm:right-5 sm:top-20">
          <div
            className={`rounded-2xl border px-4 py-2.5 text-xs font-black shadow-2xl ${
              isLightTheme
                ? 'border-[#FFA259] bg-[#FFEDB9]/95 text-[#241610]'
                : toast.type === 'error'
                ? 'border-rose-400/50 bg-[#1a121d]/95 text-rose-300'
                : 'border-[#ffb703]/50 bg-[#1a121d]/95 text-[#ffb703]'
            }`}
          >
            {toast.msg}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <TournamentErrorBoundary>
      <GcettsTournamentApp />
    </TournamentErrorBoundary>
  );
}
