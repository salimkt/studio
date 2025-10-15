import { getCustomers, getInvoiceById } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { InvoiceForm } from "@/components/invoice-form";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function EditInvoicePage({ params }: { params: { id: string }}) {
  const id = Number(params.id);
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const [invoice, customers] = await Promise.all([
    getInvoiceById(id, user.id),
    getCustomers(user.id),
  ]);

  if (!invoice) {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title={`Edit Invoice INV-${invoice.id}`}
        description="Update the invoice details."
      />
      <div className="max-w-2xl mx-auto">
        <InvoiceForm invoice={invoice} customers={customers} />
      </div>
    </div>
  );
}
