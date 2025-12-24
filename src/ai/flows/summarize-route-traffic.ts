'use server';
/**
 * @fileOverview Summarizes traffic conditions on a selected route using relevant traffic cameras.
 *
 * - summarizeRouteTraffic - A function to summarize traffic conditions on a route.
 * - SummarizeRouteTrafficInput - The input type for summarizeRouteTraffic function.
 * - SummarizeRouteTrafficOutput - The return type for summarizeRouteTraffic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeRouteTrafficInputSchema = z.object({
  routeDescription: z.string().describe('A description of the route to summarize traffic for.'),
  cameraDetails: z.array(
    z.object({
      name: z.string().describe('Name of the camera.'),
      description: z.string().describe('Description of the camera.'),
      imageUrl: z.string().describe('URL of the camera image.'),
    })
  ).describe('Details of the cameras along the route, including name, description, and image URL.'),
});
export type SummarizeRouteTrafficInput = z.infer<typeof SummarizeRouteTrafficInputSchema>;

const SummarizeRouteTrafficOutputSchema = z.object({
  trafficSummary: z.string().describe('A summary of the traffic conditions on the route.'),
});
export type SummarizeRouteTrafficOutput = z.infer<typeof SummarizeRouteTrafficOutputSchema>;

export async function summarizeRouteTraffic(input: SummarizeRouteTrafficInput): Promise<SummarizeRouteTrafficOutput> {
  return summarizeRouteTrafficFlow(input);
}

const summarizeRouteTrafficPrompt = ai.definePrompt({
  name: 'summarizeRouteTrafficPrompt',
  input: {schema: SummarizeRouteTrafficInputSchema},
  output: {schema: SummarizeRouteTrafficOutputSchema},
  prompt: `You are a traffic reporter summarizing traffic conditions for a given route based on information from traffic cameras.

  Route Description: {{{routeDescription}}}

  Camera Details:
  {{#each cameraDetails}}
  Name: {{{name}}}, Description: {{{description}}}, Image URL: {{{imageUrl}}}
  {{/each}}

  Please provide a concise summary of the traffic conditions on this route.
  `, //Handlebars template here!
});

const summarizeRouteTrafficFlow = ai.defineFlow(
  {
    name: 'summarizeRouteTrafficFlow',
    inputSchema: SummarizeRouteTrafficInputSchema,
    outputSchema: SummarizeRouteTrafficOutputSchema,
  },
  async input => {
    const {output} = await summarizeRouteTrafficPrompt(input);
    return output!;
  }
);
