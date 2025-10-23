'use client';

import { useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CalculatorFormValues,
  CalculatorSchema,
  Coordinates,
  MapData,
} from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import AiOptimizerCard from '@/components/ai-optimizer-card';
import { useToast } from '@/hooks/use-toast';
import dynamic from 'next/dynamic';
import CalculatorCard from '@/components/calculator-card';

const DynamicMapDisplay = dynamic(() => import('@/components/map-display'), {
  ssr: false,
});

const defaultLocations: Coordinates[] = [
    { lat: 40.785091, lng: -73.968285 }, // Central Park - Jacqueline Kennedy Onassis Reservoir
    { lat: 40.776927, lng: -73.971875 }, // Central Park - The Lake
    { lat: 40.7688, lng: -73.9818 }, // Central Park - Wollman Rink
];

export function ClientPage() {
  const [results, setResults] = useState<{ area: number; drones: number } | null>(
    null
  );
  const [mapData, setMapData] = useState<MapData>({
    locations: defaultLocations,
    drones: [],
  });
  
  const { toast } = useToast();

  const form = useForm<CalculatorFormValues>({
    resolver: zodResolver(CalculatorSchema),
    defaultValues: {
      locations: defaultLocations.map(loc => ({ value: `${loc.lat}, ${loc.lng}`})),
      droneCoverage: 100,
      overlap: 1.2,
    },
  });

  // This will only run on the client, after initial hydration
  useEffect(() => {
    // Set initial map data on client side to avoid hydration mismatch if Math.random was used server side
    setMapData({
      locations: defaultLocations,
      drones: [],
    });
  }, []);

  function onSubmit(data: CalculatorFormValues) {
    const coords: Coordinates[] = data.locations
      .map((loc) => {
        const parts = loc.value.split(',').map((s) => parseFloat(s.trim()));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
          return { lat: parts[0], lng: parts[1] };
        }
        toast({
          variant: 'destructive',
          title: 'Coordenada no válida',
          description: `No se pudo interpretar "${loc.value}".`,
        });
        return null;
      })
      .filter((c): c is Coordinates => c !== null);

    if (coords.length < data.locations.length) {
      // If some coordinates were invalid, don't proceed with calculation
      setMapData({ locations: coords, drones: [] });
      setResults(null);
      return;
    }

    // A real implementation would calculate the area of the polygon.
    // For this demo, we'll use a mock area.
    const mockArea = 500; // Mock area in square meters

    const dronesNeeded = Math.ceil(
      (mockArea * data.overlap) / data.droneCoverage
    );
    
    setResults({ area: mockArea, drones: dronesNeeded });

    // Generate drone positions within the polygon for visualization
    const droneCoords = generateDroneCoordinates(coords, dronesNeeded);
    setMapData({ locations: coords, drones: droneCoords });

    toast({
      title: 'Cálculo completado',
      description: `Se estiman ${dronesNeeded} drones necesarios para cubrir un área de ${mockArea.toFixed(
        2
      )} m².`,
    });
  }

  // Helper function to check if a point is inside a polygon using the ray-casting algorithm
  function isPointInPolygon(point: Coordinates, polygon: Coordinates[]): boolean {
    let isInside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].lat, yi = polygon[i].lng;
      const xj = polygon[j].lat, yj = polygon[j].lng;
  
      const intersect = ((yi > point.lng) !== (yj > point.lng))
          && (point.lat < (xj - xi) * (point.lng - yi) / (yj - yi) + xi);
      if (intersect) isInside = !isInside;
    }
    return isInside;
  }

  // Helper function to generate evenly distributed coordinates for drones within the polygon
  function generateDroneCoordinates(locations: Coordinates[], count: number): Coordinates[] {
    if (locations.length < 3 || count === 0) return [];

    const latitudes = locations.map(l => l.lat);
    const longitudes = locations.map(l => l.lng);
    const minLat = Math.min(...latitudes);
    const maxLat = Math.max(...latitudes);
    const minLng = Math.min(...longitudes);
    const maxLng = Math.max(...longitudes);

    const validPoints: Coordinates[] = [];
    const gridDensity = Math.ceil(Math.sqrt(count) * 5); // Create a denser grid for more points

    // Create a grid of points within the bounding box
    for (let i = 0; i <= gridDensity; i++) {
      for (let j = 0; j <= gridDensity; j++) {
        const lat = minLat + (maxLat - minLat) * (i / gridDensity);
        const lng = minLng + (maxLng - minLng) * (j / gridDensity);
        const point = { lat, lng };

        if (isPointInPolygon(point, locations)) {
          validPoints.push(point);
        }
      }
    }

    if (validPoints.length === 0) return [];

    // Select 'count' points from the valid grid points
    const drones: Coordinates[] = [];
    const step = Math.max(1, Math.floor(validPoints.length / count));
    for (let i = 0; i < count; i++) {
        const pointIndex = (i * step) % validPoints.length;
        drones.push(validPoints[pointIndex]);
    }
    
    return drones;
  }

  return (
    <div className="container mx-auto p-4 md:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-1 space-y-6">
          <FormProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <CalculatorCard results={results} />
            </form>
          </FormProvider>
          <Separator />
          <AiOptimizerCard
            defaultDroneCoverage={form.getValues('droneCoverage')}
            defaultOverlapFactor={form.getValues('overlap')}
          />
        </div>
        <div className="lg:col-span-2 sticky top-20 h-[calc(100vh-6rem)]">
          <DynamicMapDisplay mapData={mapData} />
        </div>
      </div>
    </div>
  );
}
