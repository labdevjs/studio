'use client';

import { Control } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormField, FormItem, FormControl, FormLabel, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { SlidersHorizontal } from 'lucide-react';
import type { CalculatorFormValues } from '@/lib/types';

interface ParametersFormProps {
  formControl: Control<CalculatorFormValues>;
}

export default function ParametersForm({ formControl }: ParametersFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-lg flex items-center gap-2">
          <SlidersHorizontal className="text-primary" />
          Coverage Parameters
        </CardTitle>
        <CardDescription>
          Adjust the drone and coverage settings for the calculation.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pt-2">
        <FormField
          control={formControl}
          name="droneCoverage"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Drone Coverage Area (m²)</FormLabel>
              <FormControl>
                <Input type="number" {...field} onChange={e => field.onChange(e.target.valueAsNumber)} />
              </FormControl>
              <FormDescription>
                The area a single drone can cover.
              </FormDescription>
            </FormItem>
          )}
        />
        <FormField
          control={formControl}
          name="overlap"
          render={({ field: { value, onChange } }) => (
            <FormItem>
              <FormLabel>Overlap Factor ({value?.toFixed(2)}x)</FormLabel>
              <FormControl>
                <Slider
                  min={1}
                  max={2}
                  step={0.05}
                  value={[value]}
                  onValueChange={(vals) => onChange(vals[0])}
                />
              </FormControl>
              <FormDescription>
                The overlap between adjacent drone coverage areas.
              </FormDescription>
            </FormItem>
          )}
        />
      </CardContent>
    </Card>
  );
}
