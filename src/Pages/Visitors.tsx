import React from 'react'
import { _getVisitorsData } from '../data-services/visitor';
import { toast } from 'react-toastify';
import VisitorMap, { toLatLng, type VisitorLocation } from '../components/VisitorMap/VisitorMap';

type Visitor = {
  _id: string;
  ip: string;
  location?: VisitorLocation;
  browserData: { maxTouchPoints?: number };
  deviceData: { viewportWidth?: number };
  websiteData: { referrer?: string | null };
  createdAt: string;
}

type StatCardProps = { label: string; value: string | number; hint: string }

const MOBILE_BREAKPOINT = 768;

const isToday = (iso: string) => new Date(iso).toDateString() === new Date().toDateString();

// Strips "www.", mobile "m." and link-redirect prefixes like Instagram / Facebook's "l." and "lm."
// "https://l.instagram.com/" -> "instagram.com", empty -> "Direct"
const getSource = (referrer?: string | null) => {
  if (!referrer) return 'Direct';
  try {
    return new URL(referrer).hostname.replace(/^(www|m|l|lm)\./, '');
  } catch {
    return 'Direct';
  }
}

const getStats = (visitors: Visitor[]) => {
  const total = visitors.length;
  const unique = new Set(visitors.map(v => v.ip)).size;
  const today = visitors.filter(v => isToday(v.createdAt)).length;
  const mobile = visitors.filter(v => (v.deviceData?.viewportWidth ?? Infinity) < MOBILE_BREAKPOINT).length;

  const sourceCounts = visitors.reduce<Record<string, number>>((acc, v) => {
    const source = getSource(v.websiteData?.referrer);
    acc[source] = (acc[source] || 0) + 1;
    return acc;
  }, {});
  const [topSource = '—', topSourceCount = 0] = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])[0] ?? [];

  return [
    { label: 'Total Visits', value: total, hint: 'All time' },
    { label: 'Unique Visitors', value: unique, hint: 'By IP address' },
    { label: 'Today', value: today, hint: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) },
    { label: 'Mobile', value: total ? `${Math.round((mobile / total) * 100)}%` : '0%', hint: `${mobile} of ${total} visits` },
    { label: 'Top Source', value: topSource, hint: `${topSourceCount} visits` },
  ];
}

const StatCard = ({ label, value, hint }: StatCardProps) => (
  <div className="border border-[var(--line-strong)] bg-[var(--bg-panel)] p-5 rounded-sm transition-colors hover:border-[var(--cyan)]">
    <div className="font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)] mb-3">{label}</div>
    <div className="font-display text-3xl font-bold text-[var(--cyan)] truncate" title={String(value)}>{value}</div>
    <div className="font-mono text-[11px] text-[var(--text-muted)] mt-2 truncate">{hint}</div>
  </div>
)

const StatCardSkeleton = () => (
  <div className="animate-pulse border border-[var(--line-strong)] bg-[var(--bg-panel)] p-5 rounded-sm">
    <div className="h-2.5 w-20 rounded bg-[var(--bg-panel-alt)] mb-4" />
    <div className="h-7 w-16 rounded bg-[var(--bg-panel-alt)] mb-3" />
    <div className="h-2.5 w-24 rounded bg-[var(--bg-panel-alt)]" />
  </div>
)

const Visitors = () => {
  const [data, setData] = React.useState<Visitor[]>([]);
  const [loading, setLoading] = React.useState(true);

  const fetchVisitorsData = async () => {
    try {
      const response = await _getVisitorsData();
      setData(response.data);
      toast.success(response.message)
    } catch (error: any) {
      toast.error(error.message)
    } finally {
      setLoading(false)
    }
  }
  React.useEffect(() => {
    fetchVisitorsData()
  }, [])

  const stats = React.useMemo(() => getStats(data), [data]);
  const locations = React.useMemo(() => data.map(v => v.location), [data]);
  const mappedVisits = locations.filter(l => toLatLng(l)).length;

  return (
    <div>
      {/* header */}
      <div className="mb-10 mt-10 md:mt-0">
        <div className="sheet-num mb-1">VISITORS</div>
        <h1 className="font-display text-3xl font-semibold">Visitor <span className="text-[var(--cyan)]">Logs</span></h1>
      </div>

      {/* stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 mb-6">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)
          : stats.map(stat => <StatCard key={stat.label} {...stat} />)}
      </div>

      {/* map — one marker per visitor location */}
      <div className="border border-[var(--line-strong)] bg-[var(--bg-panel)] rounded-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line-strong)]">
          <div className="font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)]">Visitor Map</div>
          <div className="font-mono text-[11px] text-[var(--text-muted)]">{mappedVisits} of {data.length} visits located</div>
        </div>
        {/* "isolate" keeps Leaflet's high z-index layers below the mobile sidebar */}
        <div className="relative isolate h-[320px] md:h-[460px]">
          <VisitorMap locations={locations} />
        </div>
      </div>
    </div>
  )
}

export default Visitors
