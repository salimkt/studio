import { PageHeader } from "@/components/page-header";
import { CustomerForm } from "@/components/customer-form";

export default function NewCustomerPage() {
  return (
    <div>
      <PageHeader
        title="Create New Customer"
        description="Add a new customer to your database."
      />
      <div className="max-w-2xl mx-auto">
        <CustomerForm />
      </div>
    </div>
  );
}
