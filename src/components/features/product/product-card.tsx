import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { inr } from "@/lib/format";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { t } = useTranslation();
  const base = product.variants[0];
  const totalStock = product.variants.reduce((s, v) => s + v.stock, 0);
  const discount = Math.round(((base.mrp - base.price) / base.mrp) * 100);

  return (
    <Link to="/product/$id" params={{ id: product.id }} className="group">
      <Card className="overflow-hidden border-border/60 p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-elevated)]">
        <div className="relative aspect-square overflow-hidden bg-secondary/40">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {discount > 0 && (
            <Badge className="absolute left-3 top-3 bg-accent text-accent-foreground">
              {discount}% OFF
            </Badge>
          )}
          {totalStock === 0 && (
            <Badge variant="destructive" className="absolute right-3 top-3">
              {t("product.outOfStock")}
            </Badge>
          )}
        </div>
        <div className="p-4">
          {product.brand && (
            <div className="text-xs uppercase tracking-wider text-muted-foreground">{product.brand}</div>
          )}
          <h3 className="mt-1 line-clamp-2 font-medium leading-snug">{product.name}</h3>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-lg font-semibold">{inr(base.price)}</span>
            {base.mrp > base.price && (
              <span className="text-sm text-muted-foreground line-through">{inr(base.mrp)}</span>
            )}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {product.variants.length} sizes · from {base.label}
          </div>
        </div>
      </Card>
    </Link>
  );
}
