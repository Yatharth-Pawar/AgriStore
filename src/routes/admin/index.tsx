import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { IndianRupee, ShoppingBag, TrendingUp, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from "recharts";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";

const ordersQO = queryOptions({ queryKey: ["orders", "all"], queryFn: () => api.listAllOrders() });
const productsQO = queryOptions({ queryKey: ["products", "admin"], queryFn: () => api.listProducts() });

export const Route = createFileRoute("/admin/")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(ordersQO);
    context.queryClient.prefetchQuery(productsQO);
  },
  component: AdminDashboard,
});

function AdminDashboard() {
  const { t } = useTranslation();
  const { data: orders } = useSuspenseQuery(ordersQO);
  const { data: products } = useSuspenseQuery(productsQO);

  const revenue = orders.reduce((s, o) => s + (o.paymentStatus === "PAID" ? o.total : 0), 0);
  const aov = orders.length ? Math.round(orders.reduce((s, o) => s + o.total, 0) / orders.length) : 0;

  const lowStock = products.flatMap((p) =>
    p.variants
      .filter((v) => v.stock <= v.lowStockAt)
      .map((v) => ({ name: p.name, variant: v.label, stock: v.stock, sku: v.sku }))
  );

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    const total = orders
      .filter((o) => o.createdAt.slice(0, 10) === key)
      .reduce((s, o) => s + o.total, 0);
    return { day: d.toLocaleDateString("en-IN", { weekday: "short" }), total };
  });

  const topProducts = Object.values(
    orders.flatMap((o) => o.items).reduce<Record<string, { name: string; qty: number }>>((acc, it) => {
      acc[it.name] = acc[it.name]
        ? { name: it.name, qty: acc[it.name].qty + it.qty }
        : { name: it.name, qty: it.qty };
      return acc;
    }, {})
  ).sort((a, b) => b.qty - a.qty).slice(0, 5);

  const stats = [
    { label: t("admin.revenue"), value: inr(revenue), icon: IndianRupee },
    { label: t("admin.ordersCount"), value: orders.length, icon: ShoppingBag },
    { label: t("admin.aov"), value: inr(aov), icon: TrendingUp },
    { label: t("admin.lowStock"), value: lowStock.length, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-semibold">{t("admin.dashboard")}</h1>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">{s.label}</div>
              <s.icon className="size-4 text-muted-foreground" />
            </div>
            <div className="mt-2 text-2xl font-semibold">{s.value}</div>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 font-semibold">{t("admin.salesTrend")}</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={days}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="day" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)" }} />
                <Line type="monotone" dataKey="total" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-4 font-semibold">{t("admin.topProducts")}</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topProducts}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" fontSize={10} tick={{ width: 90 }} />
                <YAxis fontSize={11} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)" }} />
                <Bar dataKey="qty" fill="var(--accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {lowStock.length > 0 && (
        <Card className="p-5">
          <div className="mb-4 flex items-center gap-2 font-semibold">
            <AlertTriangle className="size-4 text-accent-foreground" /> {t("admin.lowStock")}
          </div>
          <div className="space-y-2">
            {lowStock.map((i) => (
              <div key={i.sku} className="flex justify-between rounded-md bg-secondary/50 px-3 py-2 text-sm">
                <span>{i.name} · {i.variant}</span>
                <span className="font-mono text-destructive">{i.stock} left</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
