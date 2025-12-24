'use server';
/**
 * @fileOverview A traffic analysis AI agent that alerts the user to slow or stopped traffic along their route based on recent camera history.
 *
 * - alertUserToSlowTraffic - A function that analyzes traffic conditions and determines whether to alert the user.
 * - AlertUserToSlowTrafficInput - The input type for the alertUserToSlowTraffic function.
 * - AlertUserToSlowTrafficOutput - The return type for the alertUserToSlowTraffic function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AlertUserToSlowTrafficInputSchema = z.object({
  routeDescription: z
    .string()
    .describe('The description of the route the user is planning to take.'),
  cameraImageUrls: z
    .array(z.string())
    .describe(
      'The URLs of the traffic camera images along the route, as data URIs that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
  cameraDescriptions: z.array(z.string()).describe('The descriptions of the traffic cameras along the route.'),
});
export type AlertUserToSlowTrafficInput = z.infer<typeof AlertUserToSlowTrafficInputSchema>;

const AlertUserToSlowTrafficOutputSchema = z.object({
  shouldAlertUser: z
    .boolean()
    .describe(
      'Whether or not the user should be alerted to slow or stopped traffic on their route.'
    ),
  alertMessage: z
    .string()
    .describe(
      'A message to display to the user if there is slow or stopped traffic on their route.'
    ),
});
export type AlertUserToSlowTrafficOutput = z.infer<typeof AlertUserToSlowTrafficOutputSchema>;

export async function alertUserToSlowTraffic(
  input: AlertUserToSlowTrafficInput
): Promise<AlertUserToSlowTrafficOutput> {
  return alertUserToSlowTrafficFlow(input);
}

const prompt = ai.definePrompt({
  name: 'alertUserToSlowTrafficPrompt',
  input: {schema: AlertUserToSlowTrafficInputSchema},
  output: {schema: AlertUserToSlowTrafficOutputSchema},
  prompt: `You are an AI traffic analyst. You will use the information about the planned route and traffic cameras along the route to determine if the user should be alerted to slow or stopped traffic.

Route Description: {{{routeDescription}}}

{{#each cameraImageUrls}}
Traffic Camera Image: {{media url=this}}
{{/each}}

{{#each cameraDescriptions}}
Traffic Camera Description: {{{this}}}
{{/each}}

Based on the route description, camera images, and camera descriptions, determine whether the user should be alerted to slow or stopped traffic on their route. Set the shouldAlertUser output field to true if the user should be alerted, and false otherwise. If shouldAlertUser is true, provide an alert message that describes the traffic conditions on the route.
`,
});

const alertUserToSlowTrafficFlow = ai.defineFlow(
  {
    name: 'alertUserToSlowTrafficFlow',
    inputSchema: AlertUserToSlowTrafficInputSchema,
    outputSchema: AlertUserToSlowTrafficOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
