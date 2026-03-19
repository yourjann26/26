'use server';
/**
 * @fileOverview An AI agent that suggests relevant tags for note content.
 *
 * - suggestTags - A function that handles the tag suggestion process.
 * - SuggestTagsInput - The input type for the suggestTags function.
 * - SuggestTagsOutput - The return type for the suggestTags function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTagsInputSchema = z.object({
  noteContent: z
    .string()
    .describe('The content of the note for which to suggest tags.'),
});
export type SuggestTagsInput = z.infer<typeof SuggestTagsInputSchema>;

const SuggestTagsOutputSchema = z.object({
  tags: z.array(z.string()).describe('A list of suggested tags for the note.'),
});
export type SuggestTagsOutput = z.infer<typeof SuggestTagsOutputSchema>;

export async function suggestTags(
  input: SuggestTagsInput
): Promise<SuggestTagsOutput> {
  return aiTaggingAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTagsPrompt',
  input: {schema: SuggestTagsInputSchema},
  output: {schema: SuggestTagsOutputSchema},
  prompt: `You are an AI assistant specialized in organizing notes. Your task is to analyze the provided note content and suggest relevant, concise, and descriptive tags.

Only output a JSON object with a single field named 'tags', which is an array of strings. Do not include any other text.

Note Content: {{{noteContent}}}`,
});

const aiTaggingAssistantFlow = ai.defineFlow(
  {
    name: 'aiTaggingAssistantFlow',
    inputSchema: SuggestTagsInputSchema,
    outputSchema: SuggestTagsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
