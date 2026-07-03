import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { LayoutDashboard, Package, ShoppingBag, Boxes } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/store/auth";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — AgriStore" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { t } = useTranslation();
  const user = useAuth((s) => s.user);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (!user || user.role !== "ADMIN") {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">Admin access required</h1>
        <p className="mt-2 text-muted-foreground">Sign in with an admin account to continue.</p>
        <Link to="/login">
          <Button className="mt-6">Sign in</Button>
        </Link>
      </div>
    );
  }

  const items: { to: string; label: string; icon: typeof LayoutDashboard; exact?: boolean }[] = [
    { to: "/admin", label: t("admin.dashboard"), icon: LayoutDashboard, exact: true },
    { to: "/admin/products", label: t("admin.products"), icon: Package },
    { to: "/admin/orders", label: t("admin.orders"), icon: ShoppingBag },
    { to: "/admin/inventory", label: t("admin.inventory"), icon: Boxes },
  ];

  return (
    <div className="container-page py-8">
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside>
          <nav className="sticky top-24 space-y-1">
            {items.map((it) => {
              const active = it.exact ? pathname === it.to : pathname.startsWith(it.to);
              return (
                <Link
                  key={it.to}
                  to={it.to}
                  className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition ${
                    active ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-secondary"
                  }`}
                >
                  <it.icon className="size-4" /> {it.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <div><Outlet /></div>
      </div>
    </div>
  );
}
