'use server';

/**
 * @fileOverview An AI-powered tool that considers obstacle and topographical data to estimate optimal flight paths.
 *
 * - aiPoweredOptimalPath - A function that handles the calculation of optimal drone flight paths.
 * - AIPoweredOptimalPathInput - The input type for the aiPoweredOptimalPath function.
 * - AIPoweredOptimalPathOutput - The return type for the aiPoweredOptimalPath function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIPoweredOptimalPathInputSchema = z.object({
  mapDataUri: z
    .string()
    .describe(
      'A map of the area, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'. This map should include obstacle and topographical data.'
    ),
  droneCoverageArea: z.number().describe('The area a single drone can cover in square meters.'),
  overlapFactor: z.number().describe('The overlap factor between drone coverage areas.'),
  corridorWidth: z.number().describe('The width of the flight corridor in meters.'),
});
export type AIPoweredOptimalPathInput = z.infer<typeof AIPoweredOptimalPathInputSchema>;

const AIPoweredOptimalPathOutputSchema = z.object({
  estimatedFlightPaths: z
    .string() // Changed from array to string
    .describe('Estimated optimal flight paths for the drones, described in a human-readable format.'),
  numberOfDrones: z.number().describe('The number of drones needed to cover the area.'),
});
export type AIPoweredOptimalPathOutput = z.infer<typeof AIPoweredOptimalPathOutputSchema>;

export async function aiPoweredOptimalPath(input: AIPoweredOptimalPathInput): Promise<AIPoweredOptimalPathOutput> {
  return aiPoweredOptimalPathFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiPoweredOptimalPathPrompt',
  input: {schema: AIPoweredOptimalPathInputSchema},
  output: {schema: AIPoweredOptimalPathOutputSchema},
  prompt: `You are an expert in drone flight path optimization.

  Given a map of the area, drone coverage parameters, and flight corridor width, you will estimate the optimal flight paths for a fleet of drones.
  Consider obstacles and topographical data to ensure efficient and safe drone missions.

  Map data: {{media url=mapDataUri}}
  Drone coverage area: {{{droneCoverageArea}}} square meters
  Overlap factor: {{{overlapFactor}}}
  Flight corridor width: {{{corridorWidth}}} meters

  Provide the estimated flight paths in a human-readable format and suggest the minimum number of drones needed.
  Ensure flight paths avoid obstacles, consider topographical changes, and are optimized for efficiency.
  `, // Fixed typo here
});

const aiPoweredOptimalPathFlow = ai.defineFlow(
  {
    name: 'aiPoweredOptimalPathFlow',
    inputSchema: AIPoweredOptimalPathInputSchema,
    outputSchema: AIPoweredOptimalPathOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
