"use server";

import { z } from "zod";
import { generateReorderSuggestions } from "@/ai/flows/reorder-suggestions";
import pool from "./db";
import { revalidatePath } from "next/cache";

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

export const productFormSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters."),
  sku: z.string().min(3, "SKU must be at least 3 characters."),
  category: z.string().min(2, "Category is required."),
  stock: z.coerce.number().int().min(0, "Stock must be a positive number."),
  price: z.coerce.number().min(0.01, "Price must be greater than 0."),
});

export type ProductFormState = {
  message: string;
  errors?: {
    name?: string[];
    sku?: string[];
    category?: string[];
    stock?: string[];
    price?: string[];
    _form?: string[];
  };
};

export async function createProductAction(
  prevState: ProductFormState,
  formData: FormData
): Promise<ProductFormState> {
  const validatedFields = productFormSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      message: "Validation failed.",
      errors: validatedFields.error.flatten().fieldErrors,
    };
  }
  
  const { name, sku, category, stock, price } = validatedFields.data;
  const newId = `PROD${String(Date.now()).slice(-6)}`;

  const client = await pool.connect();
  try {
    await client.query(
      'INSERT INTO products (id, name, sku, category, stock, price) VALUES ($1, $2, $3, $4, $5, $6)',
      [newId, name, sku, category, stock, price]
    );
    
    revalidatePath("/products");
    return { message: `Successfully added product ${name}.` };

  } catch (e: any) {
    if (e.code === '23505' && e.constraint === 'products_sku_key') {
      return {
        message: "Failed to add product.",
        errors: { sku: ["This SKU already exists. Please use a unique SKU."] }
      }
    }
    return {
        message: "An unexpected error occurred.",
        errors: { _form: [e.message] }
    }
  } finally {
    client.release();
  }
}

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
