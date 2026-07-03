import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Phone, ExternalLink } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";
import { DeliveryMap } from "@/components/features/delivery/delivery-map";
import type { OrderStatus } from "@/lib/types";

const orderQO = (id: string) =>
  queryOptions({ queryKey: ["order", id], queryFn: () => api.getOrder(id) });

export const Route = createFileRoute("/delivery/$orderId")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(orderQO(params.orderId)),
  component: DeliveryDetail,
});

function DeliveryDetail() {
  const { t } = useTranslation();
  const { orderId } = Route.useParams();
  const { data: o } = useSuspenseQuery(orderQO(orderId));
  const qc = useQueryClient();

  const update = async (status: OrderStatus) => {
    await api.updateOrderStatus(o.id, status);
    await qc.invalidateQueries({ queryKey: ["order", orderId] });
    await qc.invalidateQueries({ queryKey: ["orders"] });
    toast.success(`Marked ${t(`status.${status}`)}`);
  };

  const nextActions: { label: string; status: OrderStatus }[] = [];
  if (o.status === "ASSIGNED") nextActions.push({ label: t("delivery.markPicked"), status: "PACKED" });
  if (["PACKED", "ASSIGNED"].includes(o.status)) nextActions.push({ label: t("delivery.markOut"), status: "OUT_FOR_DELIVERY" });
  if (o.status === "OUT_FOR_DELIVERY") nextActions.push({ label: t("delivery.markDelivered"), status: "DELIVERED" });

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-4">
        <Card className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-sm">{o.code}</div>
              <Badge className="mt-1">{t(`status.${o.status}`)}</Badge>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground">Payment</div>
              <div className="font-medium">{o.paymentMethod} · {o.paymentStatus}</div>
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden p-0">
          <DeliveryMap address={o.address} />
        </Card>

        <Card className="p-5">
          <div className="font-semibold">{t("delivery.address")}</div>
          <div className="mt-2 text-sm text-muted-foreground">
            <div className="font-medium text-foreground">{o.address.fullName}</div>
            <div>{o.address.line1}{o.address.line2 ? `, ${o.address.line2}` : ""}</div>
            <div>{o.address.city}, {o.address.state} — {o.address.pincode}</div>
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <a href={`tel:${o.address.phone}`}><Phone className="mr-2 size-4" /> {o.address.phone}</a>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <a target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${o.address.lat}&mlon=${o.address.lng}#map=15/${o.address.lat}/${o.address.lng}`}>
                <ExternalLink className="mr-2 size-4" /> {t("delivery.openMap")}
              </a>
            </Button>
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card className="p-5">
          <div className="font-semibold">Items</div>
          <div className="mt-3 space-y-2 text-sm">
            {o.items.map((it) => (
              <div key={it.variantId} className="flex justify-between">
                <span>{it.name} · {it.variantLabel} × {it.qty}</span>
                <span className="text-muted-foreground">{inr(it.price * it.qty)}</span>
              </div>
            ))}
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between font-semibold">
            <span>{t("cart.total")}</span><span>{inr(o.total)}</span>
          </div>
        </Card>

        {nextActions.length > 0 && (
          <Card className="p-5">
            <div className="mb-3 text-sm font-semibold">Update status</div>
            <div className="flex flex-col gap-2">
              {nextActions.map((a) => (
                <Button key={a.status} onClick={() => update(a.status)}>{a.label}</Button>
              ))}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
