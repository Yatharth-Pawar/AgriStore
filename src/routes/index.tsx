import { createFileRoute, Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { Suspense } from "react";
import { ArrowRight, Sprout, Truck, HeadphonesIcon, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ProductCard } from "@/components/features/product/product-card";
import { api } from "@/lib/api";

const featuredQO = queryOptions({
  queryKey: ["products", "featured"],
  queryFn: () => api.listProducts(),
});
const categoriesQO = queryOptions({
  queryKey: ["categories"],
  queryFn: () => api.listCategories(),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AgriStore — Premium agri-inputs, delivered" },
      { name: "description", content: "Shop pesticides, fertilizers, seeds and tools with pincode-based delivery across India." },
    ],
  }),
  loader: ({ context }) => {
    context.queryClient.prefetchQuery(featuredQO);
    context.queryClient.prefetchQuery(categoriesQO);
  },
  component: Index,
});

function Hero() {
  const { t } = useTranslation();
  return (
    <section className="relative overflow-hidden bg-[image:var(--gradient-hero)]">
      <div className="container-page grid gap-12 py-20 md:grid-cols-2 md:py-28">
        <div className="animate-[fade-up_0.7s_ease-out]">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-medium text-primary">
            <Sprout className="size-3.5" /> {t("hero.eyebrow")}
          </span>
          <h1 className="mt-5 font-display text-5xl font-bold leading-[1.05] md:text-6xl">
            {t("hero.title")}
          </h1>
          <p className="mt-5 max-w-lg text-lg text-muted-foreground">{t("hero.subtitle")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/shop">
              <Button size="lg" className="gap-2">
                {t("hero.cta")} <ArrowRight className="size-4" />
              </Button>
            </Link>
            <Link to="/shop">
              <Button variant="outline" size="lg">{t("hero.secondaryCta")}</Button>
            </Link>
          </div>
        </div>
        <div className="relative hidden md:block">
          <div className="absolute -right-8 -top-8 size-72 rounded-full bg-accent/40 blur-3xl" />
          <div className="absolute bottom-0 left-8 size-64 rounded-full bg-primary/30 blur-3xl" />
          <img
            src="https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=800&q=80"
            alt="Farmer in field"
            className="relative rounded-3xl object-cover shadow-[var(--shadow-elevated)]"
          />
        </div>
      </div>
    </section>
  );
}

function Categories() {
  const { t } = useTranslation();
  const { data } = useSuspenseQuery(categoriesQO);
  return (
    <section className="container-page py-16">
      <h2 className="font-display text-3xl font-semibold">{t("sections.browseByCategory")}</h2>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
        {data.map((c) => (
          <Link key={c.id} to="/shop" search={{ category: c.id }}>
            <Card className="flex aspect-square flex-col items-center justify-center gap-3 border-border/60 p-4 text-center transition-all hover:-translate-y-1 hover:border-primary hover:shadow-[var(--shadow-card)]">
              <div className="grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
                <Sprout className="size-6" />
              </div>
              <div className="font-medium">{c.name}</div>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Featured() {
  const { t } = useTranslation();
  const { data } = useSuspenseQuery(featuredQO);
  return (
    <section className="container-page py-8">
      <div className="flex items-end justify-between">
        <h2 className="font-display text-3xl font-semibold">{t("sections.featured")}</h2>
        <Link to="/shop" className="text-sm font-medium text-primary hover:underline">View all →</Link>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        {data.slice(0, 4).map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

function Why() {
  const { t } = useTranslation();
  const items = [
    { icon: Sprout, key: "authentic" },
    { icon: Truck, key: "delivery" },
    { icon: HeadphonesIcon, key: "support" },
    { icon: IndianRupee, key: "prices" },
  ] as const;
  return (
    <section className="container-page py-16">
      <h2 className="font-display text-3xl font-semibold">{t("sections.why")}</h2>
      <div className="mt-8 grid gap-4 md:grid-cols-4">
        {items.map(({ icon: Icon, key }) => (
          <Card key={key} className="border-border/60 p-6">
            <div className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></div>
            <div className="mt-4 font-semibold">{t(`sections.whyItems.${key}` as const)}</div>
            <p className="mt-1 text-sm text-muted-foreground">{t(`sections.whyItems.${key}Desc` as const)}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}

function Index() {
  return (
    <>
      <Hero />
      <Suspense fallback={null}><Categories /></Suspense>
      <Suspense fallback={null}><Featured /></Suspense>
      <Why />
    </>
  );
}
