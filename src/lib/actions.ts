"use server";

import { z } from "zod";
import { generateReorderSuggestions } from "@/ai/flows/reorder-suggestions";

export const reorderFormSchema = z.object({
  stockLevels: z.string().min(1, "Stock levels are required."),
  salesData: z.string().min(1, "Sales data is required."),
  reorderPoint: z.string().min(1, "Reorder points are required."),
  leadTimeDays: z.coerce.number().min(0, "Lead time must be a positive number."),
});

export type ReorderFormState = {
  message: string;
  suggestions?: Record<string, number>;
  errors?: {
    stockLevels?: string[];
    salesData?: string[];
    reorderPoint?: string[];
    leadTimeDays?: string[];
    jsonParse?: string;
    _form?: string[];
  };
};

export async function generateReorderSuggestionsAction(
  prevState: ReorderFormState,
  formData: FormData
): Promise<ReorderFormState> {
  const validatedFields = reorderFormSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      message: "Validation failed.",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const { stockLevels: stockLevelsStr, salesData: salesDataStr, reorderPoint: reorderPointStr, leadTimeDays } = validatedFields.data;

  try {
    const stockLevels = JSON.parse(stockLevelsStr);
    const salesData = JSON.parse(salesDataStr);
    const reorderPoint = JSON.parse(reorderPointStr);
    
    // Basic validation for parsed JSON
    if (typeof stockLevels !== 'object' || typeof salesData !== 'object' || typeof reorderPoint !== 'object') {
        throw new Error("Parsed data is not an object.");
    }
    
    const suggestions = await generateReorderSuggestions({
        stockLevels,
        salesData,
        reorderPoint,
        leadTimeDays
    });

    return {
        message: 'Successfully generated suggestions.',
        suggestions
    };

  } catch (e: any) {
    if (e instanceof SyntaxError) {
        return {
            message: "JSON parsing failed. Please check your input format.",
            errors: {
                jsonParse: "Invalid JSON format in one of the text fields."
            }
        }
    }
    return {
        message: "An unexpected error occurred.",
        errors: {
            _form: [e.message]
        }
    }
  }
}
