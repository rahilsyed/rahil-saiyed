import { useEffect, useMemo, type ReactNode } from 'react'
import { toast } from 'react-toastify'
import VisitorMap, { toLatLng } from '../VisitorMap/VisitorMap'
import { formatDateTime, getBrowser, getDeviceType, getOS, getSource, type Visitor } from '../../utilities/visitor'

type VisitorDetailsModalProps = {
  visitor: Visitor;
  visitsFromIp: number;
  onClose: () => void;
}

type Row = [label: string, value: ReactNode];

const yesNo = (value?: boolean) => (value == null ? '—' : value ? 'Yes' : 'No');
const size = (w?: number, h?: number) => (w && h ? `${w} × ${h}` : '—');

const Section = ({ title, rows }: { title: string; rows: Row[] }) => (
  <div className="border border-[var(--line-strong)] rounded-sm">
    <div className="px-4 py-2.5 border-b border-[var(--line-strong)] font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)]">{title}</div>
    <dl className="divide-y divide-[var(--line-strong)]">
      {rows.map(([label, value]) => (
        <div key={label} className="flex items-start justify-between gap-4 px-4 py-2">
          <dt className="shrink-0 font-mono text-[11px] text-[var(--text-dim)]">{label}</dt>
          <dd className="min-w-0 break-words text-right font-mono text-[12px] text-[var(--text-primary)]">{value ?? '—'}</dd>
        </div>
      ))}
    </dl>
  </div>
)

const VisitorDetailsModal = ({ visitor, visitsFromIp, onClose }: VisitorDetailsModalProps) => {
  const { browserData: b = {}, screenData: s = {}, deviceData: d = {}, websiteData: w = {} } = visitor;
  const ua = b.userAgent;
  const position = toLatLng(visitor.location);
  const mapLocations = useMemo(() => [visitor.location], [visitor.location]);

  // Close on Escape and stop the page behind from scrolling while open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(visitor, null, 2));
      toast.success('Visitor data copied');
    } catch {
      toast.error('Could not copy to clipboard');
    }
  }

  const sections: { title: string; rows: Row[] }[] = [
    {
      title: 'Visit',
      rows: [
        ['Visited at', formatDateTime(visitor.createdAt)],
        ['Source', getSource(w.referrer)],
        ['Referrer', w.referrer || 'None (direct)'],
        ['Page', w.pathname],
        ['Page title', w.title],
        ['Visits from IP', visitsFromIp],
      ],
    },
    {
      title: 'Browser',
      rows: [
        ['Browser', getBrowser(ua)],
        ['OS', getOS(ua)],
        ['Platform', b.platform],
        ['Language', b.language],
        ['Languages', b.languages?.join(', ')],
        ['Cookies', yesNo(b.cookiesEnabled)],
      ],
    },
    {
      title: 'Device',
      rows: [
        ['Type', getDeviceType(ua)],
        ['CPU cores', b.hardwareConcurrency],
        ['Memory', b.deviceMemory ? `${b.deviceMemory} GB` : 'Not reported'],
        ['Touch points', b.maxTouchPoints],
        ['Online', yesNo(d.online)],
      ],
    },
    {
      title: 'Screen',
      rows: [
        ['Screen', size(s.width, s.height)],
        ['Available', size(s.availWidth, s.availHeight)],
        ['Viewport', size(d.viewportWidth, d.viewportHeight)],
        ['Pixel ratio', s.pixelRatio],
      ],
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Visitor ${visitor.ip}`}
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-sm border border-[var(--line-strong)] bg-[var(--bg-panel)]"
        onClick={e => e.stopPropagation()}
      >
        {/* header */}
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[var(--line-strong)]">
          <div className="min-w-0">
            <div className="font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)] mb-1">Visitor</div>
            <div className="font-display text-xl font-semibold text-[var(--cyan)] truncate">{visitor.ip}</div>
            <div className="font-mono text-[11px] text-[var(--text-muted)] mt-0.5">{formatDateTime(visitor.createdAt)}</div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={copyJson}
              className="cursor-pointer border border-[var(--line-strong)] rounded-sm px-3 py-1.5 font-mono text-[11px] text-[var(--text-muted)] transition-colors hover:border-[var(--cyan)] hover:text-[var(--cyan)]"
            >
              Copy JSON
            </button>
            <button
              onClick={onClose}
              aria-label="Close"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm text-[var(--text-muted)] transition-colors hover:text-[var(--cyan)]"
            >
              ✕
            </button>
          </div>
        </div>

        {/* body */}
        <div className="overflow-y-auto p-6 space-y-4">
          {/* location */}
          <div className="border border-[var(--line-strong)] rounded-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--line-strong)]">
              <span className="font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)]">Location</span>
              {position && (
                <a
                  href={`https://www.google.com/maps?q=${position[0]},${position[1]}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[11px] text-[var(--cyan)] hover:underline"
                >
                  {position[0]}, {position[1]} ↗
                </a>
              )}
            </div>
            {position ? (
              <div className="relative isolate h-48">
                <VisitorMap locations={mapLocations} />
              </div>
            ) : (
              <div className="py-8 text-center font-mono text-[11px] text-[var(--text-dim)]">No location recorded for this visit</div>
            )}
          </div>

          {/* details */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {sections.map(section => <Section key={section.title} {...section} />)}
          </div>

          {/* raw user agent */}
          <div className="border border-[var(--line-strong)] rounded-sm">
            <div className="px-4 py-2.5 border-b border-[var(--line-strong)] font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)]">User Agent</div>
            <p className="px-4 py-3 font-mono text-[11px] leading-relaxed text-[var(--text-muted)] break-all">{ua || '—'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default VisitorDetailsModal
