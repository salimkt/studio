import { getCustomerById } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { CustomerForm } from "@/components/customer-form";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function EditCustomerPage({ params }: { params: { id: string }}) {
  const id = Number(params.id);
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect('/login');
  }

  const customer = await getCustomerById(id, user.id);

  if (!customer) {
    notFound();
  }

  return (
    <div>
      <PageHeader
        title="Edit Customer"
        description="Update the customer's details."
      />
      <div className="max-w-2xl mx-auto">
        <CustomerForm customer={customer} />
      </div>
    </div>
  );
}
