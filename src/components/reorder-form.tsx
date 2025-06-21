"use client";

import { useFormState, useFormStatus } from "react-dom";
import { generateReorderSuggestionsAction, reorderFormSchema } from "@/lib/actions";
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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Lightbulb, Loader2 } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const initialState = {
  message: "",
};

const defaultValues = {
    stockLevels: JSON.stringify({ "WM-101": 150, "MK-202": 80, "UH-303": 25, "WC-404": 0 }, null, 2),
    salesData: JSON.stringify({ "WM-101": 80, "MK-202": 45, "UH-303": 30, "WC-404": 15 }, null, 2),
    reorderPoint: JSON.stringify({ "WM-101": 50, "MK-202": 30, "UH-303": 20, "WC-404": 10 }, null, 2),
    leadTimeDays: "7",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Lightbulb className="mr-2 h-4 w-4" />
          Generate Suggestions
        </>
      )}
    </Button>
  );
}

export function ReorderForm() {
  const [state, formAction] = useFormState(
    generateReorderSuggestionsAction,
    initialState
  );
  
  const form = useForm<z.infer<typeof reorderFormSchema>>({
    resolver: zodResolver(reorderFormSchema),
    defaultValues: {
        ...defaultValues,
        leadTimeDays: parseInt(defaultValues.leadTimeDays, 10),
    }
  });

  return (
    <Form {...form}>
      <form action={formAction}>
        <Card>
          <CardHeader>
            <CardTitle>Input Data</CardTitle>
            <CardDescription>
              Provide your current inventory data in JSON format.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="grid md:grid-cols-3 gap-6">
                <FormField
                  control={form.control}
                  name="stockLevels"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Current Stock Levels</FormLabel>
                      <FormControl>
                        <Textarea placeholder='{ "SKU1": 100, "SKU2": 50 }' {...field} className="h-48 font-code" />
                      </FormControl>
                      <FormDescription>Product SKU and current quantity.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="salesData"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recent Sales Data</FormLabel>
                      <FormControl>
                        <Textarea placeholder='{ "SKU1": 75, "SKU2": 60 }' {...field} className="h-48 font-code" />
                      </FormControl>
                      <FormDescription>Product SKU and units sold.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reorderPoint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reorder Points</FormLabel>
                      <FormControl>
                        <Textarea placeholder='{ "SKU1": 25, "SKU2": 15 }' {...field} className="h-48 font-code" />
                      </FormControl>
                       <FormDescription>SKU and its reorder threshold.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
            </div>
            <FormField
              control={form.control}
              name="leadTimeDays"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Restock Lead Time (Days)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 7" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {state?.errors?.jsonParse && (
                <FormMessage>{state.errors.jsonParse}</FormMessage>
            )}
             {state?.errors?._form && (
                <FormMessage>{state.errors._form.join(", ")}</FormMessage>
            )}
          </CardContent>
          <CardFooter>
            <SubmitButton />
          </CardFooter>
        </Card>
      </form>
      
      {state.suggestions && (
        <Alert className="mt-6">
          <Lightbulb className="h-4 w-4" />
          <AlertTitle>Reorder Recommendations</AlertTitle>
          <AlertDescription>
            <div className="mt-4 rounded-md border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Product SKU</TableHead>
                        <TableHead className="text-right">Recommended Reorder Quantity</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {Object.entries(state.suggestions).map(([sku, quantity]) => (
                        <TableRow key={sku}>
                            <TableCell className="font-medium font-code">{sku}</TableCell>
                            <TableCell className="text-right">{quantity}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
            </div>
          </AlertDescription>
        </Alert>
      )}
    </Form>
  );
}
