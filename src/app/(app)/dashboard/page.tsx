
import { PageHeader } from "@/components/page-header";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <PageHeader title="Billing Dashboard" description="Welcome! Here's an overview of your invoices." />
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* Invoice summary cards will go here */}
      </div>

      <div>
        {/* Invoice list table will go here */}
      </div>
    </div>
  )
}
