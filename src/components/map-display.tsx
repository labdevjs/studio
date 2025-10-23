'use client';

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { Coordinates } from '@/lib/types';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect } from 'react';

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

function MapUpdater({ locations }: { locations: Coordinates[] }) {
    const map = useMap();
    useEffect(() => {
        if (locations.length > 0) {
            const bounds = new L.LatLngBounds(locations.map(loc => [loc.lat, loc.lng]));
            map.fitBounds(bounds, { padding: [50, 50] });
        }
    }, [locations, map]);

    return null;
}

export default function MapDisplay({ locations }: MapDisplayProps) {
  const defaultCenter: [number, number] = [40.7128, -74.006];
  const center: [number, number] = locations.length > 0 ? [locations[0].lat, locations[0].lng] : defaultCenter;
  const zoom = locations.length > 0 ? 5 : 2;

  return (
    <div className="h-[calc(100vh-20rem)] w-full rounded-lg overflow-hidden border shadow-md">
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
        <MapUpdater locations={locations} />
      </MapContainer>
    </div>
  );
}
