import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { FileDown, FileSpreadsheet, Truck } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";
import { exportOrdersExcel, exportOrdersPdf } from "@/lib/reports";

const ordersQO = queryOptions({ queryKey: ["orders", "all"], queryFn: () => api.listAllOrders() });
const deliveryQO = queryOptions({ queryKey: ["delivery-boys"], queryFn: () => api.listDeliveryBoys() });

export const Route = createFileRoute("/admin/orders")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(ordersQO);
    context.queryClient.prefetchQuery(deliveryQO);
  },
  component: AdminOrders,
});

function AdminOrders() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: orders } = useSuspenseQuery(ordersQO);
  const { data: boys } = useSuspenseQuery(deliveryQO);

  const assign = async (orderId: string, deliveryBoyId: string) => {
    await api.assignDelivery(orderId, deliveryBoyId);
    await qc.invalidateQueries({ queryKey: ["orders"] });
    toast.success("Delivery assigned");
  };

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">{t("admin.orders")}</h1>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => exportOrdersExcel(orders)}>
            <FileSpreadsheet className="mr-2 size-4" /> {t("admin.exportExcel")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => exportOrdersPdf(orders)}>
            <FileDown className="mr-2 size-4" /> {t("admin.exportPdf")}
          </Button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Delivery</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((o) => (
              <TableRow key={o.id}>
                <TableCell>
                  <div className="font-mono text-sm">{o.code}</div>
                  <div className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleString("en-IN")}</div>
                </TableCell>
                <TableCell>
                  <div>{o.customerName}</div>
                  <div className="text-xs text-muted-foreground">{o.address.city} · {o.address.pincode}</div>
                </TableCell>
                <TableCell><Badge variant="outline">{t(`status.${o.status}`)}</Badge></TableCell>
                <TableCell>{inr(o.total)}</TableCell>
                <TableCell>
                  {o.assignedToName ? (
                    <div className="flex items-center gap-1 text-sm">
                      <Truck className="size-3.5" /> {o.assignedToName}
                    </div>
                  ) : (
                    <Select onValueChange={(v) => assign(o.id, v)}>
                      <SelectTrigger className="w-40"><SelectValue placeholder={t("admin.assign")} /></SelectTrigger>
                      <SelectContent>
                        {boys.filter((b) => b.active).map((b) => (
                          <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
