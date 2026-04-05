'use client';

import { useEffect, useMemo } from 'react';
import { MapContainer, Marker, Popup, Polyline, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';

export interface ExploreMarker {
  id: string;
  name: string;
  category: string;
  address: string;
  lat: number;
  lng: number;
  rating: number;
}

interface UserExploreMapProps {
  markers: ExploreMarker[];
  selectedMarkerId?: string;
  userLocation?: [number, number] | null;
  onSelectMarker: (markerId: string) => void;
}

const DEFAULT_CENTER: [number, number] = [27.7172, 85.324];

const CATEGORY_COLORS: Record<string, string> = {
  Adventure: '#0f766e',
  Nature: '#0369a1',
  Cultural: '#6d28d9',
  Religious: '#a16207',
  Urban: '#1d4ed8',
};

function createMarkerIcon(category: string, isSelected: boolean) {
  const color = CATEGORY_COLORS[category] || '#0f766e';
  const dotSize = isSelected ? 30 : 28;
  const wrapperSize = isSelected ? 42 : 28;
  const offset = isSelected ? 6 : 0;

  return L.divIcon({
    className: '',
    html: `
      <div style="position:relative;width:${wrapperSize}px;height:${wrapperSize}px;">
        ${
          isSelected
            ? `
              <span style="
                position:absolute;
                inset:0;
                border-radius:999px;
                border:2px solid ${color}55;
                background:${color}12;
              "></span>
            `
            : ''
        }
        <span style="
          position:absolute;
          left:${offset}px;
          top:${offset}px;
          width:${dotSize}px;
          height:${dotSize}px;
          border-radius:999px;
          background:${color};
          border:2px solid rgba(255,255,255,0.95);
          box-shadow:0 8px 18px rgba(15,23,42,0.3);
        "></span>
      </div>
    `,
    iconSize: [wrapperSize, wrapperSize],
    iconAnchor: [wrapperSize / 2, wrapperSize / 2],
  });
}

const userIcon = L.divIcon({
  className: '',
  html: `
    <div class="user-location-marker">
      <div class="pulse-ring"></div>
      <div class="user-dot"></div>
    </div>
  `,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

function FitToData({
  markers,
  userLocation,
}: {
  markers: ExploreMarker[];
  userLocation?: [number, number] | null;
}) {
  const map = useMap();

  useEffect(() => {
    const points: [number, number][] = markers.map((marker) => [marker.lat, marker.lng]);
    if (userLocation) points.push(userLocation);

    if (points.length === 0) {
      map.setView(DEFAULT_CENTER, 7);
      return;
    }

    if (points.length === 1) {
      map.setView(points[0], 13);
      return;
    }

    const bounds = L.latLngBounds(points);
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [map, markers, userLocation]);

  return null;
}

export default function UserExploreMap({
  markers,
  selectedMarkerId,
  userLocation,
  onSelectMarker,
}: UserExploreMapProps) {
  const selectedMarker = useMemo(
    () => markers.find((marker) => marker.id === selectedMarkerId),
    [markers, selectedMarkerId]
  );

  const routeLine = useMemo(() => {
    if (!selectedMarker || !userLocation) return null;
    return [
      userLocation,
      [selectedMarker.lat, selectedMarker.lng] as [number, number],
    ];
  }, [selectedMarker, userLocation]);

  return (
    <MapContainer
      center={DEFAULT_CENTER}
      zoom={7}
      scrollWheelZoom={true}
      className="h-full w-full rounded-xl"
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors &copy; CARTO'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />

      <FitToData markers={markers} userLocation={userLocation} />

      {markers.map((marker) => {
        const isSelected = marker.id === selectedMarkerId;
        return (
          <Marker
            key={marker.id}
            position={[marker.lat, marker.lng]}
            icon={createMarkerIcon(marker.category, isSelected)}
            eventHandlers={{
              click: () => onSelectMarker(marker.id),
            }}
          >
            <Popup>
              <div className="min-w-[180px]">
                <p className="font-semibold">{marker.name}</p>
                <p className="text-xs text-slate-600">{marker.address}</p>
                <p className="mt-1 text-xs">
                  {marker.category} • ⭐ {marker.rating.toFixed(1)}
                </p>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {userLocation && (
        <Marker position={userLocation} icon={userIcon}>
          <Popup>You are here</Popup>
        </Marker>
      )}

      {routeLine && (
        <Polyline
          positions={routeLine}
          pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.8, dashArray: '8 8' }}
        />
      )}
    </MapContainer>
  );
}
