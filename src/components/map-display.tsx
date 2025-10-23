'use client';

import { Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import type { Coordinates } from '@/lib/types';

interface MapDisplayProps {
  locations: Coordinates[];
}

export default function MapDisplay({ locations }: MapDisplayProps) {
  const defaultCenter = { lat: 40.7128, lng: -74.006 };
  
  // Calculate center of locations
  const center = locations.length > 0
    ? locations.reduce((acc, loc) => ({
        lat: acc.lat + loc.lat / locations.length,
        lng: acc.lng + loc.lng / locations.length,
      }), { lat: 0, lng: 0 })
    : defaultCenter;

  const zoom = locations.length > 0 ? 5 : 2;

  return (
    <div className="h-96 w-full rounded-lg overflow-hidden border shadow-md">
      <Map
        defaultCenter={defaultCenter}
        center={center}
        zoom={zoom}
        mapId="drone_mapper_map"
        gestureHandling={'greedy'}
        disableDefaultUI={true}
      >
        {locations.map((loc, index) => (
          <AdvancedMarker key={index} position={loc}>
            <Pin
              background={'hsl(var(--primary))'}
              borderColor={'white'}
              glyphColor={'white'}
            />
          </AdvancedMarker>
        ))}
      </Map>
    </div>
  );
}
