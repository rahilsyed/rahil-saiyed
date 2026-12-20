import { useMemo, useState } from 'react'
import { toLatLng } from '../VisitorMap/VisitorMap'
import { getBrowser, getDeviceType, getOS, getSource, timeAgo, formatDateTime, type Visitor } from '../../utilities/visitor'

const PAGE_SIZE = 10;

type VisitorTableProps = {
  visitors: Visitor[];
  loading: boolean;
  onSelect: (visitor: Visitor) => void;
  onSelectIp:(visitor:Visitor) => void;
  onDeleteClick: React.Dispatch<React.SetStateAction<boolean>>;
  selectedRecordToDelete: React.Dispatch<React.SetStateAction<string | null>>
  onIPClick:React.Dispatch<React.SetStateAction<boolean>>
}

// Text a visit can be found by in the search box
const toSearchText = (v: Visitor) => {
  const ua = v.browserData?.userAgent;
  return [v.ip, getSource(v.websiteData?.referrer), getBrowser(ua), getOS(ua), getDeviceType(ua), v.websiteData?.pathname]
    .join(' ')
    .toLowerCase();
}

const HEADERS = [
  { label: 'Visitor', className: '' },
  { label: 'Source', className: '' },
  { label: 'Device', className: 'hidden md:table-cell' },
  { label: 'Page', className: 'hidden lg:table-cell' },
  { label: 'Located', className: 'hidden sm:table-cell' },
  { label: 'Action', className: 'hidden sm:table-cell' },
];

const VisitorTable = ({ visitors, loading, onSelect,onDeleteClick, selectedRecordToDelete,onIPClick,onSelectIp }: VisitorTableProps) => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const sorted = [...visitors].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return query ? sorted.filter(v => toSearchText(v).includes(query)) : sorted;
  }, [visitors, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  }

  return (
    <div className="border border-[var(--line-strong)] bg-[var(--bg-panel)] rounded-sm">
      {/* toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-5 py-4 border-b border-[var(--line-strong)]">
        <div className="font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)]">Recent Visits</div>
        <input
          type="search"
          value={search}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search IP, source, browser, page..."
          className="w-full sm:w-72 bg-[var(--bg)] border border-[var(--line-strong)] rounded-sm px-3 py-2 font-mono text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-dim)] outline-none focus:border-[var(--cyan)] transition-colors"
        />
      </div>

      {/* table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[var(--line-strong)]">
              {HEADERS.map(h => (
                <th key={h.label} className={`px-5 py-3 font-mono text-[10px] font-normal tracking-widest uppercase text-[var(--text-dim)] ${h.className}`}>
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading && Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="border-b border-[var(--line-strong)] last:border-0">
                <td colSpan={HEADERS.length} className="px-5 py-4">
                  <div className="h-3 w-full animate-pulse rounded bg-[var(--bg-panel-alt)]" />
                </td>
              </tr>
            ))}

            {!loading && rows.map(v => {
              const ua = v.browserData?.userAgent;
              const located = Boolean(toLatLng(v.location));
              return (
                <tr
                  key={v._id}
                  onKeyDown={e => e.key === 'Enter' && onSelect(v)}
                  tabIndex={0}
                  className="border-b border-[var(--line-strong)] last:border-0 transition-colors hover:bg-[var(--cyan-dim)] focus:bg-[var(--cyan-dim)] outline-none"
                >
                  <td className="px-5 py-3">
                    <div className="font-mono text-[13px] text-[var(--text-primary)]">{v.ip}</div>
                    <div className="font-mono text-[11px] text-[var(--text-dim)]" title={formatDateTime(v.createdAt)}>{timeAgo(v.createdAt)}</div>
                  </td>
                  <td className="px-5 py-3 font-mono text-[12px] text-[var(--text-muted)]">{getSource(v.websiteData?.referrer)}</td>
                  <td className="px-5 py-3 hidden md:table-cell">
                    <div className="font-mono text-[12px] text-[var(--text-muted)]">{getBrowser(ua)} · {getOS(ua)}</div>
                    <div className="font-mono text-[11px] text-[var(--text-dim)]">{getDeviceType(ua)} · {v.screenData?.width}×{v.screenData?.height}</div>
                  </td>
                  <td className="px-5 py-3 hidden lg:table-cell font-mono text-[12px] text-[var(--text-muted)]">{v.websiteData?.pathname ?? '—'}</td>
                  <td className="px-5 py-3 hidden sm:table-cell">
                    <span className={`inline-block w-2 h-2 rounded-full ${located ? 'bg-[var(--cyan)]' : 'bg-[var(--line-strong)]'}`} title={located ? 'Location available' : 'No location'} />
                  </td>
                  <td className="px-5 py-3 hidden sm:table-cell">
                    <div className='flex gap-3'>
                    <button className='cursor-pointer font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)] hover:text-green-500' onClick={() => onSelect(v)} >Show</button> | 
                    <button className='cursor-pointer font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)] hover:text-[var(--red)]' onClick={()=>{onDeleteClick(true);selectedRecordToDelete(v._id)}}>delete</button> |
                    <button className='cursor-pointer font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)] hover:text-[var(--red)]' onClick={()=>{onIPClick(true); selectedRecordToDelete(v._id); onSelectIp(v)}}>{(v.location?.lat && v.location.long) ? "Update IP" : "Add IP"}</button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {!loading && rows.length === 0 && (
          <div className="py-14 text-center font-mono text-[12px] text-[var(--text-dim)]">
            {search ? 'No visits match your search.' : 'No visits recorded yet.'}
          </div>
        )}
      </div>

      {/* pagination */}
      {!loading && filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-[var(--line-strong)] font-mono text-[11px] text-[var(--text-dim)]">
          <span>{(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}</span>
          <div className="flex gap-2">
            {[
              { label: '← Prev', to: currentPage - 1, disabled: currentPage === 1 },
              { label: 'Next →', to: currentPage + 1, disabled: currentPage === totalPages },
            ].map(btn => (
              <button
                key={btn.label}
                onClick={() => setPage(btn.to)}
                disabled={btn.disabled}
                className="cursor-pointer border border-[var(--line-strong)] rounded-sm px-3 py-1.5 transition-colors hover:border-[var(--cyan)] hover:text-[var(--cyan)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-[var(--line-strong)] disabled:hover:text-[var(--text-dim)]"
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default VisitorTable
