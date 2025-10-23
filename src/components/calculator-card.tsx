'use client';

import { useFormContext } from 'react-hook-form';
import LocationForm from '@/components/location-form';
import ParametersForm from '@/components/parameters-form';
import ResultsCard from '@/components/results-card';
import { Button } from '@/components/ui/button';
import { MapIcon } from 'lucide-react';

interface CalculatorCardProps {
  results: { area: number; drones: number } | null;
}

export default function CalculatorCard({ results }: CalculatorCardProps) {
  const { control } = useFormContext();

  return (
    <div className="space-y-6">
      <LocationForm formControl={control} />
      <ParametersForm formControl={control} />
      <Button type="submit" className="w-full font-bold">
        <MapIcon className="mr-2 h-4 w-4" />
        Calculate Coverage
      </Button>
      <ResultsCard results={results} />
    </div>
  );
}
