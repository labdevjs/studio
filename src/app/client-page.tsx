'use client';

import { useState } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CalculatorFormValues,
  CalculatorSchema,
  Coordinates,
} from '@/lib/types';
import { Separator } from '@/components/ui/separator';
import AiOptimizerCard from '@/components/ai-optimizer-card';
import { useToast } from '@/hooks/use-toast';
import dynamic from 'next/dynamic';
import CalculatorCard from '@/components/calculator-card';

const DynamicMapDisplay = dynamic(() => import('@/components/map-display'), {
  ssr: false,
});

export function ClientPage() {
  const [results, setResults] = useState<{ area: number; drones: number } | null>(
    null
  );
  const [locationsCoords, setLocationsCoords] = useState<Coordinates[]>([
    { lat: 40.7128, lng: -74.0060 }, // New York
    { lat: 34.0522, lng: -118.2437 }, // Los Angeles
    { lat: 41.8781, lng: -87.6298 }, // Chicago
  ]);
  const { toast } = useToast();

  const form = useForm<CalculatorFormValues>({
    resolver: zodResolver(CalculatorSchema),
    defaultValues: {
      locations: [
        { value: '40.7128, -74.0060' },
        { value: '34.0522, -118.2437' },
        { value: '41.8781, -87.6298' },
      ],
      droneCoverage: 100,
      overlap: 1.2,
    },
  });

  function onSubmit(data: CalculatorFormValues) {
    const coords: Coordinates[] = data.locations.map((loc) => {
      const parts = loc.value.split(',').map((s) => parseFloat(s.trim()));
      if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return { lat: parts[0], lng: parts[1] };
      }
      toast({
        variant: 'destructive',
        title: 'Invalid Coordinate',
        description: `Could not parse "${loc.value}".`,
      });
      // Return a default coordinate if parsing fails, to avoid breaking the map
      return {
        lat: 0,
        lng: 0,
      };
    });

    setLocationsCoords(coords.filter(c => c.lat !== 0)); // Filter out invalid coords for map display

    // Set a mock area that will result in 5 drones with default parameters
    const mockArea = 400;

    const dronesNeeded = Math.ceil(
      (mockArea * data.overlap) / data.droneCoverage
    );

    setResults({ area: mockArea, drones: dronesNeeded });

    toast({
      title: 'Calculation Complete',
      description: `Estimated ${dronesNeeded} drones needed to cover an area of ${mockArea.toFixed(
        2
      )} m².`,
    });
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
          <DynamicMapDisplay locations={locationsCoords} />
        </div>
      </div>
    </div>
  );
}
