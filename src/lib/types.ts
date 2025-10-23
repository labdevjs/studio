import { z } from 'zod';

export const CalculatorSchema = z.object({
  locations: z.array(z.object({
    value: z.string().min(1, 'Location cannot be empty.'),
  })).min(1).max(3, 'You can add a maximum of 3 locations.'),
  droneCoverage: z.number().min(1, 'Drone coverage must be at least 1.'),
  overlap: z.number().min(0).max(2),
});

export type CalculatorFormValues = z.infer<typeof CalculatorSchema>;

export type Coordinates = {
  lat: number;
  lng: number;
};

export type MapData = {
  locations: Coordinates[];
  drones: Coordinates[];
}
