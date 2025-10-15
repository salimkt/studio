"use server";

import { z } from "zod";
import pool from "./db";
import { revalidatePath } from "next/cache";
import { createClient } from "./supabase/server";
import { redirect } from "next/navigation";

export const invoiceFormSchema = z.object({
  customerId: z.coerce.number().min(1, { message: "Please select a customer." }),
  amount: z.coerce.number().min(0.01, { message: "Amount must be greater than $0.00." }),
  status: z.enum(['pending', 'paid']),
  dueDate: z.date(),
});

export type InvoiceFormState = {
  errors?: {
    customerId?: string[];
    amount?: string[];
    status?: string[];
    dueDate?: string[];
    _form?: string[];
  };
  message?: string;
} | undefined;


export async function createInvoice(prevState: InvoiceFormState, formData: FormData): Promise<InvoiceFormState> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { message: "Authentication Error: Not logged in." };
  }

  const validatedFields = invoiceFormSchema.safeParse({
    customerId: formData.get('customerId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
    dueDate: new Date(formData.get('dueDate') as string),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Invoice.',
    };
  }

  const { customerId, amount, status, dueDate } = validatedFields.data;

  try {
    const customerResult = await pool.query('SELECT name FROM customers WHERE id = $1 AND user_id = $2', [customerId, user.id]);
    if (customerResult.rows.length === 0) {
      return { message: "Customer not found." };
    }
    const customerName = customerResult.rows[0].name;

    await pool.query(`
      INSERT INTO invoices (user_id, customer_id, customer_name, amount, status, due_date)
      VALUES ($1, $2, $3, $4, $5, $6)
    `, [user.id, customerId, customerName, amount, status, dueDate.toISOString()]);
  } catch (error) {
    console.error(error);
    return {
      message: 'Database Error: Failed to Create Invoice.',
    };
  }

  revalidatePath('/invoices');
  redirect('/invoices');
}

export const customerFormSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().email({ message: "Please enter a valid email." }),
});

export type CustomerFormState = {
  errors?: {
    name?: string[];
    email?: string[];
    _form?: string[];
  };
  message?: string;
} | undefined;


export async function createCustomer(prevState: CustomerFormState, formData: FormData): Promise<CustomerFormState> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { message: "Authentication Error: Not logged in." };
  }

  const validatedFields = customerFormSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Customer.',
    };
  }
  
  const { name, email } = validatedFields.data;

  try {
    await pool.query(`
      INSERT INTO customers (user_id, name, email)
      VALUES ($1, $2, $3)
    `, [user.id, name, email]);
  } catch (error) {
    console.error(error);
    return {
      message: 'Database Error: Failed to Create Customer.',
    };
  }

  revalidatePath('/customers');
  redirect('/customers');
}

export async function updateInvoice(id: number, prevState: InvoiceFormState, formData: FormData): Promise<InvoiceFormState> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { message: "Authentication Error: Not logged in." };
  }

  const validatedFields = invoiceFormSchema.safeParse({
    customerId: formData.get('customerId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
    dueDate: new Date(formData.get('dueDate') as string),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Update Invoice.',
    };
  }

  const { customerId, amount, status, dueDate } = validatedFields.data;
  
  try {
    const customerResult = await pool.query('SELECT name FROM customers WHERE id = $1 AND user_id = $2', [customerId, user.id]);
     if (customerResult.rows.length === 0) {
      return { message: "Customer not found." };
    }
    const customerName = customerResult.rows[0].name;

    await pool.query(`
      UPDATE invoices
      SET customer_id = $1, customer_name = $2, amount = $3, status = $4, due_date = $5
      WHERE id = $6 AND user_id = $7
    `, [customerId, customerName, amount, status, dueDate.toISOString(), id, user.id]);

  } catch (error) {
    return { message: 'Database Error: Failed to Update Invoice.' };
  }

  revalidatePath('/invoices');
  redirect('/invoices');
}

export async function updateCustomer(id: number, prevState: CustomerFormState, formData: FormData): Promise<CustomerFormState> {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { message: "Authentication Error: Not logged in." };
  }

  const validatedFields = customerFormSchema.safeParse({
    name: formData.get('name'),
    email: formData.get('email'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Update Customer.',
    };
  }

  const { name, email } = validatedFields.data;

  try {
    await pool.query(`
      UPDATE customers
      SET name = $1, email = $2
      WHERE id = $3 AND user_id = $4
    `, [name, email, id, user.id]);
  } catch (error) {
    return { message: 'Database Error: Failed to Update Customer.' };
  }

  revalidatePath('/customers');
  redirect('/customers');
}

