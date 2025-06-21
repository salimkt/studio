'use server';

/**
 * @fileOverview Generates reorder recommendations based on stock levels and sales data.
 *
 * - generateReorderSuggestions - A function that generates reorder suggestions.
 * - ReorderSuggestionsInput - The input type for the generateReorderSuggestions function.
 * - ReorderSuggestionsOutput - The return type for the generateReorderSuggestions function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReorderSuggestionsInputSchema = z.object({
  stockLevels: z.record(z.number()).describe('Current stock levels for each product (SKU as key).'),
  salesData: z.record(z.number()).describe('Sales data for each product (SKU as key).'),
  reorderPoint: z.record(z.number()).describe('Reorder point for each product (SKU as key).'),
  leadTimeDays: z.number().describe('The lead time in days for restocking products.'),
});
export type ReorderSuggestionsInput = z.infer<typeof ReorderSuggestionsInputSchema>;

const ReorderSuggestionsOutputSchema = z.record(z.number()).describe('Reorder recommendations for each product (SKU as key).');
export type ReorderSuggestionsOutput = z.infer<typeof ReorderSuggestionsOutputSchema>;

export async function generateReorderSuggestions(input: ReorderSuggestionsInput): Promise<ReorderSuggestionsOutput> {
  return reorderSuggestionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'reorderSuggestionsPrompt',
  input: {schema: ReorderSuggestionsInputSchema},
  output: {schema: ReorderSuggestionsOutputSchema},
  prompt: `You are an inventory management expert. Based on the current stock levels, sales data, and reorder points, you will suggest the optimal reorder quantities for each product to avoid stockouts.

  The output should be a JSON object where each key is a SKU of the product, and value represents quantity to reorder.

  Current Stock Levels: {{{JSON.stringify(stockLevels)}}
  Sales Data (units sold): {{{JSON.stringify(salesData)}}}
  Reorder Points: {{{JSON.stringify(reorderPoint)}}}
  Lead Time (days): {{{leadTimeDays}}}

  Consider the lead time when calculating reorder quantities.  Provide only the JSON.  Do not include any prose. If the sales data is empty assume the quantity to reorder is equal to the reorder point.
  `,
});

const reorderSuggestionsFlow = ai.defineFlow(
  {
    name: 'reorderSuggestionsFlow',
    inputSchema: ReorderSuggestionsInputSchema,
    outputSchema: ReorderSuggestionsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
