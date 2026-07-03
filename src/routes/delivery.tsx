import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/store/auth";

export const Route = createFileRoute("/delivery")({
  head: () => ({ meta: [{ title: "Delivery — AgriStore" }] }),
  component: DeliveryLayout,
});

function DeliveryLayout() {
  const { t } = useTranslation();
  const user = useAuth((s) => s.user);

  if (!user || user.role !== "DELIVERY") {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">Delivery access required</h1>
        <p className="mt-2 text-muted-foreground">Sign in with a delivery account to continue.</p>
        <Link to="/login">
          <Button className="mt-6">Sign in</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <div className="mb-6 flex items-center gap-3">
        <Link to="/delivery" className="font-display text-2xl font-semibold hover:text-primary">
          {t("delivery.title")}
        </Link>
        <span className="text-sm text-muted-foreground">· {user.name}</span>
      </div>
      <Outlet />
    </div>
  );
}
