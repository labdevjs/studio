'use client';

import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { MapData } from '@/lib/types';
import ReactDOMServer from 'react-dom/server';
import { Send } from 'lucide-react';

// Fix for default marker icon issue with webpack
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Custom icon for drones
const droneIcon = L.divIcon({
  html: ReactDOMServer.renderToString(<Send className="h-5 w-5 text-primary" />),
  className: 'bg-transparent border-0',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

interface MapDisplayProps {
  mapData: MapData;
}

export default function MapDisplay({ mapData: { locations, drones } }: MapDisplayProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.LayerGroup>(new L.LayerGroup());

  useEffect(() => {
    if (mapContainerRef.current && !mapRef.current) {
      // Initialize map only if it doesn't exist
      const map = L.map(mapContainerRef.current).setView([40.7128, -74.006], 2);
      mapRef.current = map;

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      // Add the layer group for markers to the map
      markersRef.current.addTo(map);
    }

    const map = mapRef.current;
    if (map) {
      // Clear existing markers and polygons
      markersRef.current.clearLayers();

      // Add location markers and polygon
      if (locations.length > 0) {
        locations.forEach((loc, index) => {
          L.marker([loc.lat, loc.lng])
            .addTo(markersRef.current)
            .bindPopup(
              `Ubicación ${index + 1} <br /> Lat: ${loc.lat.toFixed(
                4
              )}, Lng: ${loc.lng.toFixed(4)}`
            );
        });

        if (locations.length > 1) {
            const polygon = L.polygon(locations.map(loc => [loc.lat, loc.lng]), { color: 'blue' });
            polygon.addTo(markersRef.current);
        }

        // Fit bounds to markers
        const bounds = new L.LatLngBounds(
          locations.map((loc) => [loc.lat, loc.lng])
        );
        if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [50, 50] });
        }
      }
      
      // Add drone markers
      if (drones && drones.length > 0) {
          drones.forEach((drone, index) => {
              L.marker([drone.lat, drone.lng], { icon: droneIcon })
                .addTo(markersRef.current)
                .bindPopup(`Dron ${index + 1}`);
          });
      }

    }

  }, [locations, drones]);

  return (
    <div
      ref={mapContainerRef}
      className="h-full w-full rounded-lg overflow-hidden border shadow-md"
    />
  );
}
