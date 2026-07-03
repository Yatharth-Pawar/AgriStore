import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { Trash2, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/store/cart";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";
import type { Product } from "@/lib/types";

const productsQO = queryOptions({
  queryKey: ["products", "all"],
  queryFn: () => api.listProducts(),
});

export const Route = createFileRoute("/cart")({
  head: () => ({ meta: [{ title: "Cart — AgriStore" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQO),
  component: CartPage,
});

function CartPage() {
  const { t } = useTranslation();
  const { data: products } = useSuspenseQuery(productsQO);
  const lines = useCart((s) => s.lines);
  const setQty = useCart((s) => s.setQty);
  const remove = useCart((s) => s.remove);

  const productMap = new Map<string, Product>(products.map((p) => [p.id, p]));

  const rows = lines
    .map((l) => {
      const p = productMap.get(l.productId);
      const v = p?.variants.find((v) => v.id === l.variantId);
      if (!p || !v) return null;
      return { line: l, product: p, variant: v };
    })
    .filter(Boolean) as { line: (typeof lines)[number]; product: Product; variant: Product["variants"][number] }[];

  const subtotal = rows.reduce((s, r) => s + r.variant.price * r.line.qty, 0);
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 60;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  if (rows.length === 0) {
    return (
      <div className="container-page py-20 text-center">
        <ShoppingBag className="mx-auto size-14 text-muted-foreground" />
        <h1 className="mt-6 font-display text-3xl font-semibold">{t("cart.empty")}</h1>
        <Link to="/shop"><Button className="mt-6">{t("cart.continueShopping")}</Button></Link>
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-semibold">{t("cart.title")}</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {rows.map(({ line, product, variant }) => (
            <Card key={line.variantId} className="flex gap-4 p-4">
              <img src={product.images[0]} alt="" className="size-24 rounded-lg object-cover" />
              <div className="flex flex-1 flex-col">
                <Link to="/product/$id" params={{ id: product.id }} className="font-medium hover:text-primary">
                  {product.name}
                </Link>
                <div className="text-sm text-muted-foreground">{variant.label} · {variant.sku}</div>
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center rounded-lg border">
                    <button type="button" className="px-3 py-1.5" onClick={() => setQty(line.variantId, line.qty - 1)}>−</button>
                    <div className="w-8 text-center text-sm">{line.qty}</div>
                    <button type="button" className="px-3 py-1.5" onClick={() => setQty(line.variantId, Math.min(variant.stock, line.qty + 1))}>+</button>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">{inr(variant.price * line.qty)}</div>
                    <button type="button" onClick={() => remove(line.variantId)} className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive">
                      <Trash2 className="size-3" /> {t("cart.remove")}
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <Card className="h-fit p-6">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span>{t("cart.subtotal")}</span><span>{inr(subtotal)}</span></div>
            <div className="flex justify-between"><span>{t("cart.shipping")}</span><span>{shipping === 0 ? "FREE" : inr(shipping)}</span></div>
            <div className="flex justify-between"><span>{t("cart.tax")}</span><span>{inr(tax)}</span></div>
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between text-lg font-semibold">
            <span>{t("cart.total")}</span><span>{inr(total)}</span>
          </div>
          <Link to="/checkout"><Button className="mt-6 w-full" size="lg">{t("cart.checkout")}</Button></Link>
        </Card>
      </div>
    </div>
  );
}
