import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { CheckCircle2, XCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { useCart } from "@/store/cart";
import { useAuth } from "@/store/auth";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";
import { downloadInvoice } from "@/lib/invoice";
import type { Address, Product } from "@/lib/types";

const productsQO = queryOptions({
  queryKey: ["products", "all"],
  queryFn: () => api.listProducts(),
});

export const Route = createFileRoute("/checkout")({
  head: () => ({ meta: [{ title: "Checkout — AgriStore" }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQO),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { t } = useTranslation();
  const { data: products } = useSuspenseQuery(productsQO);
  const lines = useCart((s) => s.lines);
  const clear = useCart((s) => s.clear);
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();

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
  const shipping = subtotal > 999 ? 0 : 60;
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + shipping + tax;

  const [addr, setAddr] = useState<Address>({
    fullName: user?.name ?? "", phone: user?.phone ?? "", line1: "",
    city: "", state: "Maharashtra", pincode: "",
  });
  const [payment, setPayment] = useState<"COD" | "RAZORPAY">("COD");
  const [pinCheck, setPinCheck] = useState<null | boolean>(null);
  const [checking, setChecking] = useState(false);
  const [placing, setPlacing] = useState(false);

  if (!user) {
    return (
      <div className="container-page py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">Sign in to checkout</h1>
        <Link to="/login"><Button className="mt-6">Sign in</Button></Link>
      </div>
    );
  }

  const checkPin = async () => {
    if (!addr.pincode) return;
    setChecking(true);
    try {
      const r = await api.checkPincode(addr.pincode);
      setPinCheck(r.serviceable);
    } finally { setChecking(false); }
  };

  const placeOrder = async () => {
    if (rows.length === 0) return;
    if (pinCheck !== true) { toast.error("Please verify pincode first"); return; }
    if (!addr.fullName || !addr.phone || !addr.line1 || !addr.city) {
      toast.error("Please fill address fields"); return;
    }
    setPlacing(true);
    try {
      const order = await api.placeOrder({ customer: user, lines, address: addr, paymentMethod: payment });

      if (payment === "RAZORPAY") {
        const pay = await api.createPayment(order.id);
        if (pay.mock) {
          await api.mockCapturePayment(order.id);
        } else {
          await api.mockCapturePayment(order.id);
        }
      }

      clear();
      const finalOrder = await api.getOrder(order.id);
      toast.success(t("checkout.orderPlaced"), {
        description: `${t("checkout.orderCode")}: ${finalOrder.code}`,
        action: { label: t("checkout.downloadInvoice"), onClick: () => downloadInvoice(finalOrder) },
        duration: 8000,
      });
      navigate({ to: "/orders" });
    } catch (e) {
      toast.error(String(e));
    } finally { setPlacing(false); }
  };

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-3xl font-semibold">{t("checkout.title")}</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="font-semibold">{t("checkout.shippingAddress")}</div>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <Label>{t("checkout.fullName")}</Label>
                <Input value={addr.fullName} onChange={(e) => setAddr({ ...addr, fullName: e.target.value })} />
              </div>
              <div>
                <Label>{t("checkout.phone")}</Label>
                <Input value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <Label>{t("checkout.line1")}</Label>
                <Input value={addr.line1} onChange={(e) => setAddr({ ...addr, line1: e.target.value })} />
              </div>
              <div className="md:col-span-2">
                <Label>{t("checkout.line2")}</Label>
                <Input value={addr.line2 ?? ""} onChange={(e) => setAddr({ ...addr, line2: e.target.value })} />
              </div>
              <div>
                <Label>{t("checkout.city")}</Label>
                <Input value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} />
              </div>
              <div>
                <Label>{t("checkout.state")}</Label>
                <Input value={addr.state} onChange={(e) => setAddr({ ...addr, state: e.target.value })} />
              </div>
              <div>
                <Label>{t("checkout.pincode")}</Label>
                <div className="flex gap-2">
                  <Input
                    value={addr.pincode}
                    onChange={(e) => { setAddr({ ...addr, pincode: e.target.value }); setPinCheck(null); }}
                    maxLength={6}
                  />
                  <Button variant="outline" onClick={checkPin} disabled={checking || addr.pincode.length !== 6}>
                    {checking ? <Loader2 className="size-4 animate-spin" /> : t("checkout.checkPincode")}
                  </Button>
                </div>
                {pinCheck === true && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-primary">
                    <CheckCircle2 className="size-3.5" /> {t("checkout.serviceable")}
                  </div>
                )}
                {pinCheck === false && (
                  <div className="mt-2 flex items-center gap-1 text-xs text-destructive">
                    <XCircle className="size-3.5" /> {t("checkout.notServiceable")}
                  </div>
                )}
                <div className="mt-1 text-xs text-muted-foreground">
                  Serviceable: 411001, 411002, 400001, 110001
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="font-semibold">{t("checkout.paymentMethod")}</div>
            <RadioGroup value={payment} onValueChange={(v) => setPayment(v as "COD" | "RAZORPAY")} className="mt-4 space-y-3">
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5">
                <RadioGroupItem value="RAZORPAY" id="rzp" />
                <div>
                  <div className="font-medium">{t("checkout.razorpay")}</div>
                  <div className="text-xs text-muted-foreground">Online payment (mock when keys not set)</div>
                </div>
              </label>
              <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-4 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5">
                <RadioGroupItem value="COD" id="cod" />
                <div>
                  <div className="font-medium">{t("checkout.cod")}</div>
                  <div className="text-xs text-muted-foreground">Pay when your order arrives</div>
                </div>
              </label>
            </RadioGroup>
          </Card>
        </div>

        <Card className="h-fit p-6">
          <div className="font-semibold">Order summary</div>
          <div className="mt-4 space-y-3">
            {rows.map((r) => (
              <div key={r.line.variantId} className="flex justify-between text-sm">
                <div>
                  <div>{r.product.name}</div>
                  <div className="text-xs text-muted-foreground">{r.variant.label} × {r.line.qty}</div>
                </div>
                <div>{inr(r.variant.price * r.line.qty)}</div>
              </div>
            ))}
          </div>
          <Separator className="my-4" />
          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span>{t("cart.subtotal")}</span><span>{inr(subtotal)}</span></div>
            <div className="flex justify-between"><span>{t("cart.shipping")}</span><span>{shipping === 0 ? "FREE" : inr(shipping)}</span></div>
            <div className="flex justify-between"><span>{t("cart.tax")}</span><span>{inr(tax)}</span></div>
          </div>
          <Separator className="my-4" />
          <div className="flex justify-between text-lg font-semibold">
            <span>{t("cart.total")}</span><span>{inr(total)}</span>
          </div>
          <Button className="mt-6 w-full" size="lg" onClick={placeOrder} disabled={placing || rows.length === 0}>
            {placing && <Loader2 className="mr-2 size-4 animate-spin" />}
            {t("checkout.placeOrder")}
          </Button>
        </Card>
      </div>
    </div>
  );
}
