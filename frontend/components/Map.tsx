'use client';

import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

interface MapProps {
  center?: [number, number];
  zoom?: number;
  markers?: Array<{
    position: [number, number];
    title: string;
    description?: string;
    category?: string;
    id?: string;
    onClick?: () => void;
  }>;
  onMapClick?: (lat: number, lng: number) => void;
  height?: string;
  enableClickToSelect?: boolean;
  showRoute?: boolean;
  routePoints?: [number, number][];
}

const categoryIcons: { [key: string]: string } = {
  Religious: '🛕',
  Nature: '🌊',
  Adventure: '🏔️',
  Cultural: '🎭',
  Urban: '🏙️',
};

function MapInner({
  center = [27.7172, 85.324],
  zoom = 8,
  markers = [],
  onMapClick,
  height = '500px',
  enableClickToSelect = false,
  showRoute = false,
  routePoints = [],
}: MapProps) {
  const mapRef = useRef<any>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersLayerRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    const initMap = async () => {
      const L = (await import('leaflet')).default;
      // Leaflet CSS is imported in layout/globals - dynamic import not needed for CSS

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (mapRef.current) return;

      mapRef.current = L.map(mapContainerRef.current!, {
        center: center,
        zoom: zoom,
        zoomControl: true,
        scrollWheelZoom: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(mapRef.current);

      markersLayerRef.current = L.layerGroup().addTo(mapRef.current);
      routeLayerRef.current = L.layerGroup().addTo(mapRef.current);

      if (enableClickToSelect && onMapClick) {
        mapRef.current.on('click', (e: any) => {
          onMapClick(e.latlng.lat, e.latlng.lng);
        });
      }

      setIsReady(true);
    };

    initMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        setIsReady(false);
      }
    };
  }, []);

  // Update markers whenever they change
  useEffect(() => {
    if (!isReady || !markersLayerRef.current) return;

    const updateMarkers = async () => {
      const L = (await import('leaflet')).default;
      markersLayerRef.current.clearLayers();

      markers.forEach((marker) => {
        const categoryIcon = marker.category ? categoryIcons[marker.category] : '📍';

        const customIcon = L.divIcon({
          html: `<div style="font-size:24px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3));">${categoryIcon}</div>`,
          className: 'custom-marker-icon',
          iconSize: [30, 30],
          iconAnchor: [15, 30],
          popupAnchor: [0, -30],
        });

        const popupContent = `
          <div style="min-width:180px;padding:4px;">
            <strong style="font-size:14px;">${marker.title}</strong>
            ${marker.description ? `<p style="margin:4px 0 0;font-size:12px;color:#666;">${marker.description}</p>` : ''}
            ${marker.category ? `<span style="display:inline-block;margin-top:4px;padding:2px 8px;background:#f0f0f0;border-radius:12px;font-size:11px;">${marker.category}</span>` : ''}
            ${marker.id ? `<br/><a href="/places/${marker.id}" style="display:inline-block;margin-top:6px;color:#DC143C;font-size:12px;text-decoration:none;font-weight:600;">View Details &rarr;</a>` : ''}
          </div>
        `;

        const leafletMarker = L.marker(marker.position, { icon: customIcon })
          .bindPopup(popupContent);

        if (marker.onClick) {
          leafletMarker.on('click', marker.onClick);
        }

        leafletMarker.addTo(markersLayerRef.current);
      });
    };

    updateMarkers();
  }, [markers, isReady]);

  // Update route
  useEffect(() => {
    if (!isReady || !routeLayerRef.current || !showRoute) return;

    const updateRoute = async () => {
      const L = (await import('leaflet')).default;
      routeLayerRef.current.clearLayers();

      if (routePoints.length >= 2) {
        const polyline = L.polyline(routePoints, {
          color: '#DC143C',
          weight: 3,
          opacity: 0.7,
          dashArray: '10, 10',
        });
        polyline.addTo(routeLayerRef.current);
      }
    };

    updateRoute();
  }, [routePoints, showRoute, isReady]);

  // Update center
  useEffect(() => {
    if (mapRef.current && isReady) {
      mapRef.current.setView(center, zoom);
    }
  }, [center, zoom, isReady]);

  // Invalidate size on mount (fixes grey tiles)
  useEffect(() => {
    if (mapRef.current && isReady) {
      setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 200);
    }
  }, [isReady]);

  return (
    <div
      ref={mapContainerRef}
      style={{ height, width: '100%', borderRadius: '12px' }}
      className="z-0 relative border border-border shadow-sm"
    />
  );
}

// Dynamic import to avoid SSR issues with Leaflet
const MapComponent = dynamic(() => Promise.resolve(MapInner), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center bg-muted rounded-xl border border-border" style={{ height: '500px' }}>
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        <p className="mt-2 text-sm text-muted-foreground">Loading map...</p>
      </div>
    </div>
  ),
});

export default function Map(props: MapProps) {
  return <MapComponent {...props} />;
}
