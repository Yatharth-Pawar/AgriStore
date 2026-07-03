import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { ShoppingCart, Zap, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";
import { useCart } from "@/store/cart";

const productQO = (id: string) =>
  queryOptions({ queryKey: ["product", id], queryFn: () => api.getProduct(id) });

export const Route = createFileRoute("/product/$id")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(productQO(params.id)),
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} — AgriStore` },
          { name: "description", content: loaderData.shortDescription },
          { property: "og:title", content: loaderData.name },
          { property: "og:description", content: loaderData.shortDescription },
          { property: "og:image", content: loaderData.images[0] },
        ]
      : [{ title: "Product — AgriStore" }],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { t } = useTranslation();
  const { id } = Route.useParams();
  const { data: p } = useSuspenseQuery(productQO(id));
  const [variantId, setVariantId] = useState(p.variants[0].id);
  const [qty, setQty] = useState(1);
  const [img, setImg] = useState(0);
  const add = useCart((s) => s.add);
  const navigate = useNavigate();

  const variant = p.variants.find((v) => v.id === variantId)!;

  const onAdd = (buyNow = false) => {
    add({ productId: p.id, variantId: variant.id, qty });
    toast.success(`${p.name} (${variant.label}) × ${qty} added`);
    if (buyNow) navigate({ to: "/cart" });
  };

  return (
    <div className="container-page py-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-2xl bg-secondary/40">
            <img src={p.images[img]} alt={p.name} className="aspect-square w-full object-cover" />
          </div>
          {p.images.length > 1 && (
            <div className="mt-3 flex gap-2">
              {p.images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setImg(i)}
                  className={`size-16 overflow-hidden rounded-lg border-2 ${
                    i === img ? "border-primary" : "border-transparent"
                  }`}
                >
                  <img src={src} alt="" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          {p.brand && <div className="text-xs uppercase tracking-wider text-muted-foreground">{p.brand}</div>}
          <h1 className="mt-2 font-display text-3xl font-semibold">{p.name}</h1>
          {p.rating && (
            <div className="mt-2 flex items-center gap-1 text-sm">
              <Star className="size-4 fill-accent text-accent" />
              <span className="font-medium">{p.rating}</span>
              <span className="text-muted-foreground">· {t("product.reviews", { n: p.reviews })}</span>
            </div>
          )}
          <p className="mt-4 text-muted-foreground">{p.shortDescription}</p>

          <Separator className="my-6" />

          <div className="text-sm font-medium">{t("product.selectVariant")}</div>
          <div className="mt-3 flex flex-wrap gap-2">
            {p.variants.map((v) => (
              <button
                key={v.id}
                onClick={() => setVariantId(v.id)}
                disabled={v.stock === 0}
                className={`rounded-xl border-2 px-4 py-2.5 text-sm transition ${
                  v.id === variantId
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                } ${v.stock === 0 ? "cursor-not-allowed opacity-50 line-through" : ""}`}
              >
                <div className="font-medium">{v.label}</div>
                <div className="mt-0.5 text-xs text-muted-foreground">{inr(v.price)}</div>
              </button>
            ))}
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-semibold">{inr(variant.price)}</span>
            {variant.mrp > variant.price && (
              <span className="text-lg text-muted-foreground line-through">{inr(variant.mrp)}</span>
            )}
            {variant.mrp > variant.price && (
              <Badge className="bg-accent text-accent-foreground">
                {Math.round(((variant.mrp - variant.price) / variant.mrp) * 100)}% OFF
              </Badge>
            )}
          </div>
          <div className="mt-2 text-sm text-muted-foreground">
            {t("product.sku")}: {variant.sku} · {" "}
            {variant.stock === 0
              ? <span className="text-destructive">{t("product.outOfStock")}</span>
              : variant.stock <= variant.lowStockAt
                ? <span className="text-accent-foreground">{t("product.lowStock", { n: variant.stock })}</span>
                : <span className="text-primary">{t("product.inStock")}</span>}
          </div>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center rounded-lg border border-border">
              <button className="px-3 py-2" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
              <div className="w-10 text-center">{qty}</div>
              <button className="px-3 py-2" onClick={() => setQty(Math.min(variant.stock, qty + 1))}>+</button>
            </div>
            <Button onClick={() => onAdd(false)} disabled={variant.stock === 0} className="gap-2">
              <ShoppingCart className="size-4" /> {t("product.addToCart")}
            </Button>
            <Button onClick={() => onAdd(true)} disabled={variant.stock === 0} variant="secondary" className="gap-2">
              <Zap className="size-4" /> {t("product.buyNow")}
            </Button>
          </div>

          <Card className="mt-8 border-border/60 p-5">
            <div className="text-sm font-semibold">{t("product.description")}</div>
            <p className="mt-2 text-sm text-muted-foreground">{p.description}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
