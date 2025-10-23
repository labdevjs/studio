'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import type { Coordinates } from '@/lib/types';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});


interface MapDisplayProps {
  locations: Coordinates[];
}

export default function MapDisplay({ locations }: MapDisplayProps) {
  const defaultCenter: [number, number] = [40.7128, -74.006];
  
  // Calculate center of locations
  const center: [number, number] = locations.length > 0
    ? locations.reduce((acc, loc) => ([
        acc[0] + loc.lat / locations.length,
        acc[1] + loc.lng / locations.length,
      ]), [0, 0] as [number, number])
    : defaultCenter;

  const zoom = locations.length > 0 ? 5 : 2;

  return (
    <div className="h-96 w-full rounded-lg overflow-hidden border shadow-md">
      <MapContainer center={center} zoom={zoom} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {locations.map((loc, index) => (
          <Marker key={index} position={[loc.lat, loc.lng]}>
             <Popup>
              Location {index + 1} <br /> Lat: {loc.lat.toFixed(4)}, Lng: {loc.lng.toFixed(4)}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
