import { PageHeader } from "@/components/page-header";
import { ReorderForm } from "@/components/reorder-form";

export default function ReorderSuggestionsPage() {
  return (
    <div>
      <PageHeader
        title="AI Reorder Suggestions"
        description="Let AI analyze your inventory and sales data to suggest optimal reorder quantities."
      />
      <div className="max-w-5xl mx-auto">
        <ReorderForm />
      </div>
    </div>
  );
}
