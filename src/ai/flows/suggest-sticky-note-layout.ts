'use server';

/**
 * @fileOverview A flow to suggest an initial layout of sticky notes on the board.
 *
 * - suggestStickyNoteLayout - A function that handles the suggestion of sticky note layout.
 * - SuggestStickyNoteLayoutInput - The input type for the suggestStickyNoteLayout function.
 * - SuggestStickyNoteLayoutOutput - The return type for the suggestStickyNoteLayout function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestStickyNoteLayoutInputSchema = z.object({
  numNotes: z.number().describe('The number of sticky notes to arrange.'),
  boardWidth: z.number().describe('The width of the sticky note board.'),
  boardHeight: z.number().describe('The height of the sticky note board.'),
  noteWidth: z.number().describe('The width of each sticky note.'),
  noteHeight: z.number().describe('The height of each sticky note.'),
});
export type SuggestStickyNoteLayoutInput = z.infer<
  typeof SuggestStickyNoteLayoutInputSchema
>;

const SuggestStickyNoteLayoutOutputSchema = z.array(
  z.object({
    x: z.number().describe('The x coordinate of the sticky note.'),
    y: z.number().describe('The y coordinate of the sticky note.'),
  })
);
export type SuggestStickyNoteLayoutOutput = z.infer<
  typeof SuggestStickyNoteLayoutOutputSchema
>;

export async function suggestStickyNoteLayout(
  input: SuggestStickyNoteLayoutInput
): Promise<SuggestStickyNoteLayoutOutput> {
  return suggestStickyNoteLayoutFlow(input);
}

const suggestStickyNoteLayoutPrompt = ai.definePrompt({
  name: 'suggestStickyNoteLayoutPrompt',
  input: {schema: SuggestStickyNoteLayoutInputSchema},
  output: {schema: SuggestStickyNoteLayoutOutputSchema},
  prompt: `You are an AI that suggests an initial layout for sticky notes on a board.

You will be provided with the number of sticky notes, the board dimensions, and the note dimensions.
Your goal is to suggest x and y coordinates for each sticky note such that they are arranged in a visually pleasing and organized manner, avoiding overlaps.
Consider using a grid-like or spiral arrangement.

Number of sticky notes: {{{numNotes}}}
Board width: {{{boardWidth}}}px
Board height: {{{boardHeight}}}px
Note width: {{{noteWidth}}}px
Note height: {{{noteHeight}}}px

Suggest the layout (x, y coordinates for each sticky note) as a JSON array:
`,
});

const suggestStickyNoteLayoutFlow = ai.defineFlow(
  {
    name: 'suggestStickyNoteLayoutFlow',
    inputSchema: SuggestStickyNoteLayoutInputSchema,
    outputSchema: SuggestStickyNoteLayoutOutputSchema,
  },
  async input => {
    const {output} = await suggestStickyNoteLayoutPrompt(input);
    return output!;
  }
);
