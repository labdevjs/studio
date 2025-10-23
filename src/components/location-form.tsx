'use client';

import { useFieldArray, Control } from 'react-hook-form';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FormField, FormItem, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { MapPin, PlusCircle, Trash2 } from 'lucide-react';
import type { CalculatorFormValues } from '@/lib/types';

interface LocationFormProps {
  formControl: Control<CalculatorFormValues>;
}

export default function LocationForm({ formControl }: LocationFormProps) {
  const { fields, append, remove } = useFieldArray({
    control: formControl,
    name: 'locations',
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline text-lg flex items-center gap-2">
          <MapPin className="text-primary" />
          Coverage Area Locations
        </CardTitle>
        <CardDescription>
          Enter 1 to 3 locations as "lat, long" or addresses.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {fields.map((field, index) => (
          <FormField
            key={field.id}
            control={formControl}
            name={`locations.${index}.value`}
            render={({ field }) => (
              <FormItem>
                <div className="flex items-center gap-2">
                  <FormControl>
                    <Input placeholder={`Location ${index + 1}`} {...field} />
                  </FormControl>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(index)}
                      aria-label="Remove location"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={() => append({ value: '' })}
          disabled={fields.length >= 3}
        >
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Location
        </Button>
      </CardContent>
    </Card>
  );
}
