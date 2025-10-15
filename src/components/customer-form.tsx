"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createCustomer, customerFormSchema, updateCustomer } from "@/lib/actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import type { Customer } from "@/lib/data";
import Link from "next/link";

const initialState = {
  message: "",
};

function SubmitButton({ isUpdate }: { isUpdate?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {isUpdate ? "Updating..." : "Creating..."}
        </>
      ) : (
        isUpdate ? "Update Customer" : "Create Customer"
      )}
    </Button>
  );
}

type CustomerFormProps = {
  customer?: Customer;
};

export function CustomerForm({ customer }: CustomerFormProps) {
  const formAction = customer ? updateCustomer.bind(null, customer.id) : createCustomer;
  const [state, dispatch] = useFormState(formAction, initialState);
  
  const form = useForm<z.infer<typeof customerFormSchema>>({
    resolver: zodResolver(customerFormSchema),
    defaultValues: {
      name: customer?.name || "",
      email: customer?.email || "",
    },
  });

  return (
    <Form {...form}>
      <form action={dispatch}>
        <Card>
          <CardHeader>
            <CardTitle>{customer ? "Edit Customer" : "New Customer"}</CardTitle>
            <CardDescription>
              {customer ? "Update the details for this customer." : "Enter the details for the new customer."}
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., John Doe" {...field} />
                  </FormControl>
                  <FormMessage>{state?.errors?.name}</FormMessage>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="e.g., john.doe@example.com" {...field} />
                  </FormControl>
                  <FormMessage>{state?.errors?.email}</FormMessage>
                </FormItem>
              )}
            />
            {state?.message && !state.errors && (
                <FormMessage>{state.message}</FormMessage>
            )}
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" asChild>
                <Link href="/customers">Cancel</Link>
            </Button>
            <SubmitButton isUpdate={!!customer} />
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
