import { z } from 'zod';

export const CalculatorSchema = z.object({
  locations: z.array(z.object({
    value: z.string().min(1, 'La ubicación no puede estar vacía.'),
  })).min(1).max(3, 'Puedes añadir un máximo de 3 ubicaciones.'),
  droneCoverage: z.number().min(1, 'La cobertura del dron debe ser de al menos 1.'),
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
