import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, MoveHorizontal, Wrench } from "lucide-react";

export default function StockPage() {
  return (
    <div>
      <PageHeader
        title="Stock Management"
        description="Adjust inventory levels and transfer stock between locations."
      />
      
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-4">
              <div className="bg-primary/10 text-primary p-3 rounded-full">
                <Wrench className="h-6 w-6" />
              </div>
              <CardTitle>Stock Adjustments</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-4">
              Manually adjust stock levels for reasons like damage, loss, or finding new stock. These adjustments will be reflected across the system.
            </CardDescription>
            <Button>
              Make an Adjustment <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
             <div className="flex items-center gap-4">
              <div className="bg-primary/10 text-primary p-3 rounded-full">
                <MoveHorizontal className="h-6 w-6" />
              </div>
              <CardTitle>Stock Transfers</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <CardDescription className="mb-4">
              Move inventory between your warehouses or storage locations. Track the entire transfer process from initiation to completion.
            </CardDescription>
            <Button>
              Create a Transfer <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
