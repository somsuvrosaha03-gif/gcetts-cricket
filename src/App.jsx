import React, { useState, useEffect, useMemo, useRef } from 'react';

// ============================================================================
// STORAGE & LIVE BROADCAST CONSTANTS
// ============================================================================
const PIN_STORAGE_KEY = 'gcetts_admin_pin_v1';
const STATE_STORAGE_KEY = 'gcetts_tournament_state_v2';
const LOGO_STORAGE_KEY = 'gcetts_custom_logo_v1';
const DEFAULT_ADMIN_PIN = '123456';
const MASTER_PEER_ROOM_ID = 'gcetts-serampore-live-master-v1';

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
        <div className="flex min-h-screen items-center justify-center bg-slate-950 p-6 text-slate-100">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-slate-900 p-6 text-center shadow-2xl">
            <h2 className="text-lg font-black text-rose-400">Display Recovery Mode</h2>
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

const PrinterIcon = ({ className }) => (
  <IconBase className={className}>
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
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
      return directPin;
    }
    const rawState = localStorage.getItem(STATE_STORAGE_KEY);
    if (rawState) {
      const parsed = JSON.parse(rawState);
      if (parsed?.adminPin && /^\d{6}$/.test(parsed.adminPin)) {
        localStorage.setItem(PIN_STORAGE_KEY, parsed.adminPin);
        return parsed.adminPin;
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
    if (typeof window === 'undefined') return true;
    const href = window.location.href || '';
    const origin = window.location.origin || '';
    if (
      href.startsWith('about:') ||
      href.startsWith('blob:') ||
      href.startsWith('data:') ||
      origin === 'null'
    ) {
      return true;
    }
  } catch (e) {
    return true;
  }
  return false;
}

function loadPeerJsScript() {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || isSandboxedEnvironment()) {
      resolve(null);
      return;
    }
    if (window.Peer) {
      resolve(window.Peer);
      return;
    }
    const existing = document.getElementById('gcetts-peerjs-cdn');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.Peer || null));
      existing.addEventListener('error', () => resolve(null));
      return;
    }
    const script = document.createElement('script');
    script.id = 'gcetts-peerjs-cdn';
    script.src = 'https://unpkg.com/peerjs@1.5.2/dist/peerjs.min.js';
    script.async = true;
    script.onload = () => resolve(window.Peer || null);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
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
    color: '#ffb703',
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
    color: '#fb8500',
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
    color: '#ffb703',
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
// PRE-LOADED OFFICIAL MATCH SHEET: TEAM A vs TEAM C (2026-12-02)
// ============================================================================
function createDec2OfficialMatch() {
  return {
    id: 'M-2026-12-02-AC',
    title: 'GCETTS Cricket 1st Year • Team A vs Team C',
    date: '2026-12-02',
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
        legalBalls: 45, // 7.3 overs
        extras: { wd: 2, nb: 3, b: 0, lb: 0 },
        striker: 'SUDIP CHOWDHURY',
        nonStriker: 'SUVODIP MAHATA',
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
          'SADIKUL HOQUE': { balls: 12, runs: 11, wickets: 0, dots: 4 },
          'ABHIRUP LAYEK': { balls: 12, runs: 12, wickets: 4, dots: 6 },
          'RUPAM PAL': { balls: 6, runs: 10, wickets: 0, dots: 1 },
          'SUBHENDU JANA': { balls: 9, runs: 14, wickets: 1, dots: 2 },
          'SAYAN MANDAL': { balls: 6, runs: 6, wickets: 2, dots: 3 }
        },
        fow: [
          { wicketNum: 1, player: 'SOURAV DAS', score: 13, overs: '2.0' },
          { wicketNum: 2, player: 'SUJIT GHOSH', score: 46, overs: '5.3' },
          { wicketNum: 3, player: 'ULHAS MONDAL', score: 46, overs: '5.5' },
          { wicketNum: 4, player: 'ARINDAM MALAKAR', score: 46, overs: '6.0' },
          { wicketNum: 5, player: 'SOMNATH HALDER', score: 47, overs: '6.2' },
          { wicketNum: 6, player: 'SANTOSH KAMILA', score: 52, overs: '7.0' },
          { wicketNum: 7, player: 'REDDHI BANDOPADHYAY', score: 53, overs: '7.3' }
        ],
        currentOverBalls: ['0', '1', 'W'],
        ballHistory: [],
        commentary: [
          {
            id: 101,
            over: '7.3',
            label: 'W',
            text: 'WICKET! REDDHI BANDOPADHYAY c - b SUBHENDU JANA! Team A finish at 53/7 (7.3 ov).'
          }
        ]
      },
      {
        battingTeamId: 'C',
        bowlingTeamId: 'A',
        runs: 55,
        wickets: 6,
        legalBalls: 47, // 7.5 overs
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
          'ABHIRUP LAYEK': { runs: 0, balls: 1, fours: 0, sixes: 0, isOut: true, dismissal: 'c SUDIP CHOWDHURY b ULHAS MONDAL' },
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
          { wicketNum: 1, player: 'ABHIRUP LAYEK', score: 2, overs: '0.1' },
          { wicketNum: 2, player: 'SADIKUL HOQUE', score: 6, overs: '0.3' },
          { wicketNum: 3, player: 'SAGUN KUMAR SAREN', score: 6, overs: '0.5' },
          { wicketNum: 4, player: 'SAYAN MANDAL', score: 17, overs: '3.4' },
          { wicketNum: 5, player: 'RUPAM PAL', score: 19, overs: '4.0' },
          { wicketNum: 6, player: 'SUBHENDU JANA', score: 40, overs: '6.3' }
        ],
        currentOverBalls: ['1', '4', '0', '4', '2'],
        ballHistory: [],
        commentary: [
          {
            id: 201,
            over: '7.5',
            label: '4',
            text: 'WINNING RUNS! JNANENDRA MOHON MAITY (18*) & SAYAN MONDAL (8*) seal a 2-wicket victory for Team C (55/6)!'
          }
        ]
      }
    ]
  };
}

