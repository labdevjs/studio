'use server';

import { z } from 'zod';
import { aiPoweredOptimalPath, AIPoweredOptimalPathOutput } from '@/ai/flows/ai-powered-optimal-path';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const schema = z.object({
  mapImage: z
    .instanceof(File)
    .refine((file) => file.size <= MAX_FILE_SIZE, `Max image size is 5MB.`)
    .refine(
      (file) => ACCEPTED_IMAGE_TYPES.includes(file.type),
      'Only .jpg, .jpeg, .png and .webp formats are supported.'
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
      message: 'Validation failed. Please check your inputs.',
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
      message: 'Optimal path generated successfully.',
      data: result,
    };
  } catch (error) {
    console.error('Error generating optimal path:', error);
    return {
      message: 'An unexpected error occurred.',
      errors: { _form: ['Failed to generate optimal path. Please try again.'] },
    };
  }
}
