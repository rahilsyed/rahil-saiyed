import type { VisitorLocation } from '../components/VisitorMap/VisitorMap';

// Shape of one record returned by /api/visitor/getAll
export type Visitor = {
  _id: string;
  ip: string;
  location?: VisitorLocation;
  browserData: {
    userAgent?: string;
    language?: string;
    languages?: string[];
    platform?: string;
    cookiesEnabled?: boolean;
    hardwareConcurrency?: number;
    deviceMemory?: number | null;
    maxTouchPoints?: number;
  };
  screenData: {
    width?: number;
    height?: number;
    availWidth?: number;
    availHeight?: number;
    pixelRatio?: number;
  };
  deviceData: {
    viewportWidth?: number;
    viewportHeight?: number;
    online?: boolean;
  };
  websiteData: {
    url?: string;
    hostname?: string;
    pathname?: string;
    referrer?: string | null;
    title?: string;
  };
  serverTimestamp?: string;
  clientTimestamp?: string;
  createdAt: string;
}

export type DeviceType = 'Desktop' | 'Mobile' | 'Tablet';

// Strips "www.", mobile "m." and link-redirect prefixes like Instagram / Facebook's "l." and "lm."
// "https://l.instagram.com/" -> "instagram.com", empty -> "Direct"
export const getSource = (referrer?: string | null) => {
  if (!referrer) return 'Direct';
  try {
    return new URL(referrer).hostname.replace(/^(www|m|l|lm)\./, '');
  } catch {
    return 'Direct';
  }
}

// Order matters: in-app browsers and Edge / Opera also contain "Chrome" and "Safari" in their user agent
const BROWSERS: [string, RegExp][] = [
  ['Instagram', /Instagram/],
  ['Facebook', /FBAN|FBAV/],
  ['Edge', /Edg(?:e|A|iOS)?\/(\d+)/],
  ['Opera', /OPR\/(\d+)/],
  ['Chrome', /(?:Chrome|CriOS)\/(\d+)/],
  ['Firefox', /(?:Firefox|FxiOS)\/(\d+)/],
  ['Safari', /Version\/(\d+).*Safari/],
];

const OPERATING_SYSTEMS: [string, RegExp][] = [
  ['Windows', /Windows NT/],
  ['Android', /Android/],
  ['iOS', /iPhone|iPad|iPod/],
  ['macOS', /Mac OS X/],
  ['ChromeOS', /CrOS/],
  ['Linux', /Linux/],
];

// "Mozilla/5.0 (X11; Linux x86_64) ... Chrome/158.0.0.0 ..." -> "Chrome 158"
export const getBrowser = (userAgent = '') => {
  const match = BROWSERS.find(([, regex]) => regex.test(userAgent));
  if (!match) return 'Unknown';
  const version = userAgent.match(match[1])?.[1];
  return version ? `${match[0]} ${version}` : match[0];
}

export const getOS = (userAgent = '') =>
  OPERATING_SYSTEMS.find(([, regex]) => regex.test(userAgent))?.[0] ?? 'Unknown';

export const getDeviceType = (userAgent = ''): DeviceType => {
  if (/iPad|Tablet|Android(?!.*Mobile)/.test(userAgent)) return 'Tablet';
  if (/Mobi|iPhone|iPod|Android/.test(userAgent)) return 'Mobile';
  return 'Desktop';
}

export const formatDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
    : '—';

// "2026-11-30T05:36:06Z" -> "3h ago" / "5d ago"
export const timeAgo = (iso: string) => {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  const units: [string, number][] = [['y', 31536000], ['mo', 2592000], ['d', 86400], ['h', 3600], ['m', 60]];
  for (const [label, size] of units) {
    if (seconds >= size) return `${Math.floor(seconds / size)}${label} ago`;
  }
  return 'just now';
}

export const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();
