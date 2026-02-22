// Haversine formula to calculate distance between two coordinates
export function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in km
}

// Get nearby attractions within a certain radius
export function getNearbyAttractions<T extends { location?: { coordinates?: [number, number] } }>(
  centerLat: number,
  centerLng: number,
  attractions: T[],
  radiusKm: number = 50
): (T & { distance: number })[] {
  return attractions
    .filter((attraction) => attraction.location?.coordinates)
    .map((attraction) => {
      const [lng, lat] = attraction.location!.coordinates!;
      const distance = getDistance(centerLat, centerLng, lat, lng);
      return { ...attraction, distance };
    })
    .filter((attraction) => attraction.distance <= radiusKm)
    .sort((a, b) => a.distance - b.distance);
}

// Format distance for display
export function formatDistance(km: number): string {
  if (km < 1) {
    return `${Math.round(km * 1000)}m`;
  }
  return `${km.toFixed(1)}km`;
}

// Nepal bounds for map restrictions
export const NEPAL_BOUNDS: [[number, number], [number, number]] = [
  [26.3479, 80.0586], // Southwest
  [30.4469, 88.2015], // Northeast
];

// Popular cities in Nepal with coordinates
export const NEPAL_CITIES = [
  { name: 'Kathmandu', coordinates: [27.7172, 85.324] as [number, number] },
  { name: 'Pokhara', coordinates: [28.2096, 83.9856] as [number, number] },
  { name: 'Chitwan', coordinates: [27.5291, 84.3542] as [number, number] },
  { name: 'Lumbini', coordinates: [27.4833, 83.2833] as [number, number] },
  { name: 'Everest Base Camp', coordinates: [28.0026, 86.8528] as [number, number] },
  { name: 'Annapurna', coordinates: [28.5967, 83.8203] as [number, number] },
];
