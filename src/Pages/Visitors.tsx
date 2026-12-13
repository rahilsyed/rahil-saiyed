import React from 'react'
import { _deleteVisitorData, _getVisitorsData, _updateIpManually } from '../data-services/visitor';
import { toast } from 'react-toastify';
import VisitorMap, { toLatLng } from '../components/VisitorMap/VisitorMap';
import { StatCard, StatCardSkeleton } from '../components/Visitors/StatCard';
import VisitorTable from '../components/Visitors/VisitorTable';
import VisitorDetailsModal from '../components/Visitors/VisitorDetailsModal';
import { getDeviceType, getSource, isToday, type Visitor } from '../utilities/visitor';
import DeleteModal from '../components/Modal/DeleteModal';
import UpdateIp from '../components/Modal/UpdateIp';

const getStats = (visitors: Visitor[]) => {
  const total = visitors.length;
  const unique = new Set(visitors.map(v => v.ip)).size;
  const today = visitors.filter(v => isToday(v.createdAt)).length;
  const mobile = visitors.filter(v => getDeviceType(v.browserData?.userAgent) !== 'Desktop').length;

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
    { label: 'Mobile', value: total ? `${Math.round((mobile / total) * 100)}%` : '0%', hint: `${mobile} phones & tablets` },
    { label: 'Top Source', value: topSource, hint: `${topSourceCount} visits` },
  ];
}

const Visitors = () => {
  const [data, setData] = React.useState<Visitor[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selected, setSelected] = React.useState<Visitor | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = React.useState(false);
  const [selectedRecordToDelete, setSelectedRecordToDelete] = React.useState<string | null>(null);
  const [isIPModalOpen, setIsIPModalOpen] = React.useState(false);
  const [selectIpRecord, setSelectIpRecord] = React.useState<Visitor | null>(null)
  console.log("selected", selectIpRecord);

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

  const handleUpdateIp = async (lat: string, long: string) => {
    if (!selectIpRecord) return;
    try {
      const response = await _updateIpManually(selectIpRecord._id, lat, long);
      setIsIPModalOpen(false);
      setSelectIpRecord(null)
      fetchVisitorsData()
      toast.success(response.message)
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const stats = React.useMemo(() => getStats(data), [data]);
  const locations = React.useMemo(() => data.map(v => v.location), [data]);
  const mappedVisits = locations.filter(l => toLatLng(l)).length;
  const closeModal = React.useCallback(() => setSelected(null), []);
  const handleDelete = async () => {
    if (!selectedRecordToDelete) return;
    try {
      await _deleteVisitorData(selectedRecordToDelete);
      setData(prev => prev.filter(v => v._id !== selectedRecordToDelete));
      toast.success('Data Deleted successfully')
    } catch (err: any) {
      toast.error(err.message)
    } finally {
      setIsDeleteModalOpen(false);
      setSelectedRecordToDelete(null);
    }
  }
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
      <div className="border border-[var(--line-strong)] bg-[var(--bg-panel)] rounded-sm overflow-hidden mb-6">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--line-strong)]">
          <div className="font-mono text-[10px] tracking-widest uppercase text-[var(--text-dim)]">Visitor Map</div>
          <div className="font-mono text-[11px] text-[var(--text-muted)]">{mappedVisits} of {data.length} visits located</div>
        </div>
        {/* "isolate" keeps Leaflet's high z-index layers below the mobile sidebar */}
        <div className="relative isolate h-[320px] md:h-[460px]">
          <VisitorMap locations={locations} />
        </div>
      </div>

      {/* visits list — click a row to see full details */}
      <VisitorTable
        visitors={data}
        loading={loading}
        onSelect={setSelected}
        onSelectIp ={setSelectIpRecord}
        onDeleteClick={setIsDeleteModalOpen}
        onIPClick={setIsIPModalOpen}
        selectedRecordToDelete={setSelectedRecordToDelete}
      />

      {selected && (
        <VisitorDetailsModal
          visitor={selected}
          visitsFromIp={data.filter(v => v.ip === selected.ip).length}
          onClose={closeModal}
        />
      )}
      {
        isDeleteModalOpen && (
          <DeleteModal
            onCancel={() => {
              setIsDeleteModalOpen(false);
              setSelectedRecordToDelete(null);
            }}
            onConfirm={handleDelete}
          />
        )
      }
      {
        isIPModalOpen && (
          <UpdateIp onCancel={
            () => {
              setIsIPModalOpen(false)
              setSelectIpRecord(null)
            }
          }
          visitor={selectIpRecord}
            onConfirm={handleUpdateIp}
          />
        )
      }
    </div>
  )
}

export default Visitors
