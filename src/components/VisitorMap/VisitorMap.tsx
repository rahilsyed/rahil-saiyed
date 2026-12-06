import { useEffect, useMemo } from 'react'
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet'
import type { LatLngTuple } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import useTheme from '../../hooks/useTheme'

// The API stores lat / long as strings (e.g. "23.0276"), so both forms are accepted
export type VisitorLocation = { lat: number | string; long: number | string }

type MapPoint = { position: LatLngTuple; visits: number }

const DEFAULT_CENTER: LatLngTuple = [20, 0];
const DEFAULT_ZOOM = 2;

// Free OpenStreetMap tiles (no API key). In dark mode a CSS filter darkens them (see .map-tiles-dark in index.css)
const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

// Converts a location to a [lat, long] number pair, or null if it is missing / not a valid number
export const toLatLng = (location?: VisitorLocation): LatLngTuple | null => {
  if (location?.lat == null || location?.long == null) return null;
  const lat = Number(location.lat);
  const long = Number(location.long);
  return Number.isFinite(lat) && Number.isFinite(long) ? [lat, long] : null;
}

// Visits from the same place share one marker, sized by how many visits it has
const groupByLocation = (locations: (VisitorLocation | undefined)[]): MapPoint[] => {
  const groups = new Map<string, MapPoint>();
  locations.map(toLatLng).forEach(position => {
    if (!position) return;
    const [lat, long] = position;
    const key = `${lat.toFixed(3)},${long.toFixed(3)}`;
    const group = groups.get(key);
    if (group) group.visits += 1;
    else groups.set(key, { position: [lat, long], visits: 1 });
  });
  return [...groups.values()];
}

// Zooms the map so every marker is in view
const FitToPoints = ({ points }: { points: MapPoint[] }) => {
  const map = useMap();
  useEffect(() => {
    if (!points.length) return;
    map.fitBounds(points.map(p => p.position), { padding: [40, 40], maxZoom: 6 });
  }, [map, points]);
  return null;
}

const VisitorMap = ({ locations }: { locations: (VisitorLocation | undefined)[] }) => {
  const { theme } = useTheme();
  const points = useMemo(() => groupByLocation(locations), [locations]);

  return (
    <MapContainer center={DEFAULT_CENTER} zoom={DEFAULT_ZOOM} minZoom={2} worldCopyJump scrollWheelZoom className="h-full w-full">
      <TileLayer key={theme} url={TILE_URL} attribution={ATTRIBUTION} maxZoom={19} className={theme === 'light' ? '' : 'map-tiles-dark'} />
      <FitToPoints points={points} />
      {points.map(point => (
        <CircleMarker
          key={point.position.join(',')}
          center={point.position}
          radius={6 + Math.min(point.visits, 20) * 0.6}
          pathOptions={{ className: 'visitor-marker', weight: 1.5, fillOpacity: 0.35 }}
        >
          <Tooltip direction="top" offset={[0, -6]} className="visitor-tooltip">
            {point.visits} {point.visits === 1 ? 'visit' : 'visits'}
          </Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}

export default VisitorMap
