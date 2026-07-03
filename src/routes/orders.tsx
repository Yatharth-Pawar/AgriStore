import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { FileDown, PackageOpen } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/store/auth";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";
import { downloadInvoice } from "@/lib/invoice";

const ordersQO = (customerId?: string) =>
  queryOptions({
    queryKey: ["orders", "customer", customerId],
    queryFn: () => api.listOrders(customerId ? { customerId } : undefined),
  });

export const Route = createFileRoute("/orders")({
  head: () => ({ meta: [{ title: "My orders — AgriStore" }] }),
  component: OrdersPage,
});

const statusColor: Record<string, string> = {
  PENDING: "bg-muted",
  CONFIRMED: "bg-blue-500/15 text-blue-700 dark:text-blue-300",
  PACKED: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  ASSIGNED: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  OUT_FOR_DELIVERY: "bg-orange-500/15 text-orange-700 dark:text-orange-300",
  DELIVERED: "bg-primary/15 text-primary",
  CANCELLED: "bg-destructive/15 text-destructive",
};

function OrdersPage() {
  const { t } = useTranslation();
  const user = useAuth((s) => s.user);
  const { data: orders } = useSuspenseQuery(ordersQO(user?.id));

  if (orders.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <PackageOpen className="mx-auto size-14 text-muted-foreground" />
        <h1 className="mt-6 font-display text-3xl font-semibold">{t("orders.empty")}</h1>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-semibold">{t("orders.title")}</h1>
      <div className="mt-8 space-y-4">
        {orders.map((o) => (
          <Card key={o.id} className="p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-sm text-muted-foreground">{t("orders.code")}</div>
                <div className="font-mono font-medium">{o.code}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">{t("orders.placedOn")}</div>
                <div className="font-medium">{new Date(o.createdAt).toLocaleDateString("en-IN")}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">{t("orders.status")}</div>
                <Badge className={statusColor[o.status]}>{t(`status.${o.status}`)}</Badge>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">{t("orders.total")}</div>
                <div className="text-lg font-semibold">{inr(o.total)}</div>
              </div>
              <Button variant="outline" size="sm" onClick={() => downloadInvoice(o)}>
                <FileDown className="mr-2 size-4" /> {t("orders.viewInvoice")}
              </Button>
            </div>
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-muted-foreground">
              {o.items.map((it) => (
                <div key={it.variantId} className="rounded-md bg-secondary/60 px-2 py-1">
                  {it.name} · {it.variantLabel} × {it.qty}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
