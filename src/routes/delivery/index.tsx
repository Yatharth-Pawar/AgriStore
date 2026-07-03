import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { MapPin, PackageOpen, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

const ordersQO = queryOptions({
  queryKey: ["orders", "delivery"],
  queryFn: () => api.listOrders({ deliveryId: "mine" }),
});

export const Route = createFileRoute("/delivery/")({
  component: DeliveryList,
});

function DeliveryList() {
  const { t } = useTranslation();
  const { data: orders } = useSuspenseQuery(ordersQO);

  if (orders.length === 0) {
    return (
      <div className="py-20 text-center">
        <PackageOpen className="mx-auto size-14 text-muted-foreground" />
        <div className="mt-4 text-muted-foreground">{t("delivery.empty")}</div>
      </div>
    );
  }

  return (
    <div className="grid gap-3 md:grid-cols-2">
      {orders.map((o) => (
        <Link key={o.id} to="/delivery/$orderId" params={{ orderId: o.id }}>
          <Card className="flex items-center gap-4 p-5 transition hover:border-primary hover:shadow-[var(--shadow-card)]">
            <div className="grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
              <MapPin className="size-5" />
            </div>
            <div className="flex-1">
              <div className="font-mono text-sm">{o.code}</div>
              <div className="font-medium">{o.customerName}</div>
              <div className="text-xs text-muted-foreground">
                {o.address.line1}, {o.address.city} · {o.address.pincode}
              </div>
            </div>
            <div className="text-right">
              <Badge variant="outline">{t(`status.${o.status}`)}</Badge>
              <ChevronRight className="mt-2 ml-auto size-4 text-muted-foreground" />
            </div>
          </Card>
        </Link>
      ))}
    </div>
  );
}