// ============================================================================
// REALISTIC AMPHITHEATER CRICKET STADIUM WITH FULL-SCREEN BROADCAST MODE
// ============================================================================
const CricketStadium = ({
  striker,
  nonStriker,
  bowler,
  strikerStats,
  nonStrikerStats,
  bowlerStats,
  scoreSummary,
  oversSummary,
  battingColor = '#fb8500',
  bowlingColor = '#ffb703',
  activePopup,
  battingTeamName,
  bowlingTeamName,
  isLightTheme = false
}) => {
  const [isFullScreen, setIsFullScreen] = useState(false);
  const stadiumContainerRef = useRef(null);

  const isFour = activePopup?.type === 'FOUR';
  const isSix = activePopup?.type === 'SIX';
  const isWicket = activePopup?.type === 'WICKET';
  const isDot = activePopup?.type === 'DOT';
  const isRuns = activePopup?.type === 'RUNS';
  const isExtra = activePopup?.type === 'EXTRA';
  const isExcited = isFour || isSix || isWicket;

  const toggleFullScreen = async () => {
    const nextState = !isFullScreen;
    setIsFullScreen(nextState);
    try {
      if (nextState && stadiumContainerRef.current?.requestFullscreen && !document.fullscreenElement) {
        await stadiumContainerRef.current.requestFullscreen();
      } else if (!nextState && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch (err) {
      // Fallback CSS fixed full-viewport overlay handles Safari/iOS seamlessly
    }
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullScreen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && isFullScreen) {
        setIsFullScreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFullScreen]);

  const spectators = useMemo(() => {
    const palette = ['#fb8500', '#ffb703', '#ffffff', '#fb8500', '#ffb703', '#f8fafc'];
    const items = [];
    const tiers = [
      { rx: 378, ry: 205, count: 72, r: 3.2 },
      { rx: 356, ry: 193, count: 66, r: 3.1 },
      { rx: 330, ry: 178, count: 60, r: 3.0 },
      { rx: 308, ry: 165, count: 54, r: 2.9 }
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
        const hasFlag = (i + tIdx) % 10 === 0;
        items.push({ id: `${tIdx}-${i}`, x, y, r: tier.r, color, hasFlag });
      }
    });
    return items;
  }, []);

  const fielders = [
    { x: 255, y: 185 }, { x: 545, y: 188 },
    { x: 225, y: 265 }, { x: 575, y: 265 },
    { x: 305, y: 328 }, { x: 495, y: 328 },
    { x: 332, y: 150 }, { x: 472, y: 150 },
    { x: 400, y: 122 }
  ];

  const getPopupStyle = () => {
    if (isSix) {
      return {
        ring: 'border-[#ffb703] shadow-[0_0_50px_rgba(255,183,3,0.45)]',
        topBar: 'from-[#fb8500] via-[#ffb703] to-[#fb8500]',
        pill: 'bg-[#ffb703] text-slate-950',
        badge: 'GCETTS MAXIMUM',
        headline: '6 RUNS • SIX!',
        headlineColor: 'text-[#ffb703]'
      };
    }
    if (isFour) {
      return {
        ring: 'border-[#fb8500] shadow-[0_0_50px_rgba(251,133,0,0.45)]',
        topBar: 'from-[#ffb703] via-[#fb8500] to-[#ffb703]',
        pill: 'bg-[#fb8500] text-slate-950',
        badge: 'GCETTS BOUNDARY',
        headline: '4 RUNS • FOUR!',
        headlineColor: 'text-[#fb8500]'
      };
    }
    if (isWicket) {
      return {
        ring: 'border-[#fb8500] shadow-[0_0_50px_rgba(251,133,0,0.5)]',
        topBar: 'from-[#fb8500] to-[#ffb703]',
        pill: 'bg-[#fb8500] text-slate-950',
        badge: 'DISMISSAL ALERT',
        headline: 'OUT! WICKET!',
        headlineColor: 'text-[#ffb703]'
      };
    }
    if (isDot) {
      return {
        ring: 'border-[#ffb703]/50 shadow-2xl',
        topBar: 'from-[#fb8500]/60 to-[#ffb703]/60',
        pill: 'bg-slate-800 text-[#ffb703] border border-[#ffb703]/40',
        badge: 'GOOD DELIVERY',
        headline: '0 • DOT BALL',
        headlineColor: 'text-white'
      };
    }
    if (isExtra) {
      return {
        ring: 'border-[#ffb703]/70 shadow-2xl',
        topBar: 'from-[#ffb703] to-[#fb8500]',
        pill: 'bg-[#ffb703]/20 text-[#ffb703] border border-[#ffb703]/50',
        badge: 'EXTRA DELIVERY',
        headline: activePopup?.headline || 'EXTRA +1',
        headlineColor: 'text-[#ffb703]'
      };
    }
    return {
      ring: 'border-[#fb8500]/70 shadow-2xl',
      topBar: 'from-[#fb8500] to-[#ffb703]',
      pill: 'bg-[#fb8500]/20 text-[#ffb703] border border-[#fb8500]/50',
      badge: 'RUNNING BETWEEN WICKETS',
      headline: activePopup?.headline || 'RUNS SCORED',
      headlineColor: 'text-white'
    };
  };

  const popupUi = activePopup ? getPopupStyle() : null;

  return (
    <div
      ref={stadiumContainerRef}
      style={
        isFullScreen
          ? {
              height: '100dvh',
              width: '100vw',
              paddingTop: 'env(safe-area-inset-top, 0px)',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
              paddingLeft: 'env(safe-area-inset-left, 0px)',
              paddingRight: 'env(safe-area-inset-right, 0px)'
            }
          : undefined
      }
      className={
        isFullScreen
          ? 'fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-slate-950'
          : 'relative w-full overflow-hidden rounded-2xl border border-[#fb8500]/35 bg-slate-950 shadow-2xl'
      }
    >
      {/* NORMAL VIEW STADIUM HEADER */}
      {!isFullScreen && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/95 px-3 py-2 text-[10px] sm:px-3.5 sm:text-[11px]">
          <div className="flex items-center gap-1.5 font-bold text-slate-200">
            <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-[#fb8500]" />
            <span>GCETTS MAIN GROUND</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-1.5 font-bold text-[#ffb703] sm:flex">
              <span>{battingTeamName} (BAT)</span>
              <span className="text-slate-500">vs</span>
              <span className="text-[#fb8500]">{bowlingTeamName} (BOWL)</span>
            </div>

            <button
              type="button"
              onClick={toggleFullScreen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#ffb703]/50 bg-[#fb8500]/20 px-2.5 py-1 text-[10px] font-black uppercase text-[#ffb703] transition hover:bg-[#fb8500] hover:text-slate-950"
            >
              <MaximizeIcon className="h-3.5 w-3.5" />
              <span>Full Screen</span>
            </button>
          </div>
        </div>
      )}

      {/* CRICKET STADIUM FIELD & CROWD GALLERY VIEW */}
      <div
        className={`relative flex select-none items-center justify-center ${
          isLightTheme ? 'bg-[#e6eef8]' : 'bg-slate-950'
        } ${
          isFullScreen ? 'h-full w-full flex-1' : 'aspect-[16/9] w-full'
        }`}
      >
        <svg
          viewBox="0 0 800 450"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <radialGradient id="stadiumNightSky" cx="50%" cy="45%" r="65%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="65%" stopColor="#0f172a" />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
            <linearGradient id="stadiumMorningSky" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef3c7" />
              <stop offset="45%" stopColor="#bae6fd" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </linearGradient>
            <linearGradient id="morningSunlightBeam" x1="0%" y1="0%" x2="85%" y2="95%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.48" />
              <stop offset="50%" stopColor="#fef9c3" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="turfGlow" cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor={isLightTheme ? '#4ade80' : '#22c55e'} />
              <stop offset="62%" stopColor={isLightTheme ? '#22c55e' : '#15803d'} />
              <stop offset="100%" stopColor={isLightTheme ? '#16a34a' : '#14532d'} />
            </radialGradient>
            <radialGradient id="floodHalo" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffb703" stopOpacity="0.88" />
              <stop offset="45%" stopColor="#fb8500" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#fb8500" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pitchClay" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#e7d3ad" />
              <stop offset="50%" stopColor="#d6ba8a" />
              <stop offset="100%" stopColor="#c5a470" />
            </linearGradient>
            <clipPath id="groundClip">
              <ellipse cx="400" cy="232" rx="264" ry="140" />
            </clipPath>
          </defs>

          <rect x="0" y="0" width="800" height="450" fill={isLightTheme ? 'url(#stadiumMorningSky)' : 'url(#stadiumNightSky)'} />
          <ellipse cx="400" cy="232" rx="394" ry="215" fill={isLightTheme ? '#5b4461' : '#1e293b'} stroke={isLightTheme ? '#3b2a3f' : '#334155'} strokeWidth="3" />
          <ellipse cx="400" cy="232" rx="386" ry="209" fill={isLightTheme ? '#3b2a3f' : '#0f172a'} stroke={isLightTheme ? '#7e6385' : '#475569'} strokeWidth="1.5" />
          <ellipse
            cx="400"
            cy="232"
            rx="344"
            ry="186"
            fill={isLightTheme ? '#4f3854' : '#1e293b'}
            stroke={isExcited ? '#ffb703' : '#fb8500'}
            strokeWidth={isExcited ? '4.5' : '2.5'}
          />
          <ellipse cx="400" cy="232" rx="338" ry="182" fill={isLightTheme ? '#2f2033' : '#0b1220'} stroke={isLightTheme ? '#5b4461' : '#334155'} strokeWidth="1" />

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
                    strokeWidth="1.4"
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
                <circle key={idx} cx={fx} cy={fy} r="5.5" fill="#ffb703" opacity="0.9" />
              ))}
            </g>
          )}

          {/* PAVILION */}
          <g>
            <rect x="318" y="14" width="164" height="44" rx="8" fill="#0f172a" stroke="#fb8500" strokeWidth="2" />
            <rect x="328" y="24" width="144" height="16" rx="3" fill="#1e293b" stroke="#ffb703" strokeWidth="1" />
            <text x="400" y="35" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#f8fafc" letterSpacing="1.2">
              GCETTS PAVILION
            </text>
            <rect x="358" y="44" width="84" height="10" rx="2" fill="#fb8500" />
            <text x="400" y="51.5" textAnchor="middle" fontSize="6.5" fontWeight="900" fill="#020617">
              OFFICIAL PRESS BOX
            </text>
          </g>

          {/* BOUNDARY LED RING */}
          <ellipse cx="400" cy="232" rx="284" ry="152" fill="#0f291e" stroke="#475569" strokeWidth="2.5" />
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

          <ellipse cx="400" cy="232" rx="264" ry="140" fill="url(#turfGlow)" />

          {/* MORNING SUNLIGHT RAYS FALLING ON THE GROUND IN LIGHT MODE */}
          {isLightTheme && (
            <g clipPath="url(#groundClip)" className="pointer-events-none">
              <ellipse cx="400" cy="232" rx="264" ry="140" fill="url(#morningSunlightBeam)" />
              <polygon points="100,60 280,60 460,390 230,390" fill="#fef9c3" opacity="0.22" />
              <polygon points="320,60 470,60 640,390 490,390" fill="#fde68a" opacity="0.16" />
            </g>
          )}

          <g clipPath="url(#groundClip)" opacity="0.16">
            {Array.from({ length: 14 }).map((_, idx) => (
              <rect key={idx} x={120 + idx * 42} y="80" width="21" height="310" fill="#bbf7d0" />
            ))}
          </g>

          <ellipse cx="400" cy="232" rx="252" ry="132" fill="none" stroke="#f8fafc" strokeWidth="2.8" />

          <path
            d="M 300 202 A 100 54 0 0 1 500 202 L 500 262 A 100 54 0 0 1 300 262 Z"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="1.8"
            strokeDasharray="6 5"
            opacity="0.9"
          />

          <rect x="378" y="88" width="44" height="8" rx="2" fill="#f8fafc" stroke="#475569" strokeWidth="1" />
          <rect x="378" y="368" width="44" height="8" rx="2" fill="#f8fafc" stroke="#475569" strokeWidth="1" />

          <rect x="372" y="182" width="12" height="100" rx="2" fill="#86efac" opacity="0.22" />
          <rect x="416" y="182" width="12" height="100" rx="2" fill="#86efac" opacity="0.22" />
          <rect x="387" y="182" width="26" height="100" rx="3" fill="url(#pitchClay)" stroke="#a16207" strokeWidth="1" />

          <line x1="383" y1="196" x2="417" y2="196" stroke="#ffffff" strokeWidth="1.5" />
          <line x1="383" y1="268" x2="417" y2="268" stroke="#ffffff" strokeWidth="1.5" />

          {/* STUMPS */}
          <g>
            <line x1="396" y1="186" x2="396" y2="195" stroke="#ffb703" strokeWidth="1.8" />
            <line x1="400" y1="186" x2="400" y2="195" stroke="#ffb703" strokeWidth="1.8" />
            <line x1="404" y1="186" x2="404" y2="195" stroke="#ffb703" strokeWidth="1.8" />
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
            <line x1="396" y1="270" x2="396" y2="279" stroke="#ffb703" strokeWidth="1.8" />
            <line x1="400" y1="270" x2="400" y2="279" stroke="#ffb703" strokeWidth="1.8" />
            <line x1="404" y1="270" x2="404" y2="279" stroke="#ffb703" strokeWidth="1.8" />
          </g>

          {fielders.map((f, idx) => (
            <g key={idx} transform={`translate(${f.x}, ${f.y})`}>
              <ellipse cx="0" cy="7" rx="5" ry="2.2" fill="#052e16" opacity="0.55" />
              <circle cx="0" cy="-4" r="3.2" fill="#fde68a" />
              <rect x="-3.5" y="-1" width="7" height="7" rx="2" fill="#ffb703" stroke="#020617" strokeWidth="0.7" />
            </g>
          ))}

          {/* WICKETKEEPER */}
          <g transform="translate(400, 171)">
            <ellipse cx="0" cy="8" rx="6" ry="2.5" fill="#052e16" opacity="0.55" />
            <circle cx="0" cy="-4" r="4" fill="#fde68a" stroke="#ffb703" strokeWidth="1.2" />
            <rect x="-4.5" y="0" width="9" height="8" rx="2.5" fill="#ffb703" stroke="#020617" strokeWidth="0.8" />
          </g>

          {/* UMPIRE */}
          <g transform="translate(400, 294)">
            <ellipse cx="0" cy="9" rx="6" ry="2.5" fill="#052e16" opacity="0.55" />
            <circle cx="0" cy="-5" r="4" fill="#f8fafc" stroke="#0f172a" strokeWidth="1" />
            <rect x="-4.5" y="-1" width="9" height="9" rx="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
          </g>

          {/* STRIKER */}
          <g>
            <ellipse cx="400" cy="214" rx="8" ry="3" fill="#451a03" opacity="0.4" />
            <rect x="395" y="206" width="4" height="8" rx="1.5" fill="#f8fafc" />
            <rect x="401" y="206" width="4" height="8" rx="1.5" fill="#f8fafc" />
            <rect x="394" y="196" width="12" height="11" rx="3" fill="#fb8500" stroke="#ffffff" strokeWidth="1" />
            <circle cx="400" cy="191" r="4.8" fill="#fb8500" stroke="#ffffff" strokeWidth="1" />
            <rect x="397" y="190" width="6" height="2.4" rx="1" fill="#e2e8f0" />
            <g className={isFour || isSix || isRuns ? 'gcetts-bat-swing' : ''}>
              <line x1="406" y1="201" x2="416" y2="213" stroke="#ffb703" strokeWidth="3.4" strokeLinecap="round" />
              <line x1="405" y1="199" x2="408" y2="203" stroke="#0f172a" strokeWidth="1.8" />
            </g>
          </g>

          {/* NON-STRIKER */}
          <g transform="translate(382, 260)">
            <ellipse cx="0" cy="10" rx="7" ry="2.8" fill="#451a03" opacity="0.35" />
            <rect x="-4.5" y="2" width="3.8" height="7.5" rx="1.2" fill="#f8fafc" />
            <rect x="0.7" y="2" width="3.8" height="7.5" rx="1.2" fill="#f8fafc" />
            <rect x="-5.5" y="-7" width="11" height="10" rx="2.5" fill="#fb8500" stroke="#ffffff" strokeWidth="0.9" />
            <circle cx="0" cy="-12" r="4.3" fill="#fb8500" stroke="#ffffff" strokeWidth="0.9" />
            <line x1="5" y1="-2" x2="9" y2="9" stroke="#ffb703" strokeWidth="2.5" strokeLinecap="round" />
          </g>

          {/* BOWLER */}
          <g>
            <ellipse cx="416" cy="272" rx="7.5" ry="2.8" fill="#451a03" opacity="0.35" />
            <rect x="411.5" y="264" width="3.8" height="8" rx="1.2" fill="#f8fafc" />
            <rect x="416.7" y="264" width="3.8" height="8" rx="1.2" fill="#f8fafc" />
            <rect x="410.5" y="254" width="11" height="10.5" rx="2.5" fill="#ffb703" stroke="#020617" strokeWidth="0.9" />
            <circle cx="416" cy="249" r="4.3" fill="#fde68a" stroke="#0f172a" strokeWidth="0.8" />
            <g className="gcetts-bowl-arm">
              <line x1="416" y1="256" x2="424" y2="245" stroke="#ffb703" strokeWidth="2.6" strokeLinecap="round" />
              <circle cx="425" cy="244" r="2.2" fill="#fb8500" />
            </g>
          </g>

          {(isFour || isSix) && (
            <g className={isSix ? 'gcetts-ball-six' : 'gcetts-ball-four'}>
              <circle cx="410" cy="208" r="4.8" fill="#ffb703" stroke="#020617" strokeWidth="1.2" />
            </g>
          )}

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
                fill={isLightTheme ? '#cbd5e1' : '#1e293b'}
                stroke={isLightTheme ? '#3b2a3f' : '#ffb703'}
                strokeWidth="1.5"
              />
              <circle cx={tower.x - 7} cy={tower.y - 2} r="2.3" fill={isLightTheme ? '#64748b' : '#ffb703'} />
              <circle cx={tower.x} cy={tower.y - 2} r="2.3" fill={isLightTheme ? '#64748b' : '#ffb703'} />
              <circle cx={tower.x + 7} cy={tower.y - 2} r="2.3" fill={isLightTheme ? '#64748b' : '#ffb703'} />
              <circle cx={tower.x - 7} cy={tower.y + 3.5} r="2.3" fill={isLightTheme ? '#64748b' : '#ffb703'} />
              <circle cx={tower.x} cy={tower.y + 3.5} r="2.3" fill={isLightTheme ? '#64748b' : '#ffb703'} />
              <circle cx={tower.x + 7} cy={tower.y + 3.5} r="2.3" fill={isLightTheme ? '#64748b' : '#ffb703'} />
            </g>
          ))}

          {/* ENLARGED, EASY-TO-READ ON-FIELD LIVE NAMEPLATES */}
          <g>
            {/* STRIKER CARD */}
            <rect x="432" y="166" width="246" height="42" rx="9" fill="#020617" fillOpacity="0.94" stroke="#fb8500" strokeWidth="2" />
            <text x="444" y="182" fontSize="9.5" fontWeight="900" fill="#ffb703">
              STRIKER ★ • {strikerStats?.runs ?? 0}R ({strikerStats?.balls ?? 0}B)
            </text>
            <text x="444" y="200" fontSize="13.5" fontWeight="900" fill="#ffffff">
              {(striker || 'Select Striker').slice(0, 22)}
            </text>

            {/* NON-STRIKER CARD */}
            <rect x="118" y="242" width="246" height="42" rx="9" fill="#020617" fillOpacity="0.94" stroke="#ffb703" strokeWidth="1.8" />
            <text x="130" y="258" fontSize="9.5" fontWeight="900" fill="#ffb703">
              NON-STRIKER • {nonStrikerStats?.runs ?? 0}R ({nonStrikerStats?.balls ?? 0}B)
            </text>
            <text x="130" y="276" fontSize="13.5" fontWeight="900" fill="#f8fafc">
              {(nonStriker || 'Select Non-Striker').slice(0, 22)}
            </text>

            {/* BOWLER CARD */}
            <rect x="438" y="242" width="246" height="42" rx="9" fill="#020617" fillOpacity="0.94" stroke="#fb8500" strokeWidth="2" />
            <text x="450" y="258" fontSize="9.5" fontWeight="900" fill="#ffb703">
              BOWLER • {bowlerStats?.wickets ?? 0}W-{bowlerStats?.runs ?? 0}R ({formatOvers(bowlerStats?.balls ?? 0)} OV)
            </text>
            <text x="450" y="276" fontSize="13.5" fontWeight="900" fill="#ffffff">
              {(bowler || 'Select Bowler').slice(0, 22)}
            </text>
          </g>
        </svg>

        {/* FULL-SCREEN TOP-RIGHT FLOATING EXIT BUTTON (MOBILE SAFE-AREA AWARE) */}
        {isFullScreen && (
          <button
            type="button"
            onClick={toggleFullScreen}
            style={{
              top: 'calc(0.75rem + env(safe-area-inset-top, 0px))',
              right: 'calc(0.75rem + env(safe-area-inset-right, 0px))'
            }}
            className="fixed z-30 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#ffb703]/70 bg-slate-950/90 px-3.5 py-2 text-[11px] font-black uppercase text-[#ffb703] shadow-2xl backdrop-blur-md transition active:scale-95 hover:bg-[#fb8500] hover:text-slate-950 sm:px-4"
          >
            <MinimizeIcon className="h-3.5 w-3.5" />
            <span>Exit Full Screen</span>
          </button>
        )}

        {/* MODERN GLASSMORPHIC DELIVERY POP-UP NOTIFICATION (STRICT #FB8500 & #FFB703) */}
        {activePopup && popupUi && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4">
            <div
              className={`gcetts-pop-banner relative w-full max-w-[290px] overflow-hidden rounded-3xl border bg-slate-950/90 backdrop-blur-xl sm:max-w-md ${popupUi.ring}`}
            >
              <div className={`h-1.5 w-full bg-gradient-to-r ${popupUi.topBar}`} />
              <div className="px-5 py-4 text-center sm:px-8 sm:py-6">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[9px] font-black uppercase tracking-[0.2em] sm:text-[10px] ${popupUi.pill}`}
                >
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-current" />
                  {popupUi.badge}
                </span>
                <div
                  className={`mt-2 text-2xl font-black tracking-tight drop-shadow-sm sm:text-5xl ${popupUi.headlineColor}`}
                >
                  {popupUi.headline}
                </div>
                {activePopup.subtitle && (
                  <div className="mt-1 text-[11px] font-semibold text-slate-200 sm:text-sm">
                    {activePopup.subtitle}
                  </div>
                )}
              </div>
              <div className="h-1 w-full bg-slate-800/80">
                <div className={`gcetts-pop-progress h-full bg-gradient-to-r ${popupUi.topBar}`} />
              </div>
            </div>
          </div>
        )}

        {/* FULL-SCREEN BOTTOM-RIGHT COMPACT SCORE, WICKETS & BOWLERS CORNER BUG */}
        {isFullScreen && (
          <div
            style={{
              bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
              right: 'calc(0.75rem + env(safe-area-inset-right, 0px))'
            }}
            className="pointer-events-none fixed z-20 rounded-2xl border border-[#fb8500]/70 bg-slate-950/90 px-3.5 py-2.5 text-right shadow-2xl backdrop-blur-xl sm:px-5 sm:py-3.5"
          >
            <div className="text-[10px] font-black uppercase tracking-wider text-[#ffb703] sm:text-[11px]">
              {battingTeamName}
            </div>
            <div className="mt-0.5 font-mono text-xl font-black leading-none text-white sm:text-4xl">
              {scoreSummary}
            </div>
            <div className="mt-1 text-[11px] font-bold text-slate-200 sm:text-xs">
              {oversSummary}
            </div>
            <div className="mt-0.5 text-[10px] font-extrabold uppercase tracking-wide text-[#fb8500] sm:text-[11px]">
              Bowlers Used: {bowlerStats?.bowlersCount ?? 0}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// CREX-INSPIRED ANIMATED PLAYER PROFILE MODAL (RUNS, 4S, 6S PER MATCH)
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
  onClose
}) => {
  const [animMode, setAnimMode] = useState('bat');
  const [swingBurst, setSwingBurst] = useState(false);
  const [statPulse, setStatPulse] = useState(null); // 'bat' | 'bowl' | null

  const jerseyColor = team?.color || '#fb8500';

  const autoBadges = useMemo(() => {
    const badges = [];
    if (stats.runs >= 50) badges.push({ label: 'Half-Century Hero', icon: '🔥' });
    else if (stats.runs >= 30) badges.push({ label: '30+ Impact Knock', icon: '⚡' });
    if (stats.sixes >= 3) badges.push({ label: 'Six Machine', icon: '💥' });
    if (stats.fours >= 4) badges.push({ label: 'Boundary Master', icon: '🏏' });
    if (stats.wickets >= 3) badges.push({ label: '3-Wicket Wrecker', icon: '🎯' });
    else if (stats.wickets >= 1) badges.push({ label: 'Wicket Taker', icon: '⭐' });
    return badges;
  }, [stats]);

  const triggerInteractiveAction = (modeOverride) => {
    const targetMode = modeOverride || animMode;
    setSwingBurst(true);
    setStatPulse(targetMode);
    setTimeout(() => setSwingBurst(false), 650);
    setTimeout(() => setStatPulse(null), 950);
  };

  const handleSelectMode = (modeId) => {
    setAnimMode(modeId);
    triggerInteractiveAction(modeId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 pb-16 backdrop-blur-sm sm:p-5"
      onClick={onClose}
    >
      <div
        className="max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#fb8500]/40 bg-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="relative overflow-hidden border-b border-slate-800 p-4 sm:p-5"
          style={{
            background: `radial-gradient(circle at 20% 20%, ${jerseyColor}33, #0f172a 68%)`
          }}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 rounded-xl border border-slate-700 bg-slate-900/90 p-2 text-slate-300 hover:bg-slate-800 hover:text-white"
            aria-label="Close Player Profile"
          >
            <XIcon className="h-4 w-4" />
          </button>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-stretch sm:gap-5">
            <div className="flex flex-col items-center">
              <button
                type="button"
                onClick={() => triggerInteractiveAction()}
                title="Tap character to trigger action"
                className="relative flex h-40 w-40 items-center justify-center overflow-hidden rounded-2xl border border-[#ffb703]/40 bg-slate-950/85 shadow-inner sm:h-44 sm:w-44"
              >
                {/* SUBTLE CORNER STAT POP-UP BADGE (DOES NOT COVER CHARACTER FACE) */}
                {statPulse === 'bat' && (
                  <span
                    key={`bat-${stats.runs}`}
                    className="crex-subtle-pop pointer-events-none absolute right-2 top-2 z-10 rounded-full border border-[#fb8500]/70 bg-slate-900/95 px-2.5 py-0.5 text-[10px] font-black text-[#ffb703] shadow-md"
                  >
                    🏏 {stats.runs} Runs
                  </span>
                )}
                {statPulse === 'bowl' && stats.wickets > 0 && (
                  <span
                    key={`bowl-${stats.wickets}`}
                    className="crex-subtle-pop pointer-events-none absolute right-2 top-2 z-10 rounded-full border border-[#ffb703]/70 bg-slate-900/95 px-2.5 py-0.5 text-[10px] font-black text-[#fb8500] shadow-md"
                  >
                    🎯 {stats.wickets} Wkt{stats.wickets === 1 ? '' : 's'}
                  </span>
                )}

                <svg viewBox="0 0 200 200" className="h-36 w-36 sm:h-40 sm:w-40">
                  <circle cx="100" cy="105" r="72" fill={jerseyColor} opacity="0.13" />
                  <ellipse cx="100" cy="176" rx="44" ry="9" fill="#020617" opacity="0.7" />
                  <g className={animMode === 'celebrate' || swingBurst ? 'crex-celebrate-anim' : 'crex-float'}>
                    <rect x="81" y="136" width="14" height="36" rx="5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                    <rect x="105" y="136" width="14" height="36" rx="5" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                    <rect x="78" y="166" width="18" height="8" rx="4" fill={jerseyColor} />
                    <rect x="104" y="166" width="18" height="8" rx="4" fill={jerseyColor} />
                    <path d="M74 88 Q100 80 126 88 L122 140 L78 140 Z" fill={jerseyColor} stroke="#ffffff" strokeWidth="2" />
                    <text x="100" y="121" textAnchor="middle" fontSize="22" fontWeight="900" fill="#ffffff" opacity="0.95">
                      {jerseyNumber || '7'}
                    </text>
                    <line
                      x1="78"
                      y1="96"
                      x2={animMode === 'celebrate' ? '52' : '64'}
                      y2={animMode === 'celebrate' ? '64' : '122'}
                      stroke={jerseyColor}
                      strokeWidth="10"
                      strokeLinecap="round"
                    />
                    <circle cx="100" cy="64" r="18" fill="#fde68a" stroke="#0f172a" strokeWidth="1.5" />
                    <path d="M82 61 A18 18 0 0 1 118 61 Z" fill={jerseyColor} stroke="#ffffff" strokeWidth="1.5" />
                    <rect x="88" y="61" width="24" height="5" rx="2.5" fill="#1e293b" />
                    <circle cx="94" cy="69" r="1.8" fill="#0f172a" />
                    <circle cx="106" cy="69" r="1.8" fill="#0f172a" />
                    <path d="M95 75 Q100 79 105 75" fill="none" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" />

                    {animMode === 'bat' && (
                      <g className="crex-bat-anim">
                        <line x1="120" y1="98" x2="136" y2="118" stroke={jerseyColor} strokeWidth="10" strokeLinecap="round" />
                        <line x1="134" y1="114" x2="152" y2="158" stroke="#ffb703" strokeWidth="11" strokeLinecap="round" />
                        <line x1="130" y1="106" x2="137" y2="120" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" />
                      </g>
                    )}

                    {animMode === 'bowl' && (
                      <g className="crex-bowl-anim">
                        <line x1="118" y1="100" x2="146" y2="70" stroke={jerseyColor} strokeWidth="10" strokeLinecap="round" />
                        <circle cx="151" cy="65" r="7" fill="#fb8500" stroke="#ffffff" strokeWidth="1.5" />
                      </g>
                    )}

                    {animMode === 'celebrate' && (
                      <g>
                        <line x1="122" y1="96" x2="148" y2="62" stroke={jerseyColor} strokeWidth="10" strokeLinecap="round" />
                        <text x="148" y="55" textAnchor="middle" fontSize="24">🏆</text>
                        <text x="50" y="52" textAnchor="middle" fontSize="18">✨</text>
                      </g>
                    )}
                  </g>
                </svg>
                <span className="absolute bottom-2 rounded-full bg-slate-900/90 px-2.5 py-0.5 text-[9px] font-bold text-[#ffb703]">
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
                        ? 'bg-[#fb8500] text-slate-950'
                        : 'border border-slate-700 bg-slate-800 text-slate-300 hover:text-white'
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between text-center sm:text-left">
              <div>
                <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase text-slate-950"
                    style={{ backgroundColor: jerseyColor }}
                  >
                    {team?.name || 'GCETTS Squad'}
                  </span>
                  {stream && (
                    <span className="rounded-full border border-slate-600 bg-slate-800 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-200">
                      {stream} Dept
                    </span>
                  )}
                  <span className="rounded-full border border-slate-700 bg-slate-950 px-2.5 py-0.5 text-[10px] font-bold text-slate-300">
                    Jersey #{jerseyNumber || '-'}
                  </span>
                </div>

                <h2 className="mt-2 text-xl font-black tracking-tight text-white sm:text-2xl">
                  {playerName}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  GCETTS Cricket Tournament • Live + Career Stats
                </p>
              </div>

              {/* PRIMARY PLAYER STATS: RUNS, WICKETS, 4S, 6S & AWARDS */}
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
                <div
                  className={`rounded-xl border bg-slate-950/85 p-2.5 text-center transition-all duration-300 ${
                    statPulse === 'bat'
                      ? 'crex-subtle-pop border-[#ffb703] ring-2 ring-[#fb8500]/50'
                      : 'border-[#fb8500]/40'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase text-slate-400">Total Runs</div>
                  <div className="mt-0.5 text-lg font-black text-[#fb8500] sm:text-xl">{stats.runs}</div>
                </div>
                <div
                  className={`rounded-xl border bg-slate-950/85 p-2.5 text-center transition-all duration-300 ${
                    statPulse === 'bowl' && stats.wickets > 0
                      ? 'crex-subtle-pop border-[#fb8500] ring-2 ring-[#ffb703]/50'
                      : 'border-[#ffb703]/40'
                  }`}
                >
                  <div className="text-[10px] font-bold uppercase text-slate-400">Wickets Taken</div>
                  <div className="mt-0.5 text-lg font-black text-[#ffb703] sm:text-xl">{stats.wickets}</div>
                </div>
                <div className="rounded-xl border border-[#ffb703]/40 bg-slate-950/85 p-2.5 text-center">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Total 4s</div>
                  <div className="mt-0.5 text-lg font-black text-[#ffb703] sm:text-xl">{stats.fours}</div>
                </div>
                <div className="rounded-xl border border-[#fb8500]/40 bg-slate-950/85 p-2.5 text-center">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Total 6s</div>
                  <div className="mt-0.5 text-lg font-black text-[#fb8500] sm:text-xl">{stats.sixes}</div>
                </div>
                <div className="col-span-2 rounded-xl border border-[#ffb703]/40 bg-slate-950/85 p-2.5 text-center sm:col-span-1">
                  <div className="text-[10px] font-bold uppercase text-slate-400">Awards</div>
                  <div className="mt-0.5 text-lg font-black text-[#ffb703] sm:text-xl">
                    {officialAwards.length + autoBadges.length}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* PER-MATCH RUNS, WICKETS, FOURS & SIXES TABLE */}
          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/75">
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-3.5 py-2.5">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#ffb703]">
                Per-Match Runs, Wickets, 4s & 6s
              </h3>
              <span className="text-[11px] font-semibold text-slate-400">
                {stats.matchLog.length} Match{stats.matchLog.length === 1 ? '' : 'es'}
              </span>
            </div>

            {stats.matchLog.length === 0 ? (
              <div className="px-4 py-5 text-center text-xs text-slate-500">
                No match appearances recorded for {playerName} yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-800 bg-slate-900/50 text-[10px] uppercase text-slate-400">
                    <tr>
                      <th className="px-3.5 py-2">Match</th>
                      <th className="px-2 py-2 text-right">Runs</th>
                      <th className="px-2 py-2 text-right">Wkts</th>
                      <th className="px-2 py-2 text-right">4s</th>
                      <th className="px-3.5 py-2 text-right">6s</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {stats.matchLog.map((entry, idx) => (
                      <tr key={`${entry.matchId}-${idx}`} className="hover:bg-slate-900/60">
                        <td className="px-3.5 py-2.5">
                          <div className="font-bold text-slate-200">{entry.matchTitle}</div>
                          <div className="text-[10px] text-slate-500">
                            {entry.statusLabel}
                            {entry.ballsBowled > 0 ? ` • Bowl: ${entry.wickets}/${entry.runsConceded} (${formatOvers(entry.ballsBowled)} ov)` : ''}
                          </div>
                        </td>
                        <td className="px-2 py-2.5 text-right font-mono font-black text-[#fb8500]">
                          {entry.runs}{entry.isOut ? '' : '*'}
                        </td>
                        <td className="px-2 py-2.5 text-right font-mono font-black text-[#ffb703]">
                          {entry.wickets ?? 0}
                        </td>
                        <td className="px-2 py-2.5 text-right font-mono font-bold text-[#ffb703]">{entry.fours}</td>
                        <td className="px-3.5 py-2.5 text-right font-mono font-bold text-[#fb8500]">{entry.sixes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#ffb703]/35 bg-gradient-to-br from-[#fb8500]/15 via-slate-950 to-slate-950 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#ffb703]">
                <AwardIcon className="h-4 w-4" />
                Awards & Milestones
              </h3>
              <span className="text-[11px] font-bold text-slate-400">
                {officialAwards.length} Official • {autoBadges.length} Milestones
              </span>
            </div>

            {officialAwards.length === 0 && autoBadges.length === 0 ? (
              <p className="mt-2.5 text-xs text-slate-400">
                No tournament awards recorded yet. Score fours, sixes, or grant official awards in Admin Mode.
              </p>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                {officialAwards.map((awardId) => {
                  const meta = OFFICIAL_AWARD_OPTIONS.find((a) => a.id === awardId);
                  if (!meta) return null;
                  return (
                    <span
                      key={awardId}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#ffb703]/60 bg-[#ffb703]/20 px-3 py-1 text-xs font-black text-[#ffb703]"
                    >
                      <span>{meta.icon}</span>
                      {meta.label}
                    </span>
                  );
                })}
                {autoBadges.map((b) => (
                  <span
                    key={b.label}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#fb8500]/50 bg-[#fb8500]/15 px-3 py-1 text-xs font-bold text-[#ffb703]"
                  >
                    <span>{b.icon}</span>
                    {b.label}
                  </span>
                ))}
              </div>
            )}

            {isAdminUnlocked && (
              <div className="mt-4 border-t border-slate-800 pt-3">
                <div className="mb-2 text-[10px] font-black uppercase tracking-wider text-slate-400">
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
                            ? 'bg-[#ffb703] text-slate-950'
                            : 'border border-slate-700 bg-slate-900 text-slate-300 hover:border-[#fb8500] hover:text-white'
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

  // Navigation & Public/Admin Access State
  const [activePage, setActivePage] = useState(initialAccess.initialPage);
  const [isPublicViewOnly, setIsPublicViewOnly] = useState(initialAccess.isPublicLocked);
  const [previewingPublicFromAdmin, setPreviewingPublicFromAdmin] = useState(false);
  const [shareBaseUrl, setShareBaseUrl] = useState(getDefaultBaseUrl);
  const [copiedKey, setCopiedKey] = useState('');
  const [themeMode, setThemeMode] = useState(() => {
    try {
      const savedTheme = localStorage.getItem('gcetts_theme_mode_v1');
      return savedTheme === 'light' ? 'light' : 'dark';
    } catch (e) {
      return 'dark';
    }
  });
  const isLightTheme = themeMode === 'light';

  useEffect(() => {
    try {
      localStorage.setItem('gcetts_theme_mode_v1', themeMode);
    } catch (e) {}
  }, [themeMode]);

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
  const [match, setMatch] = useState(() => savedState?.match || createDec2OfficialMatch());
  const [history, setHistory] = useState(() => savedState?.history || [createDec2OfficialMatch()]);
  const [playerAwards, setPlayerAwards] = useState(() => savedState?.playerAwards || {});
  const [customLogoUrl, setCustomLogoUrl] = useState(() => {
    try {
      return localStorage.getItem(LOGO_STORAGE_KEY) || savedState?.customLogoUrl || '';
    } catch (e) {
      return '';
    }
  });

  // Automatic Cross-Device Live Broadcast & Sync State (PeerJS)
  const [livePeerId, setLivePeerId] = useState(MASTER_PEER_ROOM_ID);
  const [peerStatus, setPeerStatus] = useState('connecting'); // 'offline' | 'connecting' | 'broadcasting' | 'connected'
  const [connectedViewersCount, setConnectedViewersCount] = useState(0);
  const peerInstanceRef = useRef(null);
  const viewerConnectionsRef = useRef([]);
  const masterBridgeConnRef = useRef(null);
  const broadcastChannelRef = useRef(null);
  const latestPayloadRef = useRef(null);
  const lastSyncTimestampRef = useRef(savedState?.updatedAt || 0);
  const isApplyingRemoteSyncRef = useRef(false);

  // Admin Auth & Sub-Tab State
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [pinDigits, setPinDigits] = useState(['', '', '', '', '', '']);
  const [pinError, setPinError] = useState('');
  const [adminSubTab, setAdminSubTab] = useState('scorer');
  const [forgotPinConfirm, setForgotPinConfirm] = useState(false);
  const pinRefs = useRef([]);

  // PIN Change Form State
  const [newPinInput, setNewPinInput] = useState('');
  const [confirmNewPinInput, setConfirmNewPinInput] = useState('');
  const [pinUpdateBanner, setPinUpdateBanner] = useState('');
  const [pinUpdateError, setPinUpdateError] = useState('');

  // Scorecard Tab & Player Profile Modal State
  const [scorecardInningsIdx, setScorecardInningsIdx] = useState(0);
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
  const [setupTitle, setSetupTitle] = useState('Match 1 • GCETTS 8-Over League');

  // On-the-Fly Live Scorer Inputs & Wicket Modal
  const [strikerInput, setStrikerInput] = useState('');
  const [nonStrikerInput, setNonStrikerInput] = useState('');
  const [bowlerInput, setBowlerInput] = useState('');
  const [wicketModalOpen, setWicketModalOpen] = useState(false);
  const [wicketType, setWicketType] = useState('Caught');
  const [wicketFielder, setWicketFielder] = useState('');
  const [nextBatterInput, setNextBatterInput] = useState('');

  // Settings & Team Editor State
  const [logoUrlDraft, setLogoUrlDraft] = useState('');
  const [selectedEditTeamId, setSelectedEditTeamId] = useState('A');
  const [teamDrafts, setTeamDrafts] = useState(() => savedState?.teams || cloneOfficialTeams());
  const [hasUnsavedTeamChanges, setHasUnsavedTeamChanges] = useState(false);
  const [teamSavedBanner, setTeamSavedBanner] = useState('');
  const [confirmResetModal, setConfirmResetModal] = useState(false);
  const [confirmMatchResetModal, setConfirmMatchResetModal] = useState(false);
  // Helper to broadcast state immediately via BroadcastChannel & active PeerJS channels
  const broadcastStateEverywhere = (stateBundle) => {
    latestPayloadRef.current = stateBundle;
    if (broadcastChannelRef.current) {
      try {
        broadcastChannelRef.current.postMessage({
          type: 'GCETTS_STATE_SYNC',
          data: stateBundle
        });
      } catch (e) {}
    }
    if (viewerConnectionsRef.current.length > 0) {
      const payload = {
        type: 'GCETTS_STATE_SYNC',
        data: stateBundle
      };
      viewerConnectionsRef.current.forEach((conn) => {
        if (conn && conn.open) {
          try {
            conn.send(payload);
          } catch (e) {}
        }
      });
    }

    // 2. If this device is connected as a client to another master host, push update to master to relay to everyone
    if (masterBridgeConnRef.current && masterBridgeConnRef.current.open) {
      try {
        masterBridgeConnRef.current.send({
          type: 'GCETTS_ADMIN_PUSH',
          data: stateBundle
        });
      } catch (e) {}
    }
  };

  // Persist full tournament state + PIN to localStorage & AUTOMATICALLY broadcast on every single change
  useEffect(() => {
    const nowTs = Date.now();
    lastSyncTimestampRef.current = nowTs;
    const stateBundle = {
      teams,
      match,
      history,
      playerAwards,
      adminPin,
      customLogoUrl,
      updatedAt: nowTs
    };

    try {
      localStorage.setItem(PIN_STORAGE_KEY, adminPin);
      localStorage.setItem(LOGO_STORAGE_KEY, customLogoUrl || '');
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(stateBundle));
    } catch (err) {
      console.error('Storage save warning:', err);
    }

    // Avoid echo-loop when applying an incoming remote update
    if (isApplyingRemoteSyncRef.current) {
      isApplyingRemoteSyncRef.current = false;
      return;
    }

    broadcastStateEverywhere(stateBundle);
  }, [teams, match, history, playerAwards, adminPin, customLogoUrl]);

  // Cross-tab storage listener
  // AUTOMATIC CROSS-DEVICE LIVE SYNC (AUTO-CLAIM HOST WHEN ADMIN UNLOCKS + AUTO-BROADCAST EVERY BALL)
  useEffect(() => {
    let isCancelled = false;
    let reconnectTimer = null;
    const targetRoomId = initialAccess.hostPeerId || MASTER_PEER_ROOM_ID;

    const applyIncomingState = (incomingData) => {
      if (!incomingData) return;
      // Ignore stale packets older than our own local change
      if (incomingData.updatedAt && incomingData.updatedAt <= lastSyncTimestampRef.current) {
        return;
      }
      isApplyingRemoteSyncRef.current = true;
      if (incomingData.updatedAt) lastSyncTimestampRef.current = incomingData.updatedAt;
      if (incomingData.teams) setTeams(incomingData.teams);
      if (incomingData.match) {
        setMatch(incomingData.match);
        setScorecardInningsIdx(incomingData.match.currentInningsIndex || 0);
      }
      if (Array.isArray(incomingData.history)) setHistory(incomingData.history);
      if (incomingData.playerAwards) setPlayerAwards(incomingData.playerAwards);
      if (typeof incomingData.customLogoUrl === 'string') setCustomLogoUrl(incomingData.customLogoUrl);
    };

    const connectAsViewerOrBridge = (PeerCtor) => {
      if (isCancelled) return;
      setPeerStatus('connecting');
      const clientPeer = new PeerCtor();
      peerInstanceRef.current = clientPeer;

      clientPeer.on('open', () => {
        if (isCancelled) return;
        const conn = clientPeer.connect(targetRoomId, { reliable: true });
        masterBridgeConnRef.current = conn;

        conn.on('open', () => {
          if (isCancelled) return;
          setPeerStatus('connected');
          setLivePeerId(targetRoomId);
          // If admin is unlocked on this device, immediately push our latest state; otherwise request sync
          if (isAdminUnlocked && latestPayloadRef.current) {
            conn.send({ type: 'GCETTS_ADMIN_PUSH', data: latestPayloadRef.current });
          } else {
            conn.send({ type: 'GCETTS_REQUEST_SYNC' });
          }
        });
        conn.on('data', (msg) => {
          if (msg?.type === 'GCETTS_STATE_SYNC' && msg.data) {
            applyIncomingState(msg.data);
          }
        });
        conn.on('close', () => {
          masterBridgeConnRef.current = null;
          if (!isCancelled) {
            setPeerStatus('offline');
            reconnectTimer = setTimeout(() => initAutoMesh(PeerCtor), 2500);
          }
        });
        conn.on('error', () => {
          masterBridgeConnRef.current = null;
          if (!isCancelled) {
            setPeerStatus('offline');
          }
        });
      });

      clientPeer.on('error', () => {
        if (!isCancelled) {
          setPeerStatus('offline');
          reconnectTimer = setTimeout(() => initAutoMesh(PeerCtor), 3000);
        }
      });
    };

    const claimMasterBroadcaster = (PeerCtor) => {
      if (isCancelled) return;
      setPeerStatus('connecting');
      const hostPeer = new PeerCtor(targetRoomId);
      peerInstanceRef.current = hostPeer;

      hostPeer.on('open', (id) => {
        if (isCancelled) return;
        setLivePeerId(id);
        setPeerStatus('broadcasting');
        masterBridgeConnRef.current = null;
      });

      hostPeer.on('connection', (conn) => {
        viewerConnectionsRef.current.push(conn);
        const updateCount = () => {
          setConnectedViewersCount(viewerConnectionsRef.current.filter((c) => c && c.open).length);
        };
        conn.on('open', () => {
          updateCount();
          if (latestPayloadRef.current) {
            conn.send({ type: 'GCETTS_STATE_SYNC', data: latestPayloadRef.current });
          }
        });
        conn.on('data', (msg) => {
          if (msg?.type === 'GCETTS_REQUEST_SYNC' && latestPayloadRef.current) {
            conn.send({ type: 'GCETTS_STATE_SYNC', data: latestPayloadRef.current });
          }
          // If an unlocked admin on another device pushes an update, accept & rebroadcast to all viewers
          if (msg?.type === 'GCETTS_ADMIN_PUSH' && msg.data) {
            applyIncomingState(msg.data);
            viewerConnectionsRef.current.forEach((c) => {
              if (c && c.open && c !== conn) {
                try {
                  c.send({ type: 'GCETTS_STATE_SYNC', data: msg.data });
                } catch (e) {}
              }
            });
          }
        });
        conn.on('close', () => {
          viewerConnectionsRef.current = viewerConnectionsRef.current.filter((c) => c !== conn);
          updateCount();
        });
      });

      hostPeer.on('error', (err) => {
        if (isCancelled) return;
        // If another tab/device already holds the master room ID, connect to it as a two-way bridge
        if (err?.type === 'unavailable-id') {
          try {
            hostPeer.destroy();
          } catch (e) {}
          connectAsViewerOrBridge(PeerCtor);
        } else {
          setPeerStatus('offline');
          reconnectTimer = setTimeout(() => initAutoMesh(PeerCtor), 3000);
        }
      });
    };

    const initAutoMesh = (PeerCtor) => {
      if (isCancelled || !PeerCtor) return;
      if (peerInstanceRef.current) {
        try {
          peerInstanceRef.current.destroy();
        } catch (e) {}
      }
      try {
        if (initialAccess.hostPeerId && !isAdminUnlocked) {
          connectAsViewerOrBridge(PeerCtor);
        } else {
          claimMasterBroadcaster(PeerCtor);
        }
      } catch (err) {
        setPeerStatus('offline');
      }
    };

    // Always enable same-origin BroadcastChannel for instant multi-tab sync even in sandboxed Canvas
    if (typeof window !== 'undefined' && typeof window.BroadcastChannel === 'function') {
      try {
        const bc = new window.BroadcastChannel('gcetts_live_sync_channel_v1');
        broadcastChannelRef.current = bc;
        bc.onmessage = (event) => {
          if (event?.data?.type === 'GCETTS_STATE_SYNC' && event.data.data) {
            applyIncomingState(event.data.data);
          }
        };
      } catch (e) {}
    }

    if (isSandboxedEnvironment()) {
      setPeerStatus('local');
    } else {
      loadPeerJsScript()
        .then((PeerCtor) => {
          if (PeerCtor && !isCancelled) {
            initAutoMesh(PeerCtor);
          } else {
            setPeerStatus('offline');
          }
        })
        .catch(() => {
          if (!isCancelled) setPeerStatus('offline');
        });
    }

    // Also auto-reconnect immediately when switching back to the browser tab or regaining internet
    const handleVisibilityOrOnline = () => {
      if (isSandboxedEnvironment()) return;
      if (document.visibilityState === 'visible' && navigator.onLine) {
        if (!peerInstanceRef.current || peerInstanceRef.current.disconnected || peerInstanceRef.current.destroyed) {
          loadPeerJsScript()
            .then((PeerCtor) => {
              if (PeerCtor && !isCancelled) initAutoMesh(PeerCtor);
            })
            .catch(() => {});
        } else if (latestPayloadRef.current) {
          broadcastStateEverywhere(latestPayloadRef.current);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityOrOnline);
    window.addEventListener('online', handleVisibilityOrOnline);

    return () => {
      isCancelled = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      document.removeEventListener('visibilitychange', handleVisibilityOrOnline);
      window.removeEventListener('online', handleVisibilityOrOnline);
      if (broadcastChannelRef.current) {
        try {
          broadcastChannelRef.current.close();
        } catch (e) {}
      }
      if (peerInstanceRef.current) {
        try {
          peerInstanceRef.current.destroy();
        } catch (e) {}
      }
    };
  }, [initialAccess.hostPeerId, isAdminUnlocked]);

  // Manual Re-sync / Claim Live Host button in Admin Panel (backup option)
  const startLiveBroadcast = async () => {
    if (isSandboxedEnvironment()) {
      if (latestPayloadRef.current) {
        broadcastStateEverywhere(latestPayloadRef.current);
      }
      setPeerStatus('local');
      showToast('Local Preview Sync active! Deploy to Vercel for cross-device WebSocket sync.', 'info');
      return;
    }
    const PeerCtor = await loadPeerJsScript();
    if (!PeerCtor) {
      showToast('Live PeerJS library unavailable offline.', 'error');
      return;
    }
    if (peerInstanceRef.current) {
      try {
        peerInstanceRef.current.destroy();
      } catch (e) {}
    }
    setPeerStatus('connecting');
    try {
      const hostPeer = new PeerCtor(MASTER_PEER_ROOM_ID);
      peerInstanceRef.current = hostPeer;

      hostPeer.on('open', (id) => {
        setLivePeerId(id);
        setPeerStatus('broadcasting');
        masterBridgeConnRef.current = null;
        showToast('Live Broadcast Host Active!', 'success');
      });

      hostPeer.on('connection', (conn) => {
        viewerConnectionsRef.current.push(conn);
        const updateCount = () => {
          setConnectedViewersCount(viewerConnectionsRef.current.filter((c) => c && c.open).length);
        };
        conn.on('open', () => {
          updateCount();
          if (latestPayloadRef.current) {
            conn.send({ type: 'GCETTS_STATE_SYNC', data: latestPayloadRef.current });
          }
        });
        conn.on('data', (msg) => {
          if (msg?.type === 'GCETTS_REQUEST_SYNC' && latestPayloadRef.current) {
            conn.send({ type: 'GCETTS_STATE_SYNC', data: latestPayloadRef.current });
          }
          if (msg?.type === 'GCETTS_ADMIN_PUSH' && msg.data) {
            isApplyingRemoteSyncRef.current = true;
            if (msg.data.teams) setTeams(msg.data.teams);
            if (msg.data.match) setMatch(msg.data.match);
            if (Array.isArray(msg.data.history)) setHistory(msg.data.history);
            if (msg.data.playerAwards) setPlayerAwards(msg.data.playerAwards);
          }
        });
        conn.on('close', () => {
          viewerConnectionsRef.current = viewerConnectionsRef.current.filter((c) => c !== conn);
          updateCount();
        });
      });

      hostPeer.on('error', (err) => {
        if (err?.type === 'unavailable-id') {
          const bridgePeer = new PeerCtor();
          peerInstanceRef.current = bridgePeer;
          bridgePeer.on('open', () => {
            const conn = bridgePeer.connect(MASTER_PEER_ROOM_ID, { reliable: true });
            masterBridgeConnRef.current = conn;
            conn.on('open', () => {
              setPeerStatus('connected');
              if (latestPayloadRef.current) {
                conn.send({ type: 'GCETTS_ADMIN_PUSH', data: latestPayloadRef.current });
              }
              showToast('Synced to Master Live Broadcast!', 'success');
            });
          });
        } else {
          setPeerStatus('offline');
          showToast('Could not connect live sync. Check internet connection.', 'error');
        }
      });
    } catch (e) {
      setPeerStatus('offline');
      showToast('Live WebSocket blocked in this environment.', 'info');
    }
  };

  const showToast = (msg, type = 'info') => {
    setToast({ msg, type, id: Date.now() });
    setTimeout(() => {
      setToast((curr) => (curr && curr.msg === msg ? null : curr));
    }, 3200);
  };

  const currentInnings = match.innings[match.currentInningsIndex] || match.innings[0];
  const battingTeam = teams.find((t) => t.id === currentInnings.battingTeamId) || teams[0];
  const bowlingTeam = teams.find((t) => t.id === currentInnings.bowlingTeamId) || teams[1];

  useEffect(() => {
    setStrikerInput(currentInnings.striker || '');
    setNonStrikerInput(currentInnings.nonStriker || '');
    setBowlerInput(currentInnings.bowler || '');
  }, [currentInnings.striker, currentInnings.nonStriker, currentInnings.bowler, match.currentInningsIndex]);

  // Trigger stadium pop-up for EVERY delivery type (DOT, 1, 2, 3, 4, 6, EXTRA, WICKET)
  useEffect(() => {
    if (!match.lastEvent?.id) return;
    if (['DOT', 'RUNS', 'FOUR', 'SIX', 'EXTRA', 'WICKET'].includes(match.lastEvent.type)) {
      setActivePopup(match.lastEvent);
      const timer = setTimeout(() => setActivePopup(null), 1800);
      return () => clearTimeout(timer);
    }
  }, [match.lastEvent]);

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
  // PLAYER STATS AGGREGATOR (INCLUDES PER-MATCH RUNS, 4S & 6S)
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
      matchLog: []
    };

    // Deduplicate matches by ID so completed matches in both `history` and active `match` are counted once
    const uniqueMatchesMap = new Map();
    history.forEach((m) => {
      if (m && m.id) uniqueMatchesMap.set(m.id, m);
    });
    if (match && match.id) {
      uniqueMatchesMap.set(match.id, match);
    }
    const allMatches = Array.from(uniqueMatchesMap.values());

    allMatches.forEach((m) => {
      let matchEntry = null;

      (m.innings || []).forEach((inn) => {
        Object.entries(inn.batters || {}).forEach(([bName, bStats]) => {
          if (normalizePlayerName(bName) === target) {
            agg.runs += bStats.runs || 0;
            agg.balls += bStats.balls || 0;
            agg.fours += bStats.fours || 0;
            agg.sixes += bStats.sixes || 0;
            agg.battingInnings += 1;
            if (!bStats.isOut) agg.notOuts += 1;
            if ((bStats.runs || 0) > agg.highestScore) agg.highestScore = bStats.runs || 0;

            if (!matchEntry) {
              matchEntry = {
                matchId: m.id,
                matchTitle: m.title || 'GCETTS Match',
                statusLabel: bStats.dismissal || 'not out',
                runs: bStats.runs || 0,
                balls: bStats.balls || 0,
                fours: bStats.fours || 0,
                sixes: bStats.sixes || 0,
                isOut: Boolean(bStats.isOut),
                wickets: 0,
                runsConceded: 0,
                ballsBowled: 0
              };
            } else {
              matchEntry.runs += bStats.runs || 0;
              matchEntry.balls += bStats.balls || 0;
              matchEntry.fours += bStats.fours || 0;
              matchEntry.sixes += bStats.sixes || 0;
              matchEntry.isOut = Boolean(bStats.isOut);
              matchEntry.statusLabel = bStats.dismissal || matchEntry.statusLabel;
            }
          }
        });
        Object.entries(inn.bowlers || {}).forEach(([bwName, bwStats]) => {
          if (normalizePlayerName(bwName) === target) {
            const w = bwStats.wickets || 0;
            const r = bwStats.runs || 0;
            agg.ballsBowled += bwStats.balls || 0;
            agg.runsConceded += r;
            agg.wickets += w;
            agg.dotsBowled += bwStats.dots || 0;
            if (w > agg.bestWickets || (w === agg.bestWickets && r < agg.bestRuns)) {
              agg.bestWickets = w;
              agg.bestRuns = r;
              agg.bestBowling = `${w}/${r}`;
            }

            if (!matchEntry) {
              matchEntry = {
                matchId: m.id,
                matchTitle: m.title || 'GCETTS Match',
                statusLabel: 'Did not bat',
                runs: 0,
                balls: 0,
                fours: 0,
                sixes: 0,
                isOut: false,
                wickets: w,
                runsConceded: r,
                ballsBowled: bwStats.balls || 0
              };
            } else {
              matchEntry.wickets += w;
              matchEntry.runsConceded += r;
              matchEntry.ballsBowled += bwStats.balls || 0;
            }
          }
        });
      });

      if (matchEntry) {
        agg.matchLog.push(matchEntry);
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

  const handleResetPinToDefault = () => {
    try {
      localStorage.setItem(PIN_STORAGE_KEY, DEFAULT_ADMIN_PIN);
      const existingRaw = localStorage.getItem(STATE_STORAGE_KEY);
      const existingObj = existingRaw ? JSON.parse(existingRaw) : {};
      localStorage.setItem(
        STATE_STORAGE_KEY,
        JSON.stringify({
          ...existingObj,
          adminPin: DEFAULT_ADMIN_PIN
        })
      );
    } catch (err) {}
    setAdminPin(DEFAULT_ADMIN_PIN);
    setPinDigits(['', '', '', '', '', '']);
    setPinError('');
    setForgotPinConfirm(false);
    showToast('Device Admin PIN reset to 123456.', 'info');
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
      showToast('Select at least Striker and Bowler from the dropdowns.', 'error');
      return;
    }

    if (s && ns && normalizePlayerName(s) === normalizePlayerName(ns)) {
      showToast('Striker and Non-Striker cannot be the same player!', 'error');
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
    showToast('Active batters & bowler updated on field!', 'success');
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
      showToast('Select Striker and Bowler first before scoring a ball!', 'error');
      return;
    }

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
        const outName = inn.striker;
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
          headline: 'OUT! WICKET!',
          subtitle: `${outName} • ${outBatter?.dismissal || dismissalKind}`
        };

        const cleanNext = newBatter.trim();
        inn.striker = cleanNext;
        if (cleanNext) ensureBatterRecord(inn, cleanNext);
      } else if (!isWide && !isBye && !isLegBye && runs === 6) {
        next.lastEvent = {
          id: Date.now(),
          type: 'SIX',
          headline: '6 RUNS • SIX!',
          subtitle: `${sName} smashes ${bwName} into the stands!`
        };
      } else if (!isWide && !isBye && !isLegBye && runs === 4) {
        next.lastEvent = {
          id: Date.now(),
          type: 'FOUR',
          headline: '4 RUNS • FOUR!',
          subtitle: `${sName} pierces the gap for FOUR!`
        };
      } else if (isWide || isNoBall || isBye || isLegBye) {
        next.lastEvent = {
          id: Date.now(),
          type: 'EXTRA',
          headline: isWide ? `WIDE (+${totalRunsAdded})` : isNoBall ? `NO BALL (+${totalRunsAdded})` : `${ballLabel.toUpperCase()}`,
          subtitle: `${bwName} to ${sName}`
        };
      } else if (runs === 0) {
        next.lastEvent = {
          id: Date.now(),
          type: 'DOT',
          headline: '0 • DOT BALL',
          subtitle: `${bwName} beats ${sName}`
        };
      } else {
        next.lastEvent = {
          id: Date.now(),
          type: 'RUNS',
          headline: `${runs} RUN${runs > 1 ? 'S' : ''}!`,
          subtitle: `${sName} takes ${runs} off ${bwName}`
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
        // Clear current bowler after 6 legal balls so next bowler is selected manually
        inn.bowler = '';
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
    showToast('2nd Innings is LIVE! Select opening batters & bowler.', 'success');
  };

  const handleFinishAndArchiveMatch = () => {
    const inn1 = match.innings[0];
    const inn2 = match.innings[1];
    const t1 = teams.find((t) => t.id === inn1.battingTeamId);
    const t2 = teams.find((t) => t.id === inn2.battingTeamId);
    let finalResult = match.resultText;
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
    showToast('Match completed & Points Table updated!', 'success');
  };

  const handleStartNewMatch = (e) => {
    e.preventDefault();
    if (setupTeam1 === setupTeam2) {
      showToast('Please select two different teams!', 'error');
      return;
    }
    const firstBat =
      setupTossDecision === 'bat'
        ? setupTossWinner
        : setupTossWinner === setupTeam1
        ? setupTeam2
        : setupTeam1;
    const firstBowl = firstBat === setupTeam1 ? setupTeam2 : setupTeam1;

    const fresh = createInitialMatch(firstBat, firstBowl, Number(setupOvers) || 8);
    fresh.title = setupTitle.trim() || `GCETTS ${setupOvers}-Over Match`;
    fresh.team1Id = setupTeam1;
    fresh.team2Id = setupTeam2;
    fresh.tossWinnerId = setupTossWinner;
    fresh.tossDecision = setupTossDecision;

    setMatch(fresh);
    setScorecardInningsIdx(0);
    setAdminSubTab('scorer');
    showToast('New match started! Select batters & bowler when play begins.', 'success');
  };

  const handleResetCurrentMatchOnly = () => {
    const firstBat = match.innings[0]?.battingTeamId || match.team1Id || 'A';
    const firstBowl = match.innings[0]?.bowlingTeamId || match.team2Id || 'B';
    const fresh = createInitialMatch(firstBat, firstBowl, match.oversLimit || 8);
    fresh.title = match.title || 'Match 1 • GCETTS 8-Over League';
    fresh.team1Id = match.team1Id || firstBat;
    fresh.team2Id = match.team2Id || firstBowl;
    fresh.tossWinnerId = match.tossWinnerId || firstBat;
    fresh.tossDecision = match.tossDecision || 'bat';

    setMatch(fresh);
    setHistory([]);
    setPlayerAwards({});
    setScorecardInningsIdx(0);
    setStrikerInput('');
    setNonStrikerInput('');
    setBowlerInput('');
    setConfirmMatchResetModal(false);

    const resetTs = Date.now();
    lastSyncTimestampRef.current = resetTs;
    const cleanBundle = {
      teams,
      match: fresh,
      history: [],
      playerAwards: {},
      adminPin,
      customLogoUrl,
      updatedAt: resetTs
    };
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(cleanBundle));
    } catch (e) {}
    broadcastStateEverywhere(cleanBundle);

    showToast('Match, Scorecard & Points Table reset to 0! Squads & PIN kept intact.', 'success');
  };

  const handleExportPdfScoreSheet = () => {
    const inn1 = match.innings[0];
    const inn2 = match.innings[1];
    const bat1 = teams.find((t) => t.id === inn1?.battingTeamId);
    const bowl1 = teams.find((t) => t.id === inn1?.bowlingTeamId);
    const bat2 = teams.find((t) => t.id === inn2?.battingTeamId);
    const bowl2 = teams.find((t) => t.id === inn2?.bowlingTeamId);

    const escapeHtml = (str) =>
      String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const renderInningsSection = (inn, batTeam, bowlTeam, label) => {
      if (!inn) return '';
      const totalExtras = (inn.extras?.wd || 0) + (inn.extras?.nb || 0) + (inn.extras?.b || 0) + (inn.extras?.lb || 0);
      const batRows = (inn.battingOrder || []).length
        ? inn.battingOrder
            .map((bName) => {
              const st = inn.batters[bName] || {};
              return `
                <tr>
                  <td><strong>${escapeHtml(bName)}</strong><br/><span style="color:#64748b;font-size:10px;">${escapeHtml(st.dismissal || 'not out')}</span></td>
                  <td style="text-align:right;font-weight:700;">${st.runs ?? 0}</td>
                  <td style="text-align:right;">${st.balls ?? 0}</td>
                  <td style="text-align:right;">${st.fours ?? 0}</td>
                  <td style="text-align:right;">${st.sixes ?? 0}</td>
                  <td style="text-align:right;">${calcStrikeRate(st.runs, st.balls)}</td>
                </tr>`;
            })
            .join('')
        : `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:10px;">No batting records yet</td></tr>`;

      const bowlRows = (inn.bowlingOrder || []).length
        ? inn.bowlingOrder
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
                </tr>`;
            })
            .join('')
        : `<tr><td colspan="6" style="text-align:center;color:#64748b;padding:10px;">No bowling records yet</td></tr>`;

      const fowRows = (inn.fow || []).length
        ? inn.fow
            .map(
              (fw) => `
              <tr>
                <td style="font-weight:700;">${fw.wicketNum}</td>
                <td>${escapeHtml(fw.player)}</td>
                <td style="text-align:right;font-weight:700;">${fw.score}/${fw.wicketNum}</td>
                <td style="text-align:right;">${escapeHtml(fw.overs)} ov</td>
              </tr>`
            )
            .join('')
        : `<tr><td colspan="4" style="text-align:center;color:#64748b;padding:8px;">No wickets fallen</td></tr>`;

      return `
        <div class="innings-block">
          <div class="innings-header">
            <span>${escapeHtml(label)}: ${escapeHtml(batTeam?.name || 'Team')} Batting</span>
            <span>${inn.runs}/${inn.wickets} (${formatOvers(inn.legalBalls)} ov • RR ${calcRunRate(inn.runs, inn.legalBalls)})</span>
          </div>
          <table>
            <thead>
              <tr>
                <th style="text-align:left;">Batter</th>
                <th style="text-align:right;">R</th>
                <th style="text-align:right;">B</th>
                <th style="text-align:right;">4s</th>
                <th style="text-align:right;">6s</th>
                <th style="text-align:right;">SR</th>
              </tr>
            </thead>
            <tbody>${batRows}</tbody>
          </table>
          <div class="extras-bar">
            <span>Extras: <strong>${totalExtras}</strong> (wd ${inn.extras?.wd || 0}, nb ${inn.extras?.nb || 0}, b ${inn.extras?.b || 0}, lb ${inn.extras?.lb || 0})</span>
            <span><strong>Total: ${inn.runs}/${inn.wickets} (${formatOvers(inn.legalBalls)} ov)</strong></span>
          </div>

          <div class="two-col">
            <div>
              <div class="sub-header">Bowling Figures</div>
              <table>
                <thead>
                  <tr>
                    <th style="text-align:left;">Bowler</th>
                    <th style="text-align:right;">O</th>
                    <th style="text-align:right;">R</th>
                    <th style="text-align:right;">W</th>
                    <th style="text-align:right;">Dots</th>
                    <th style="text-align:right;">ECO</th>
                  </tr>
                </thead>
                <tbody>${bowlRows}</tbody>
              </table>
            </div>
            <div>
              <div class="sub-header">Fall of Wickets</div>
              <table>
                <thead>
                  <tr>
                    <th style="text-align:left;">Wkt</th>
                    <th style="text-align:left;">Batter Out</th>
                    <th style="text-align:right;">Score</th>
                    <th style="text-align:right;">Over</th>
                  </tr>
                </thead>
                <tbody>${fowRows}</tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    };

    const resultSummary =
      match.resultText ||
      (match.status === 'live'
        ? `Match In Progress • ${battingTeam.name} ${currentInnings.runs}/${currentInnings.wickets} (${formatOvers(currentInnings.legalBalls)} ov)`
        : match.status === 'innings_break'
        ? `Innings Break • Target ${match.target || (inn1?.runs || 0) + 1}`
        : 'Official Tournament Match Record');

    const htmlContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(match.title)} - Official Score Sheet</title>
  <style>
    body { font-family: Arial, Helvetica, sans-serif; color: #0f172a; margin: 20px; font-size: 12px; }
    .doc-header { border-bottom: 2px solid #0f172a; padding-bottom: 10px; margin-bottom: 14px; display: flex; justify-content: space-between; align-items: center; }
    .doc-title { font-size: 18px; font-weight: 900; margin: 0; }
    .doc-sub { font-size: 11px; color: #475569; margin-top: 3px; }
    .result-banner { background: #ecfdf5; border: 1.5px solid #10b981; color: #065f46; padding: 10px 14px; border-radius: 8px; font-weight: 800; font-size: 13px; margin-bottom: 16px; text-align: center; }
    .innings-block { border: 1px solid #cbd5e1; border-radius: 8px; margin-bottom: 18px; overflow: hidden; page-break-inside: avoid; }
    .innings-header { background: #0f172a; color: #ffffff; padding: 8px 12px; font-weight: 800; display: flex; justify-content: space-between; font-size: 13px; }
    .sub-header { background: #f1f5f9; color: #0f172a; padding: 6px 10px; font-weight: 800; border-top: 1px solid #cbd5e1; border-bottom: 1px solid #cbd5e1; font-size: 11px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 6px 10px; border-bottom: 1px solid #e2e8f0; }
    th { background: #f8fafc; font-size: 10px; text-transform: uppercase; color: #475569; }
    .extras-bar { background: #f8fafc; padding: 7px 12px; display: flex; justify-content: space-between; font-size: 11px; border-top: 1px solid #cbd5e1; }
    .two-col { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 10px; padding: 8px; background: #ffffff; }
    .footer-sign { margin-top: 24px; display: flex; justify-content: space-between; font-size: 11px; color: #475569; }
    @media print { body { margin: 10px; } }
  </style>
</head>
<body>
  <div class="doc-header">
    <div>
      <h1 class="doc-title">GCETTS CRICKET TOURNAMENT • OFFICIAL SCORE SHEET</h1>
      <div class="doc-sub">Govt. College of Engineering & Textile Technology, Serampore • ${escapeHtml(match.title)} • ${escapeHtml(match.date)} (${match.oversLimit} Overs)</div>
    </div>
    <div style="text-align:right;font-size:11px;">
      <strong>Match ID:</strong> ${escapeHtml(match.id)}<br/>
      <strong>Status:</strong> ${escapeHtml(match.status.toUpperCase())}
    </div>
  </div>
  <div class="result-banner">MATCH RESULT / STATUS: ${escapeHtml(resultSummary)}</div>
  ${renderInningsSection(inn1, bat1, bowl1, '1st Innings')}
  ${renderInningsSection(inn2, bat2, bowl2, '2nd Innings')}
  <div class="footer-sign">
    <div>Scorer Signature: _______________________</div>
    <div>Umpire / Tournament Coordinator: _______________________</div>
  </div>
  <script>
    window.onload = function() {
      setTimeout(function() { window.print(); }, 250);
    };
  </script>
</body>
</html>`;

    const printWin = window.open('', '_blank', 'width=920,height=780');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(htmlContent);
      printWin.document.close();
      showToast('PDF Score Sheet opened! Choose "Save as PDF" in the print dialog.', 'success');
    } else {
      showToast('Pop-up blocked — opening browser print dialog instead.', 'info');
      window.print();
    }
  };

  const handleUpdateTeamName = (teamId, newName) => {
    setTeamDrafts((prev) => prev.map((t) => (t.id === teamId ? { ...t, name: newName } : t)));
    setHasUnsavedTeamChanges(true);
    setTeamSavedBanner('');
  };

  const handleUpdatePlayerSlot = (teamId, idx, field, value) => {
    setTeamDrafts((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const nextPlayers = t.players.map((p, i) => (i === idx ? { ...p, [field]: value } : p));
        return { ...t, players: nextPlayers };
      })
    );
    setHasUnsavedTeamChanges(true);
    setTeamSavedBanner('');
  };

  const handleAddPlayerSlot = (teamId) => {
    setTeamDrafts((prev) =>
      prev.map((t) =>
        t.id === teamId
          ? { ...t, players: [...t.players, { name: `PLAYER ${t.players.length + 1}`, stream: 'CSE' }] }
          : t
      )
    );
    setHasUnsavedTeamChanges(true);
    setTeamSavedBanner('');
  };

  const handleRemovePlayerSlot = (teamId, idx) => {
    setTeamDrafts((prev) =>
      prev.map((t) =>
        t.id === teamId && t.players.length > 1
          ? { ...t, players: t.players.filter((_, i) => i !== idx) }
          : t
      )
    );
    setHasUnsavedTeamChanges(true);
    setTeamSavedBanner('');
  };

  const handleMovePlayerSlot = (teamId, idx, direction) => {
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    setTeamDrafts((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        if (targetIdx < 0 || targetIdx >= t.players.length) return t;
        const nextPlayers = [...t.players];
        const temp = nextPlayers[idx];
        nextPlayers[idx] = nextPlayers[targetIdx];
        nextPlayers[targetIdx] = temp;
        return { ...t, players: nextPlayers };
      })
    );
    setHasUnsavedTeamChanges(true);
    setTeamSavedBanner('');
  };

  const handleSaveTeamChanges = () => {
    const cleanedTeams = teamDrafts.map((t) => ({
      ...t,
      name: (t.name || '').trim() || `Team ${t.id}`,
      players: t.players.map((p, idx) => ({
        ...p,
        name: (p.name || '').trim() || `PLAYER ${idx + 1}`,
        stream: p.stream || t.streamLabel || 'CSE'
      }))
    }));

    setTeams(cleanedTeams);
    setHasUnsavedTeamChanges(false);
    const msg = 'Squad changes saved and reflected live across the website!';
    setTeamSavedBanner(msg);
    showToast(msg, 'success');

    try {
      localStorage.setItem(
        STATE_STORAGE_KEY,
        JSON.stringify({
          teams: cleanedTeams,
          match,
          history,
          playerAwards,
          adminPin,
          customLogoUrl,
          updatedAt: Date.now()
        })
      );
    } catch (err) {
      console.error('Failed saving teams to storage:', err);
    }

    if (viewerConnectionsRef.current.length > 0) {
      const payload = {
        type: 'GCETTS_STATE_SYNC',
        data: { teams: cleanedTeams, match, history, playerAwards, customLogoUrl, updatedAt: Date.now() }
      };
      viewerConnectionsRef.current.forEach((conn) => {
        if (conn && conn.open) {
          try {
            conn.send(payload);
          } catch (e) {}
        }
      });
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

  // Clickable Player Hyperlink
  const PlayerLink = ({ name, className = '', suffix = '' }) => {
    if (!name) return <span className="italic text-slate-500">Not assigned</span>;
    return (
      <button
        type="button"
        onClick={() => setSelectedPlayerName(name)}
        className={`inline-flex items-center gap-1 text-left font-bold text-[#ffb703] underline decoration-[#fb8500]/50 decoration-dotted underline-offset-4 transition hover:text-[#fb8500] hover:decoration-[#ffb703] ${className}`}
      >
        <span className="break-words">{name}</span>
        {suffix && <span className="text-[#fb8500] no-underline">{suffix}</span>}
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
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs sm:px-4">
            <div className="flex items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                  match.status === 'live'
                    ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40'
                    : match.status === 'innings_break'
                    ? 'bg-[#ffb703]/20 text-[#ffb703] ring-1 ring-[#ffb703]/40'
                    : 'bg-[#fb8500]/20 text-[#ffb703] ring-1 ring-[#fb8500]/40'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    match.status === 'live' ? 'animate-pulse bg-rose-400' : 'bg-[#ffb703]'
                  }`}
                />
                {match.status === 'live' ? 'LIVE' : match.status === 'innings_break' ? 'INNINGS BREAK' : 'COMPLETED'}
              </span>
              <span className="truncate font-bold text-slate-300">{match.title}</span>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              {match.oversLimit} Overs • {match.date}
            </span>
          </div>

          <div className="grid items-center gap-4 p-3.5 sm:grid-cols-12 sm:p-5">
            <div className="sm:col-span-7">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black text-slate-950 shadow"
                  style={{ backgroundColor: battingTeam.color }}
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
                <div className="mt-3 inline-flex rounded-xl border border-[#ffb703]/40 bg-[#fb8500]/15 px-3 py-1.5 text-xs font-black text-[#ffb703]">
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
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                  <div className="text-[10px] font-bold uppercase text-slate-400">CRR</div>
                  <div className="text-lg font-black text-[#ffb703]">{crr}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5 text-center">
                  <div className="text-[10px] font-bold uppercase text-slate-400">
                    {rrr ? 'REQ RATE' : 'EXTRAS'}
                  </div>
                  <div className="text-lg font-black text-[#fb8500]">{rrr || totalExtras}</div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-2.5">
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
                            ? 'bg-rose-500 text-white'
                            : b === '6'
                            ? 'bg-[#ffb703] text-slate-950'
                            : b === '4'
                            ? 'bg-[#fb8500] text-slate-950'
                            : b.includes('Wd') || b.includes('Nb')
                            ? 'bg-[#ffb703]/25 text-[#ffb703] ring-1 ring-[#ffb703]/50'
                            : 'bg-slate-800 text-slate-200'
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
          strikerStats={strikerStats}
          nonStrikerStats={nonStrikerStats}
          bowlerStats={{
            ...(bowlerStats || {}),
            bowlersCount: (currentInnings.bowlingOrder || []).length
          }}
          scoreSummary={`${currentInnings.runs}/${currentInnings.wickets}`}
          oversSummary={`${formatOvers(currentInnings.legalBalls)} / ${match.oversLimit} ov`}
          battingColor={battingTeam.color}
          bowlingColor={bowlingTeam.color}
          activePopup={activePopup}
          battingTeamName={battingTeam.name}
          bowlingTeamName={bowlingTeam.name}
          isLightTheme={isLightTheme}
        />

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#ffb703]">
                At The Crease
              </h3>
              <span className="text-[11px] font-semibold text-slate-400">Extras: {totalExtras}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-[10px] uppercase text-slate-400">
                  <tr>
                    <th className="pb-2 pr-2">Batter</th>
                    <th className="pb-2 px-1.5 text-right">R</th>
                    <th className="pb-2 px-1.5 text-right">B</th>
                    <th className="pb-2 px-1.5 text-right">4s</th>
                    <th className="pb-2 px-1.5 text-right">6s</th>
                    <th className="pb-2 pl-1.5 text-right">SR</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {[
                    { name: currentInnings.striker, stats: strikerStats, isStriker: true },
                    { name: currentInnings.nonStriker, stats: nonStrikerStats, isStriker: false }
                  ].map((row, idx) => (
                    <tr key={idx} className={row.isStriker ? 'bg-[#3b2a3f]/50' : ''}>
                      <td className="py-3 pr-2">
                        <PlayerLink name={row.name} suffix={row.isStriker ? '★' : ''} />
                      </td>
                      <td className="px-1.5 py-3 text-right font-mono font-black text-white">
                        {row.stats?.runs ?? 0}
                      </td>
                      <td className="px-1.5 py-3 text-right font-mono text-slate-300">
                        {row.stats?.balls ?? 0}
                      </td>
                      <td className="px-1.5 py-3 text-right font-mono text-[#ffb703]">
                        {row.stats?.fours ?? 0}
                      </td>
                      <td className="px-1.5 py-3 text-right font-mono text-[#fb8500]">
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
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
              <div className="mb-2.5 flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#fb8500]">
                  Current Bowler
                </h3>
                <span className="text-[11px] font-semibold text-slate-400">{bowlingTeam.name}</span>
              </div>
              <div className="mb-3 text-sm">
                <PlayerLink name={currentInnings.bowler} />
              </div>
              <div className="grid grid-cols-5 gap-1.5 text-center font-mono text-xs">
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 py-2">
                  <div className="text-[10px] text-slate-400">O</div>
                  <div className="mt-0.5 font-black text-white">{formatOvers(bowlerStats?.balls)}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 py-2">
                  <div className="text-[10px] text-slate-400">DOT</div>
                  <div className="mt-0.5 font-black text-slate-200">{bowlerStats?.dots ?? 0}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 py-2">
                  <div className="text-[10px] text-slate-400">R</div>
                  <div className="mt-0.5 font-black text-slate-200">{bowlerStats?.runs ?? 0}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 py-2">
                  <div className="text-[10px] text-slate-400">W</div>
                  <div className="mt-0.5 font-black text-[#fb8500]">{bowlerStats?.wickets ?? 0}</div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/80 py-2">
                  <div className="text-[10px] text-slate-400">EC</div>
                  <div className="mt-0.5 font-black text-[#ffb703]">
                    {calcRunRate(bowlerStats?.runs, bowlerStats?.balls)}
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
              <h3 className="mb-2.5 text-xs font-black uppercase tracking-wider text-[#ffb703]">
                Live Ball-by-Ball Commentary
              </h3>
              <div className="max-h-48 space-y-2 overflow-y-auto pr-1 text-xs">
                {currentInnings.commentary.length === 0 ? (
                  <p className="py-4 text-center text-slate-500">No deliveries bowled yet.</p>
                ) : (
                  currentInnings.commentary.map((c) => (
                    <div key={c.id} className="flex items-start gap-2.5 rounded-xl bg-slate-950/70 p-2.5">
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
    const inn = match.innings[scorecardInningsIdx] || match.innings[0];
    const batTeam = teams.find((t) => t.id === inn.battingTeamId) || teams[0];
    const bowlTeam = teams.find((t) => t.id === inn.bowlingTeamId) || teams[1];
    const totalExtras = inn.extras.wd + inn.extras.nb + inn.extras.b + inn.extras.lb;

    const battedNames = new Set((inn.battingOrder || []).map(normalizePlayerName));
    const yetToBat = batTeam.players.filter((p) => !battedNames.has(normalizePlayerName(p.name)));

    return (
      <div className="space-y-4 sm:space-y-5">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
          <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
            {match.innings.map((inningObj, idx) => {
              const tObj = teams.find((t) => t.id === inningObj.battingTeamId);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setScorecardInningsIdx(idx)}
                  className={`rounded-xl px-4 py-2.5 text-xs font-black transition ${
                    scorecardInningsIdx === idx
                      ? 'bg-[#fb8500] text-slate-950 shadow'
                      : 'border border-slate-700 bg-slate-950 text-slate-300 hover:text-white'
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
              onClick={handleExportPdfScoreSheet}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#fb8500] px-3.5 py-2.5 text-xs font-black text-slate-950 shadow transition hover:bg-[#ffb703] sm:flex-none"
            >
              <PrinterIcon className="h-4 w-4" /> Download PDF Score Sheet
            </button>
            <button
              type="button"
              onClick={() => handleCopyShareLink('scorecard-top', publicScorecardLink, 'Public Scorecard Link')}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] px-3.5 py-2.5 text-xs font-bold text-[#ffb703] transition hover:bg-[#fb8500] hover:text-slate-950"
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
          </div>
        </div>

        {/* MATCH RESULT / STATUS BANNER ON SCORECARD */}
        <div className="rounded-2xl border border-[#fb8500]/35 bg-gradient-to-r from-[#3b2a3f] via-slate-900 to-slate-900 px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-black uppercase tracking-wider text-[#ffb703]">
              {match.title} • {match.date}
            </span>
            <span className="font-black text-white">
              {match.resultText
                ? `🏆 ${match.resultText}`
                : match.status === 'innings_break'
                ? `Target: ${match.target} runs`
                : `Live • ${battingTeam.name} ${currentInnings.runs}/${currentInnings.wickets} (${formatOvers(currentInnings.legalBalls)} ov)`}
            </span>
          </div>
        </div>

        <div className="no-print rounded-xl border border-[#fb8500]/30 bg-[#3b2a3f]/60 px-3.5 py-2.5 text-xs text-[#ffb703]">
          💡 <strong>Tap any player name</strong> to view their animated character, per-match runs, wickets, 4s, 6s & awards.
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/70 px-4 py-3">
            <h3 className="text-sm font-black text-white">{batTeam.name} Batting</h3>
            <span className="text-xs font-bold text-[#ffb703]">
              {inn.runs}/{inn.wickets} ({formatOvers(inn.legalBalls)} ov • RR {calcRunRate(inn.runs, inn.legalBalls)})
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[440px] text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-950/40 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-3.5 py-2.5">Batter</th>
                  <th className="px-2 py-2.5 text-right">R</th>
                  <th className="px-2 py-2.5 text-right">B</th>
                  <th className="px-2 py-2.5 text-right">4s</th>
                  <th className="px-2 py-2.5 text-right">6s</th>
                  <th className="px-3.5 py-2.5 text-right">SR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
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
                      <tr key={bName} className="hover:bg-slate-800/40">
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
                        <td className="px-2 py-3 text-right font-mono text-[#ffb703]">{st?.fours ?? 0}</td>
                        <td className="px-2 py-3 text-right font-mono text-[#fb8500]">{st?.sixes ?? 0}</td>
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
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/60 px-4 py-3 text-xs">
            <span className="text-slate-400">
              Extras: <strong className="text-white">{totalExtras}</strong> (wd {inn.extras.wd}, nb {inn.extras.nb}, b {inn.extras.b}, lb {inn.extras.lb})
            </span>
            <span className="font-black text-[#ffb703]">
              Total: {inn.runs}/{inn.wickets} ({formatOvers(inn.legalBalls)} ov)
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-3.5 sm:p-4">
          <h4 className="mb-2.5 text-xs font-black uppercase tracking-wider text-slate-400">
            Yet To Bat — {batTeam.name} ({yetToBat.length})
          </h4>
          <div className="flex flex-wrap gap-2">
            {yetToBat.map((p) => (
              <span
                key={p.name}
                className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-xs"
              >
                <PlayerLink name={p.name} />
                <span className="ml-1.5 text-[10px] text-slate-500">({p.stream})</span>
              </span>
            ))}
          </div>
        </div>

        {/* CREX-STYLE FALL OF WICKETS COLUMN TABLE */}
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-4 py-3">
            <h4 className="text-xs font-black uppercase tracking-wider text-rose-400">
              Fall of Wickets
            </h4>
            <span className="text-[11px] font-bold text-slate-400">
              {inn.fow.length} Wicket{inn.fow.length === 1 ? '' : 's'}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[360px] text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-950/40 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-3.5 py-2.5">Wkt</th>
                  <th className="px-2 py-2.5">Batter Out</th>
                  <th className="px-2 py-2.5 text-right">Score</th>
                  <th className="px-3.5 py-2.5 text-right">Over</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {inn.fow.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-4 py-5 text-center text-slate-500">
                      No wickets have fallen in this innings yet.
                    </td>
                  </tr>
                ) : (
                  inn.fow.map((fw) => (
                    <tr key={fw.wicketNum} className="hover:bg-slate-800/40">
                      <td className="px-3.5 py-2.5 font-mono font-black text-rose-400">
                        #{fw.wicketNum}
                      </td>
                      <td className="px-2 py-2.5">
                        <PlayerLink name={fw.player} className="text-xs" />
                      </td>
                      <td className="px-2 py-2.5 text-right font-mono font-black text-white">
                        {fw.score}-{fw.wicketNum}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono text-slate-300">
                        {fw.overs} ov
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
          <div className="border-b border-slate-800 bg-slate-950/70 px-4 py-3">
            <h3 className="text-sm font-black text-white">{bowlTeam.name} Bowling</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-xs">
              <thead className="border-b border-slate-800 bg-slate-950/40 text-[10px] uppercase text-slate-400">
                <tr>
                  <th className="px-3.5 py-2.5">Bowler</th>
                  <th className="px-2 py-2.5 text-right">O</th>
                  <th className="px-2 py-2.5 text-right">R</th>
                  <th className="px-2 py-2.5 text-right">W</th>
                  <th className="px-2 py-2.5 text-right">Dots</th>
                  <th className="px-3.5 py-2.5 text-right">ECO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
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
                      <tr key={bwName} className="hover:bg-slate-800/40">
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
      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/70 px-4 py-3">
          <h2 className="flex items-center gap-2 text-sm font-black text-white">
            <TrophyIcon className="h-4 w-4 text-[#ffb703]" />
            GCETTS Points Table
          </h2>
          <span className="text-[11px] text-slate-400">Win = 2 pts • Tie = 1 pt</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-xs">
            <thead className="border-b border-slate-800 bg-slate-950/40 text-[10px] uppercase text-slate-400">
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
            <tbody className="divide-y divide-slate-800/80">
              {pointsTable.map((row, idx) => (
                <tr key={row.id} className="hover:bg-slate-800/40">
                  <td className="px-3.5 py-3 font-black text-slate-400">{idx + 1}</td>
                  <td className="px-2 py-3">
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: row.color }} />
                      <span className="font-bold text-white">{row.name}</span>
                    </div>
                  </td>
                  <td className="px-2 py-3 text-center font-mono text-slate-300">{row.played}</td>
                  <td className="px-2 py-3 text-center font-mono text-[#ffb703]">{row.won}</td>
                  <td className="px-2 py-3 text-center font-mono text-rose-400">{row.lost}</td>
                  <td className="px-2 py-3 text-center font-mono text-slate-400">{row.tied}</td>
                  <td className="px-2 py-3 text-right font-mono text-slate-300">
                    {row.nrr >= 0 ? `+${row.nrr.toFixed(2)}` : row.nrr.toFixed(2)}
                  </td>
                  <td className="px-3.5 py-3 text-right font-mono text-sm font-black text-[#fb8500]">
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
          <div key={team.id} className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
            <div
              className="flex items-center justify-between border-b border-slate-800 px-4 py-3"
              style={{ background: `linear-gradient(90deg, ${team.color}28, transparent)` }}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-black text-slate-950"
                  style={{ backgroundColor: team.color }}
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

            <div className="divide-y divide-slate-800/60 p-2">
              {team.players.map((player, idx) => (
                <div
                  key={`${team.id}-${idx}`}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 text-xs hover:bg-slate-800/40"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-5 font-mono text-[11px] font-bold text-slate-500">
                      {idx + 1}.
                    </span>
                    <PlayerLink name={player.name} />
                  </div>
                  <span className="shrink-0 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-300">
                    {player.stream}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {history.length > 0 && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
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
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
                >
                  <div>
                    <div className="font-bold text-white">{m.title}</div>
                    <div className="mt-1 text-slate-400">
                      {t1?.name}: {m.innings[0]?.runs}/{m.innings[0]?.wickets} ({formatOvers(m.innings[0]?.legalBalls)}) vs{' '}
                      {t2?.name}: {m.innings[1]?.runs}/{m.innings[1]?.wickets} ({formatOvers(m.innings[1]?.legalBalls)})
                    </div>
                  </div>
                  <span className="rounded-full bg-[#3b2a3f] px-3 py-1 font-black text-[#ffb703]">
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
  // PAGE 4: ADMIN PANEL (6-DIGIT PIN PROTECTED WITH DROPDOWN & SAVE CHANGES)
  // ============================================================================
  const renderAdminPage = () => {
    if (!isAdminUnlocked) {
      return (
        <div className="mx-auto max-w-md rounded-3xl border border-[#fb8500]/35 bg-slate-900 p-6 text-center shadow-2xl sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#3b2a3f] text-[#ffb703] ring-1 ring-[#fb8500]/50">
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
                className="h-12 w-10 rounded-xl border border-slate-700 bg-slate-950 text-center text-lg font-black text-[#ffb703] outline-none focus:border-[#fb8500] focus:ring-2 focus:ring-[#fb8500]/30 sm:h-14 sm:w-12"
              />
            ))}
          </div>

          {pinError && <p className="mt-3 text-xs font-bold text-rose-400">{pinError}</p>}

          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-[11px] text-slate-400">
            Protected by your 6-digit Admin PIN saved on this device.
            <div className="mt-2">
              {!forgotPinConfirm ? (
                <button
                  type="button"
                  onClick={() => setForgotPinConfirm(true)}
                  className="text-[11px] font-bold text-slate-400 underline decoration-slate-600 underline-offset-2 hover:text-[#ffb703]"
                >
                  Forgot PIN? Reset on this device
                </button>
              ) : (
                <div className="mt-2 rounded-lg border border-[#ffb703]/40 bg-[#3b2a3f]/60 p-2.5 text-center">
                  <p className="text-[11px] font-bold text-[#ffb703]">
                    Reset device PIN back to default (123456)?
                  </p>
                  <div className="mt-2 flex justify-center gap-2">
                    <button
                      type="button"
                      onClick={handleResetPinToDefault}
                      className="rounded-lg bg-[#fb8500] px-3 py-1 text-[11px] font-black text-slate-950"
                    >
                      Yes, Reset PIN
                    </button>
                    <button
                      type="button"
                      onClick={() => setForgotPinConfirm(false)}
                      className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-[11px] font-bold text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      );
    }

    const editTeam = teamDrafts.find((t) => t.id === selectedEditTeamId) || teamDrafts[0];
    const dismissedBatterSet = new Set(
      Object.entries(currentInnings.batters || {})
        .filter(([, stats]) => Boolean(stats?.isOut))
        .map(([name]) => normalizePlayerName(name))
    );
    const battingSquadList = battingTeam.players
      .map((p) => ({
        name: p.name,
        isOut: dismissedBatterSet.has(normalizePlayerName(p.name))
      }))
      .filter((item) => Boolean(item.name));
    const strikerOptions = battingSquadList.filter(
      (item) => !nonStrikerInput || normalizePlayerName(item.name) !== normalizePlayerName(nonStrikerInput)
    );
    const nonStrikerOptions = battingSquadList.filter(
      (item) => !strikerInput || normalizePlayerName(item.name) !== normalizePlayerName(strikerInput)
    );
    const bowlingSquadNames = bowlingTeam.players.map((p) => p.name).filter(Boolean);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-800 bg-slate-900 p-2.5">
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
                      : 'bg-slate-950/70 text-slate-300 hover:bg-[#3b2a3f] hover:text-white'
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
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#fb8500]/35 bg-slate-900 p-4">
              <div>
                <div className="text-[11px] font-bold uppercase text-[#ffb703]">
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
                    Finish & Save to Points Table
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setConfirmMatchResetModal(true)}
                  className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2 text-xs font-black text-rose-300 hover:bg-rose-500/25"
                >
                  Reset Whole Match
                </button>
              </div>
            </div>

            <form onSubmit={handleApplyCreasePlayers} className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-[#ffb703]">
                  On-The-Fly Active Players (Select from Dropdown)
                </h3>
                <button
                  type="button"
                  onClick={handleSwapStrike}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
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
                      const val = e.target.value;
                      if (val && dismissedBatterSet.has(normalizePlayerName(val))) {
                        showToast(`${val} is already OUT and cannot bat again!`, 'error');
                        return;
                      }
                      setStrikerInput(val);
                      if (val && normalizePlayerName(val) === normalizePlayerName(nonStrikerInput)) {
                        setNonStrikerInput('');
                      }
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                  >
                    <option value="">-- Select Striker --</option>
                    {strikerInput &&
                      !dismissedBatterSet.has(normalizePlayerName(strikerInput)) &&
                      !strikerOptions.some((o) => o.name === strikerInput) && (
                        <option value={strikerInput}>{strikerInput} (Custom)</option>
                      )}
                    {strikerOptions.map((item, idx) => (
                      <option key={`${item.name}-${idx}`} value={item.name} disabled={item.isOut}>
                        {idx + 1}. {item.name} {item.isOut ? '(OUT)' : ''}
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
                      const val = e.target.value;
                      if (val && dismissedBatterSet.has(normalizePlayerName(val))) {
                        showToast(`${val} is already OUT and cannot bat again!`, 'error');
                        return;
                      }
                      setNonStrikerInput(val);
                      if (val && normalizePlayerName(val) === normalizePlayerName(strikerInput)) {
                        setStrikerInput('');
                      }
                    }}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                  >
                    <option value="">-- Select Non-Striker --</option>
                    {nonStrikerInput &&
                      !dismissedBatterSet.has(normalizePlayerName(nonStrikerInput)) &&
                      !nonStrikerOptions.some((o) => o.name === nonStrikerInput) && (
                        <option value={nonStrikerInput}>{nonStrikerInput} (Custom)</option>
                      )}
                    {nonStrikerOptions.map((item, idx) => (
                      <option key={`${item.name}-${idx}`} value={item.name} disabled={item.isOut}>
                        {idx + 1}. {item.name} {item.isOut ? '(OUT)' : ''}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-slate-400">
                    Current Bowler ({bowlingTeam.name}) *
                    {!bowlerInput && currentInnings.legalBalls > 0 && currentInnings.legalBalls % 6 === 0 && (
                      <span className="ml-1.5 text-[#ffb703]">(Over complete — select next bowler)</span>
                    )}
                  </label>
                  <select
                    value={bowlerInput}
                    onChange={(e) => setBowlerInput(e.target.value)}
                    className={`w-full rounded-xl border bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#fb8500] ${
                      !bowlerInput && currentInnings.legalBalls > 0 && currentInnings.legalBalls % 6 === 0
                        ? 'border-[#ffb703] ring-1 ring-[#ffb703]/40'
                        : 'border-slate-700'
                    }`}
                  >
                    <option value="">-- Select Bowler --</option>
                    {bowlerInput && !bowlingSquadNames.includes(bowlerInput) && (
                      <option value={bowlerInput}>{bowlerInput} (Custom)</option>
                    )}
                    {bowlingSquadNames.map((pName, idx) => (
                      <option key={`${pName}-${idx}`} value={pName}>
                        {idx + 1}. {pName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="mt-3 w-full rounded-xl bg-[#fb8500] px-4 py-2.5 text-xs font-black text-slate-950 transition hover:bg-[#ffb703] sm:w-auto"
              >
                Update Players on Ground
              </button>
            </form>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
                  Ball-by-Ball Scoring Controls
                </h3>
                <button
                  type="button"
                  onClick={handleUndoLastBall}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-slate-700"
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
                        : 'border border-slate-700 bg-slate-950 text-white hover:bg-[#3b2a3f]'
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
                  className="min-h-[46px] rounded-xl border border-slate-700 bg-slate-800 text-xs font-black text-slate-200 hover:bg-slate-700"
                >
                  BYE (+1)
                </button>
                <button
                  type="button"
                  onClick={() => recordBall({ runs: 1, extraType: 'lb' })}
                  className="min-h-[46px] rounded-xl border border-slate-700 bg-slate-800 text-xs font-black text-slate-200 hover:bg-slate-700"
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
          <form onSubmit={handleStartNewMatch} className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
            <h3 className="text-sm font-black text-white">Start New GCETTS Match</h3>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-slate-400">Match Title</label>
                <input
                  value={setupTitle}
                  onChange={(e) => setSetupTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-400">Team 1</label>
                <select
                  value={setupTeam1}
                  onChange={(e) => {
                    setSetupTeam1(e.target.value);
                    setSetupTossWinner(e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none"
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
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none"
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
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none"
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
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-xs font-bold text-white outline-none"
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
                    className="w-20 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-center text-xs font-black text-[#ffb703] outline-none"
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
          <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {teamDrafts.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedEditTeamId(t.id)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-black ${
                      selectedEditTeamId === t.id
                        ? 'bg-[#fb8500] text-slate-950'
                        : 'border border-slate-700 bg-slate-950 text-slate-300'
                    }`}
                  >
                    {t.name}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const freshOfficial = cloneOfficialTeams();
                  setTeamDrafts(freshOfficial);
                  setTeams(freshOfficial);
                  setHasUnsavedTeamChanges(false);
                  setTeamSavedBanner('Official GCETTS Teams A-E lists loaded and live!');
                  showToast('Official GCETTS Teams A-E lists restored!', 'success');
                }}
                className="rounded-xl border border-[#ffb703]/40 bg-[#3b2a3f] px-3 py-2 text-xs font-bold text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
              >
                Load Official List
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#fb8500]/30 bg-slate-950/75 p-3">
              <div className="text-xs">
                {hasUnsavedTeamChanges ? (
                  <span className="font-bold text-[#ffb703]">
                    ● You have unsaved changes in naming sequence, players, or squad list.
                  </span>
                ) : (
                  <span className="font-semibold text-slate-400">
                    All squad names, sequence & additions are synced live.
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={handleSaveTeamChanges}
                className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-black transition ${
                  hasUnsavedTeamChanges
                    ? 'bg-[#ffb703] text-slate-950 shadow-lg shadow-[#ffb703]/25 hover:bg-[#fb8500]'
                    : 'bg-[#fb8500] text-slate-950 hover:bg-[#ffb703]'
                }`}
              >
                <CheckIcon className="h-3.5 w-3.5" /> Save Changes (Go Live)
              </button>
            </div>

            {teamSavedBanner && (
              <div className="rounded-xl border border-[#ffb703]/50 bg-[#3b2a3f] px-3.5 py-2.5 text-xs font-black text-[#ffb703]">
                ✅ {teamSavedBanner}
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-slate-400">Team Display Name</label>
              <input
                value={editTeam.name}
                onChange={(e) => handleUpdateTeamName(editTeam.id, e.target.value)}
                className="w-full max-w-sm rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
              />
            </div>

            <div className="space-y-2">
              {editTeam.players.map((p, idx) => (
                <div key={idx} className="flex items-center gap-1.5 sm:gap-2">
                  <span className="w-6 text-right font-mono text-xs text-slate-500">{idx + 1}.</span>
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMovePlayerSlot(editTeam.id, idx, 'up')}
                      className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[9px] font-black text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                      title="Move up in sequence"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      disabled={idx === editTeam.players.length - 1}
                      onClick={() => handleMovePlayerSlot(editTeam.id, idx, 'down')}
                      className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-[9px] font-black text-slate-300 hover:bg-slate-800 disabled:opacity-30"
                      title="Move down in sequence"
                    >
                      ▼
                    </button>
                  </div>
                  <input
                    value={p.name}
                    onChange={(e) => handleUpdatePlayerSlot(editTeam.id, idx, 'name', e.target.value)}
                    className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-bold text-white outline-none focus:border-[#fb8500]"
                  />
                  <select
                    value={p.stream}
                    onChange={(e) => handleUpdatePlayerSlot(editTeam.id, idx, 'stream', e.target.value)}
                    className="w-20 rounded-xl border border-slate-700 bg-slate-950 px-2 py-2 text-xs font-bold text-slate-200 outline-none"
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

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleAddPlayerSlot(editTeam.id)}
                className="rounded-xl border border-[#fb8500]/40 bg-[#3b2a3f] px-4 py-2 text-xs font-bold text-[#ffb703] hover:bg-[#fb8500] hover:text-slate-950"
              >
                + Add Player Slot
              </button>

              <button
                type="button"
                onClick={handleSaveTeamChanges}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#fb8500] px-5 py-2.5 text-xs font-black text-slate-950 shadow-lg shadow-[#fb8500]/20 hover:bg-[#ffb703]"
              >
                <CheckIcon className="h-4 w-4" /> Save Changes & Reflect Live
              </button>
            </div>
          </div>
        )}

        {adminSubTab === 'links' && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#fb8500]/35 bg-gradient-to-br from-[#3b2a3f] via-slate-900 to-slate-900 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-black text-white">
                    <WifiIcon className="h-4 w-4 text-[#ffb703]" />
                    Automatic Multi-Device Live Sync
                  </h3>
                  <p className="mt-1 text-xs text-slate-300">
                    All devices opening your site automatically join the live tournament channel so scores, fours, sixes, and wickets update across phones in real time. Keep this scorer tab open while scoring.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={startLiveBroadcast}
                  className="rounded-xl bg-[#fb8500] px-4 py-2.5 text-xs font-black text-slate-950 hover:bg-[#ffb703]"
                >
                  {peerStatus === 'broadcasting' ? 'Broadcast Active ✓' : 'Sync / Claim Live Host'}
                </button>
              </div>
              <div className="mt-3 rounded-xl border border-[#fb8500]/40 bg-slate-950/90 px-3 py-2 text-xs text-[#ffb703]">
                Status: <strong className="uppercase text-white">{peerStatus}</strong> • Channel: <code className="font-mono text-white">{livePeerId}</code> • Connected devices: <strong>{connectedViewersCount}</strong>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
              <h3 className="text-sm font-black text-white">Hosted Website URL</h3>
              <p className="mt-1 text-xs text-slate-400">
                Your Vercel / hosted URL is detected automatically (or paste your custom domain below).
              </p>
              <input
                value={shareBaseUrl}
                onChange={(e) => setShareBaseUrl(e.target.value)}
                placeholder="https://gcetts-cricket.vercel.app"
                className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-xs text-[#ffb703] outline-none focus:border-[#fb8500]"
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
              <div key={item.key} className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
                <h4 className="text-sm font-black text-white">{item.title}</h4>
                <p className="mt-1 text-xs text-slate-400">{item.desc}</p>
                <div className="mt-3 overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 px-3 py-2.5 font-mono text-[11px] text-[#ffb703]">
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
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-slate-700"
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
              className="rounded-2xl border border-[#fb8500]/35 bg-slate-900 p-4 sm:p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-black text-white">Change 6-Digit Admin PIN</h3>
                <span className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 font-mono text-[11px] font-bold text-[#ffb703]">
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
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm tracking-widest text-white outline-none focus:border-[#fb8500]"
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
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 font-mono text-sm tracking-widest text-white outline-none focus:border-[#fb8500]"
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

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5">
              <h3 className="text-sm font-black text-white">Official College Crest / Custom Logo</h3>
              <p className="mt-1 text-xs text-slate-400">
                The GCETTS Serampore crest is active in the top-left corner. You may also upload a custom image or paste a URL.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-bold text-white hover:bg-slate-700">
                  <UploadIcon className="h-4 w-4" /> Upload Image
                  <input type="file" accept="image/*" onChange={handleLogoFileUpload} className="hidden" />
                </label>
                <input
                  value={logoUrlDraft}
                  onChange={(e) => setLogoUrlDraft(e.target.value)}
                  placeholder="Or paste logo URL..."
                  className="min-w-[200px] flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none"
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
                    className="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs font-bold text-slate-300"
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
      { id: 'teams', label: 'Table', icon: TrophyIcon }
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
      className={`min-h-screen w-full overflow-x-hidden font-sans selection:bg-[#fb8500]/30 ${
        isLightTheme ? 'gcetts-light-theme bg-[#f6f1f7] text-[#3b2a3f]' : 'bg-[#1a121d] text-slate-100'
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
          0% { transform: scale(0.65) translateY(18px); opacity: 0; }
          60% { transform: scale(1.04) translateY(-2px); opacity: 1; }
          100% { transform: scale(1) translateY(0px); opacity: 1; }
        }
        @keyframes gcettsPopupBar {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-100%); }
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
        @keyframes crexSubtlePop {
          0% { transform: translateY(5px) scale(0.92); opacity: 0.25; }
          55% { transform: translateY(-2px) scale(1.04); opacity: 1; }
          100% { transform: translateY(0px) scale(1); opacity: 1; }
        }
        .gcetts-bat-swing { animation: gcettsBatSwing 0.85s ease-in-out infinite; transform-origin: 400px 206px; }
        .gcetts-bowl-arm { animation: gcettsBowlArm 1.15s ease-in-out infinite; transform-origin: 416px 256px; }
        .gcetts-crowd-cheer { animation: gcettsCrowdBounce 0.45s ease-in-out infinite; }
        .gcetts-ball-four { animation: gcettsBallArcFour 1.2s ease-out infinite; }
        .gcetts-ball-six { animation: gcettsBallArcSix 1.3s ease-out infinite; }
        .gcetts-pop-banner { animation: gcettsPopIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .gcetts-popup-bar { animation: gcettsPopupBar 1.8s linear forwards; }
        .gcetts-bails-fly { animation: gcettsBailsFly 0.8s ease-out infinite; }
        .crex-float { animation: crexCharFloat 2.4s ease-in-out infinite; }
        .crex-bat-anim { animation: crexBatHit 1.2s ease-in-out infinite; transform-origin: 112px 116px; }
        .crex-bowl-anim { animation: crexBowlSpin 1.1s linear infinite; transform-origin: 114px 104px; }
        .crex-celebrate-anim { animation: crexCelebrateJump 0.85s ease-in-out infinite; }
        .crex-subtle-pop { animation: crexSubtlePop 0.36s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .gcetts-light-theme .bg-slate-950,
        .gcetts-light-theme .bg-\\[\\#1a121d\\] { background-color: #f6f1f7 !important; }
        .gcetts-light-theme .bg-slate-950\\/95,
        .gcetts-light-theme .bg-slate-950\\/90 { background-color: rgba(246, 241, 247, 0.96) !important; }
        .gcetts-light-theme .bg-slate-950\\/85,
        .gcetts-light-theme .bg-slate-950\\/80,
        .gcetts-light-theme .bg-slate-950\\/75,
        .gcetts-light-theme .bg-slate-950\\/70,
        .gcetts-light-theme .bg-slate-950\\/60,
        .gcetts-light-theme .bg-slate-950\\/40 { background-color: #efe6f2 !important; }
        .gcetts-light-theme .bg-slate-900,
        .gcetts-light-theme .bg-slate-900\\/95,
        .gcetts-light-theme .bg-slate-900\\/90 { background-color: #ffffff !important; }
        .gcetts-light-theme .bg-slate-800,
        .gcetts-light-theme .bg-slate-800\\/90 { background-color: #e9dce9 !important; }
        .gcetts-light-theme .border-slate-800,
        .gcetts-light-theme .border-slate-800\\/90,
        .gcetts-light-theme .border-slate-800\\/80,
        .gcetts-light-theme .border-slate-800\\/70,
        .gcetts-light-theme .border-slate-700 { border-color: rgba(59, 42, 63, 0.24) !important; }
        .gcetts-light-theme .text-white,
        .gcetts-light-theme .text-slate-100,
        .gcetts-light-theme .text-slate-200 { color: #3b2a3f !important; }
        .gcetts-light-theme .text-slate-300,
        .gcetts-light-theme .text-slate-400 { color: #5b4461 !important; }
        .gcetts-light-theme .text-\\[\\#ffb703\\] { color: #3b2a3f !important; }
        .gcetts-light-theme input,
        .gcetts-light-theme select { background-color: #ffffff !important; color: #3b2a3f !important; }
        @media print {
          .no-print { display: none !important; }
          body { background: #ffffff !important; color: #000000 !important; }
        }
      `}</style>

      {/* STICKY TOP HEADER + MOBILE-SAFE TOP NAVIGATION BAR */}
      <header className="no-print sticky top-0 z-40 border-b border-[#fb8500]/30 bg-slate-950/95 backdrop-blur-md">
        {previewingPublicFromAdmin && (
          <div className="flex flex-wrap items-center justify-between gap-2 bg-[#ffb703] px-3 py-1.5 text-[11px] font-black text-slate-950 sm:px-5">
            <span>👁️ PUBLIC SPECTATOR PREVIEW — Admin tab is hidden from viewers</span>
            <button
              type="button"
              onClick={exitPublicPreview}
              className="rounded-lg bg-slate-950 px-2.5 py-1 text-[10px] font-black text-[#ffb703]"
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
              <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#ffb703]/60 bg-white p-1 shadow-md sm:h-12 sm:w-12">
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
                <div className="truncate text-sm font-black tracking-tight text-white sm:text-base">
                  GCETTS <span className="text-[#fb8500]">CRICKET</span>
                </div>
                <div className="truncate text-[10px] font-bold uppercase tracking-wider text-[#ffb703]">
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
                        ? 'bg-[#fb8500] text-slate-950 shadow-lg shadow-[#fb8500]/25'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-[#ffb703]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* TOP-MOST RIGHT CONTROLS: THEME TOGGLE & LIVE STATUS BADGE */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {isPublicViewOnly && (
                <span className="hidden rounded-full border border-[#ffb703]/50 bg-[#ffb703]/15 px-2.5 py-1 text-[10px] font-black uppercase text-[#ffb703] sm:inline-flex">
                  Public View
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#fb8500]/45 bg-[#fb8500]/15 px-2.5 py-1 text-[10px] font-black text-[#ffb703]">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#fb8500]" />
                {peerStatus === 'connected' ? 'LIVE CONNECTED' : peerStatus === 'broadcasting' ? 'HOST LIVE' : 'LIVE SYNC'}
              </span>
              <button
                type="button"
                onClick={() => setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                title={isLightTheme ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
                aria-label={isLightTheme ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
                className="inline-flex h-8 items-center gap-1 rounded-xl border border-[#fb8500]/50 bg-[#fb8500]/15 px-2.5 text-[10px] font-black uppercase text-[#ffb703] transition hover:bg-[#fb8500] hover:text-slate-950"
              >
                {isLightTheme ? <MoonIcon className="h-3.5 w-3.5" /> : <SunIcon className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{isLightTheme ? 'Dark' : 'Light'}</span>
              </button>
            </div>
          </div>

          {/* MOBILE STICKY TOP TAB BAR */}
          <nav
            className="mt-2.5 grid gap-1.5 border-t border-slate-800/80 pt-2.5 md:hidden"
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
                      ? 'bg-[#fb8500] text-slate-950 shadow-md shadow-[#fb8500]/25'
                      : 'border border-slate-800 bg-slate-900/90 text-slate-300'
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
        {activePage === 'admin' && !isPublicViewOnly && renderAdminPage()}
      </main>

      {/* WICKET DISMISSAL MODAL */}
      {wicketModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-3 pb-16 backdrop-blur-sm"
          onClick={() => setWicketModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl border border-rose-500/40 bg-slate-900 p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-rose-400">Record Wicket</h3>
              <button
                type="button"
                onClick={() => setWicketModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <XIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-400">Dismissal Type</label>
                <select
                  value={wicketType}
                  onChange={(e) => setWicketType(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-bold text-white outline-none"
                >
                  {['Caught', 'Bowled', 'LBW', 'Run Out', 'Stumped'].map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-400">Batter Dismissed (Striker)</label>
                <div className="w-full rounded-xl border border-rose-500/35 bg-rose-950/30 px-3 py-2.5 font-black text-rose-200">
                  {currentInnings.striker || 'Current Striker'} (OUT)
                </div>
              </div>

              {['Caught', 'Run Out', 'Stumped'].includes(wicketType) && (
                <div>
                  <label className="mb-1 block font-bold text-slate-400">Fielder / Keeper Name</label>
                  <select
                    value={wicketFielder}
                    onChange={(e) => setWicketFielder(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-bold text-white outline-none"
                  >
                    <option value="">-- Optional Fielder --</option>
                    {bowlingTeam.players.map((p, idx) => (
                      <option key={`${p.name}-${idx}`} value={p.name}>
                        {idx + 1}. {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1 block font-bold text-slate-400">New Batter Coming In</label>
                <select
                  value={nextBatterInput}
                  onChange={(e) => {
                    const val = e.target.value;
                    const norm = normalizePlayerName(val);
                    const isOut = Object.entries(currentInnings.batters || {}).some(
                      ([bName, st]) => normalizePlayerName(bName) === norm && Boolean(st?.isOut)
                    );
                    if (val && isOut) {
                      showToast(`${val} is already OUT!`, 'error');
                      return;
                    }
                    setNextBatterInput(val);
                  }}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 font-bold text-white outline-none"
                >
                  <option value="">-- Select Next Batter --</option>
                  {battingTeam.players
                    .filter((p) => {
                      const norm = normalizePlayerName(p.name);
                      const isCurrentlyAtCrease =
                        norm === normalizePlayerName(currentInnings.striker) ||
                        norm === normalizePlayerName(currentInnings.nonStriker);
                      return !isCurrentlyAtCrease;
                    })
                    .map((p, idx) => {
                      const norm = normalizePlayerName(p.name);
                      const isAlreadyOut =
                        Boolean(currentInnings.batters?.[p.name]?.isOut) ||
                        Object.entries(currentInnings.batters || {}).some(
                          ([bName, st]) => normalizePlayerName(bName) === norm && Boolean(st?.isOut)
                        );
                      return (
                        <option key={`${p.name}-${idx}`} value={p.name} disabled={isAlreadyOut}>
                          {idx + 1}. {p.name} {isAlreadyOut ? '(OUT)' : ''}
                        </option>
                      );
                    })}
                </select>
              </div>
            </div>

            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setWicketModalOpen(false)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-bold text-slate-300"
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
                    outSlot: 'striker',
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

      {/* RESET WHOLE MATCH CONFIRMATION MODAL */}
      {confirmMatchResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setConfirmMatchResetModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-rose-500/40 bg-slate-900 p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-rose-400">Reset Match, Score & Points?</h3>
            <p className="mt-2 text-xs text-slate-300">
              This resets the match score to <strong>0/0 (0.0 ov)</strong> and clears the <strong>Points Table & match history</strong> back to zero. Your Teams A–E squads and saved Admin PIN will stay intact.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmMatchResetModal(false)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetCurrentMatchOnly}
                className="flex-1 rounded-xl bg-rose-600 py-2.5 text-xs font-black text-white hover:bg-rose-500"
              >
                Reset Match & Points
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESET ALL TOURNAMENT DATA CONFIRMATION MODAL */}
      {confirmResetModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          onClick={() => setConfirmResetModal(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-rose-500/40 bg-slate-900 p-5 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-black text-rose-400">Reset Match & Squads?</h3>
            <p className="mt-2 text-xs text-slate-300">
              This clears current scores and match history and restores the official GCETTS Teams A-E squads. Your saved 6-digit Admin PIN will remain intact.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetModal(false)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 py-2.5 text-xs font-bold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const freshTeams = cloneOfficialTeams();
                  const freshMatch = createInitialMatch('A', 'B', 8);
                  setTeams(freshTeams);
                  setMatch(freshMatch);
                  setHistory([]);
                  setPlayerAwards({});
                  setScorecardInningsIdx(0);
                  setStrikerInput('');
                  setNonStrikerInput('');
                  setBowlerInput('');
                  setConfirmResetModal(false);

                  const resetTs = Date.now();
                  lastSyncTimestampRef.current = resetTs;
                  const cleanBundle = {
                    teams: freshTeams,
                    match: freshMatch,
                    history: [],
                    playerAwards: {},
                    adminPin,
                    customLogoUrl,
                    updatedAt: resetTs
                  };
                  try {
                    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(cleanBundle));
                  } catch (e) {}
                  broadcastStateEverywhere(cleanBundle);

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
        />
      )}

      {/* TOP-RIGHT TOAST NOTIFICATION */}
      {toast && (
        <div className="pointer-events-none fixed right-3 top-28 z-50 max-w-xs sm:right-5 sm:top-20">
          <div
            className={`rounded-2xl border px-4 py-2.5 text-xs font-black shadow-2xl ${
              toast.type === 'error'
                ? 'border-rose-400/50 bg-rose-950/95 text-rose-200'
                : toast.type === 'success'
                ? 'border-[#ffb703]/60 bg-[#3b2a3f] text-[#ffb703]'
                : 'border-[#fb8500]/50 bg-[#3b2a3f] text-white'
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
