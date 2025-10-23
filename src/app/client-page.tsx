'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CalculatorFormValues,
  CalculatorSchema,
  Coordinates,
} from '@/lib/types';

import { Form } from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

import LocationForm from '@/components/location-form';
import ParametersForm from '@/components/parameters-form';
import ResultsCard from '@/components/results-card';
import MapDisplay from '@/components/map-display';
import AiOptimizerCard from '@/components/ai-optimizer-card';
import { useToast } from '@/hooks/use-toast';
import { Map as MapIcon } from 'lucide-react';
import { APIProvider } from '@vis.gl/react-google-maps';

export function ClientPage() {
  const [results, setResults] = useState<{ area: number; drones: number } | null>(null);
  const [locationsCoords, setLocationsCoords] = useState<Coordinates[]>([]);
  const { toast } = useToast();
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  const form = useForm<CalculatorFormValues>({
    resolver: zodResolver(CalculatorSchema),
    defaultValues: {
      locations: [{ value: '40.7128, -74.0060' }, { value: '34.0522, -118.2437' }],
      droneCoverage: 100,
      overlap: 1.2,
    },
  });

  function onSubmit(data: CalculatorFormValues) {
    // This is a simplified simulation of geocoding and area calculation
    const coords: Coordinates[] = data.locations.map((loc) => {
      const parts = loc.value.split(',').map(s => parseFloat(s.trim()));
      // Basic validation
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return { lat: parts[0], lng: parts[1] };
      }
      // Fallback for non-coord strings - use random coords for demo
      return { lat: Math.random() * 180 - 90, lng: Math.random() * 360 - 180 };
    });

    setLocationsCoords(coords);

    // Placeholder for area calculation (e.g., using Turf.js)
    // For now, a mock calculation
    const mockArea = Math.random() * 10000 + 5000;
    
    const dronesNeeded = Math.ceil(
      (mockArea * data.overlap) / data.droneCoverage
    );

    setResults({ area: mockArea, drones: dronesNeeded });

    toast({
      title: 'Calculation Complete',
      description: `Estimated ${dronesNeeded} drones needed to cover an area of ${mockArea.toFixed(2)} m².`,
    });
  }
  
  if (!apiKey) {
    return (
      <div className="container mx-auto p-4 md:p-8 text-center">
        <div className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-md">
          <h2 className="font-headline text-lg font-bold">Configuration Error</h2>
          <p>Google Maps API key is missing. Please add `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` to your environment variables.</p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <div className="container mx-auto p-4 md:p-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="w-full">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              <div className="lg:col-span-1 space-y-6">
                <LocationForm formControl={form.control} />
                <ParametersForm formControl={form.control} />
                <Button type="submit" className="w-full font-bold">
                  <MapIcon className="mr-2 h-4 w-4" />
                  Calculate Coverage
                </Button>
                <Separator />
                <AiOptimizerCard 
                  defaultDroneCoverage={form.getValues('droneCoverage')} 
                  defaultOverlapFactor={form.getValues('overlap')}
                />
              </div>
              <div className="lg:col-span-2 space-y-8 sticky top-20">
                <MapDisplay locations={locationsCoords} />
                <ResultsCard results={results} />
              </div>
            </div>
          </form>
        </Form>
      </div>
    </APIProvider>
  );
}
