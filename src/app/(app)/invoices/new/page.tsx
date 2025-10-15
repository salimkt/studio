import { PageHeader } from "@/components/page-header";
import { InvoiceForm } from "@/components/invoice-form";
import { getCustomers } from "@/lib/db";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function NewInvoicePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }
  
  const customers = await getCustomers(user.id);

  return (
    <div>
      <PageHeader
        title="Create New Invoice"
        description="Fill out the form to create a new invoice."
      />
      <div className="max-w-2xl mx-auto">
        <InvoiceForm customers={customers} />
      </div>
    </div>
  );
}
