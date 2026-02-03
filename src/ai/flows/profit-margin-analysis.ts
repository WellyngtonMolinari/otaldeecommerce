'use server';

/**
 * @fileOverview A profit margin analysis AI agent.
 *
 * - analyzeProfitMargin - A function that handles the profit margin analysis process.
 * - AnalyzeProfitMarginInput - The input type for the analyzeProfitMargin function.
 * - AnalyzeProfitMarginOutput - The return type for the analyzeProfitMargin function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeProfitMarginInputSchema = z.object({
  salesData: z
    .string()
    .describe(
      'Historical sales data, preferably in CSV format, but other formats like JSON are acceptable as well. The data should include product names, sale prices, cost prices, and quantities sold.'
    ),
  analysisType: z
    .string()
    .default('trends')
    .describe(
      'The type of analysis to perform. Options include trends, areas for improvement, pricing strategy effectiveness, or a comprehensive overview.'
    ),
});

export type AnalyzeProfitMarginInput = z.infer<typeof AnalyzeProfitMarginInputSchema>;

const AnalyzeProfitMarginOutputSchema = z.object({
  analysisResult: z.string().describe('The analysis of the profit margin data.'),
});

export type AnalyzeProfitMarginOutput = z.infer<typeof AnalyzeProfitMarginOutputSchema>;

export async function analyzeProfitMargin(
  input: AnalyzeProfitMarginInput
): Promise<AnalyzeProfitMarginOutput> {
  return analyzeProfitMarginFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeProfitMarginPrompt',
  input: {schema: AnalyzeProfitMarginInputSchema},
  output: {schema: AnalyzeProfitMarginOutputSchema},
  prompt: `You are an expert in e-commerce profit margin analysis. Your goal is to analyze sales data and provide insights.

Sales Data: {{{salesData}}}

Analysis Type: {{{analysisType}}}

Based on the sales data provided, perform the following analysis: {{{analysisType}}}. Identify key trends, potential areas for improvement in pricing strategy, and overall effectiveness. Provide actionable recommendations.
`,
});

const analyzeProfitMarginFlow = ai.defineFlow(
  {
    name: 'analyzeProfitMarginFlow',
    inputSchema: AnalyzeProfitMarginInputSchema,
    outputSchema: AnalyzeProfitMarginOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
