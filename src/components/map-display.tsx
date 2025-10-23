'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { Coordinates } from '@/lib/types';

// Fix for default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapDisplayProps {
  locations: Coordinates[];
}

export default function MapDisplay({ locations }: MapDisplayProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      // Initialize map only if it doesn't exist
      const map = L.map(mapContainerRef.current).setView([40.7128, -74.006], 2);
      mapRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);
    }

    const map = mapRef.current;
    if (map) {
      // Clear existing markers
      map.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          map.removeLayer(layer);
        }
      });
      
      // Add new markers
      if (locations.length > 0) {
        locations.forEach((loc, index) => {
          L.marker([loc.lat, loc.lng])
            .addTo(map)
            .bindPopup(
              `Location ${index + 1} <br /> Lat: ${loc.lat.toFixed(
                4
              )}, Lng: ${loc.lng.toFixed(4)}`
            );
        });

        // Fit bounds to markers
        const bounds = new L.LatLngBounds(
          locations.map((loc) => [loc.lat, loc.lng])
        );
        map.fitBounds(bounds, { padding: [50, 50] });
      }
    }

    // Cleanup on component unmount
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [locations]);

  return (
    <div
      ref={mapContainerRef}
      className="h-[calc(100vh-20rem)] w-full rounded-lg overflow-hidden border shadow-md"
      style={{ height: '100%', width: '100%' }}
    />
  );
}
