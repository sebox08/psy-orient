// Calcul de distance à vol d'oiseau (formule de Haversine) et estimation de trajet.
// Utilisé côté client comme repli quand la fonction SQL structures_nearby n'est pas
// disponible (ex: mode démo sans Supabase configuré).

const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

// Estimation grossière du temps de trajet routier (facteur 1.3 pour la sinuosité, 40km/h moyen en ville/périurbain)
export function estimateTravelTimeMinutes(km: number): number {
  const roadDistance = km * 1.3;
  const avgSpeedKmh = 40;
  return Math.round((roadDistance / avgSpeedKmh) * 60);
}

export function formatTravelTime(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m}`;
}

export function googleMapsDirectionsUrl(destLat: number, destLng: number, destLabel: string): string {
  const params = new URLSearchParams({
    api: "1",
    destination: `${destLat},${destLng}`,
    destination_place_id: "",
    travelmode: "driving",
  });
  return `https://www.google.com/maps/dir/?${params.toString()}&destination_name=${encodeURIComponent(destLabel)}`;
}
