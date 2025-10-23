'use server';

import { z } from 'zod';
import { aiPoweredOptimalPath, AIPoweredOptimalPathOutput } from '@/ai/flows/ai-powered-optimal-path';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const schema = z.object({
  mapImage: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, `El tamaño máximo de la imagen es 5MB.`)
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Solo se admiten los formatos .jpg, .jpeg, .png y .webp.'
    ),
  droneCoverageArea: z.coerce.number().min(1),
  overlapFactor: z.coerce.number().min(0),
  corridorWidth: z.coerce.number().min(1),
});

export type FormState = {
  message: string;
  data?: AIPoweredOptimalPathOutput;
  errors?: {
    mapImage?: string[];
    droneCoverageArea?: string[];
    overlapFactor?: string[];
    corridorWidth?: string[];
    _form?: string[];
  };
};

async function fileToDataURI(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  return `data:${file.type};base64,${buffer.toString('base64')}`;
}

export async function generateOptimalPath(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = schema.safeParse({
    mapImage: formData.get('mapImage'),
    droneCoverageArea: formData.get('droneCoverageArea'),
    overlapFactor: formData.get('overlapFactor'),
    corridorWidth: formData.get('corridorWidth'),
  });

  if (!validatedFields.success) {
    return {
      message: 'La validación falló. Por favor, revisa tus entradas.',
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }

  try {
    const mapDataUri = await fileToDataURI(validatedFields.data.mapImage);

    const result = await aiPoweredOptimalPath({
      mapDataUri,
      droneCoverageArea: validatedFields.data.droneCoverageArea,
      overlapFactor: validatedFields.data.overlapFactor,
      corridorWidth: validatedFields.data.corridorWidth,
    });

    return {
      message: 'Ruta óptima generada con éxito.',
      data: result,
    };
  } catch (error) {
    console.error('Error generando la ruta óptima:', error);
    return {
      message: 'Ocurrió un error inesperado.',
      errors: { _form: ['No se pudo generar la ruta óptima. Por favor, inténtalo de nuevo.'] },
    };
  }
}
