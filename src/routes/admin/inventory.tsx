import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";

const productsQO = queryOptions({ queryKey: ["products", "admin"], queryFn: () => api.listProducts() });

export const Route = createFileRoute("/admin/inventory")({
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQO),
  component: Inventory,
});

function Inventory() {
  const { t } = useTranslation();
  const { data: products } = useSuspenseQuery(productsQO);
  const rows = products.flatMap((p) =>
    p.variants.map((v) => ({ product: p.name, brand: p.brand, ...v }))
  );
  return (
    <Card className="p-6">
      <h1 className="font-display text-2xl font-semibold">{t("admin.inventory")}</h1>
      <div className="mt-4 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Product</TableHead>
              <TableHead>Variant</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-right">Stock</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.sku}>
                <TableCell className="font-mono text-xs">{r.sku}</TableCell>
                <TableCell>{r.product}</TableCell>
                <TableCell>{r.label}</TableCell>
                <TableCell className="text-right">{inr(r.price)}</TableCell>
                <TableCell className="text-right">{r.stock}</TableCell>
                <TableCell>
                  {r.stock === 0 ? (
                    <Badge variant="destructive">Out</Badge>
                  ) : r.stock <= r.lowStockAt ? (
                    <Badge className="gap-1 bg-accent text-accent-foreground"><AlertTriangle className="size-3" /> Low</Badge>
                  ) : (
                    <Badge variant="outline">OK</Badge>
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
