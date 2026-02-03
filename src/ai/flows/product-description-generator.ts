'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating product descriptions for e-commerce listings.
 *
 * It includes the `generateProductDescription` function, which takes product details as input and returns a generated description.
 * Also includes the `ProductDescriptionInput` and `ProductDescriptionOutput` types.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ProductDescriptionInputSchema = z.object({
  title: z.string().describe('The title of the product.'),
  category: z.string().describe('The category of the product.'),
  keywords: z.string().describe('Keywords related to the product, comma separated.'),
  targetAudience: z.string().describe('The target audience for the product.'),
  platform: z.enum(['shopee', 'mercadolivre']).describe('The e-commerce platform.'),
});

export type ProductDescriptionInput = z.infer<typeof ProductDescriptionInputSchema>;

const ProductDescriptionOutputSchema = z.object({
  description: z.string().describe('The generated product description.'),
});

export type ProductDescriptionOutput = z.infer<typeof ProductDescriptionOutputSchema>;

export async function generateProductDescription(input: ProductDescriptionInput): Promise<ProductDescriptionOutput> {
  return productDescriptionFlow(input);
}

const productDescriptionPrompt = ai.definePrompt({
  name: 'productDescriptionPrompt',
  input: {schema: ProductDescriptionInputSchema},
  output: {schema: ProductDescriptionOutputSchema},
  prompt: `You are an expert copywriter specializing in creating compelling product descriptions for e-commerce listings.

  Using the information provided, generate a product description optimized for the specified platform and target audience.

  Title: {{{title}}}
  Category: {{{category}}}
  Keywords: {{{keywords}}}
  Target Audience: {{{targetAudience}}}
  Platform: {{{platform}}}

  Description:`, // Removed triple curly braces around the last description to make it an output field.
});

const productDescriptionFlow = ai.defineFlow(
  {
    name: 'productDescriptionFlow',
    inputSchema: ProductDescriptionInputSchema,
    outputSchema: ProductDescriptionOutputSchema,
  },
  async input => {
    const {output} = await productDescriptionPrompt(input);
    return output!;
  }
);
