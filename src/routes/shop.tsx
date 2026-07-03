import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/features/product/product-card";
import { api } from "@/lib/api";

interface SearchParams { category?: string; q?: string }

const productsQO = (p: SearchParams) =>
  queryOptions({
    queryKey: ["products", p],
    queryFn: () => api.listProducts({ categoryId: p.category, q: p.q }),
  });
const categoriesQO = queryOptions({
  queryKey: ["categories"],
  queryFn: () => api.listCategories(),
});

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): SearchParams => ({
    category: typeof s.category === "string" ? s.category : undefined,
    q: typeof s.q === "string" ? s.q : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Shop — AgriStore" },
      { name: "description", content: "Browse our full range of agricultural inputs." },
    ],
  }),
  loaderDeps: ({ search }) => ({ category: search.category, q: search.q }),
  loader: ({ context, deps }) => {
    context.queryClient.prefetchQuery(productsQO(deps));
    context.queryClient.prefetchQuery(categoriesQO);
  },
  component: Shop,
});

function Shop() {
  const { t } = useTranslation();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [query, setQuery] = useState(search.q ?? "");
  const { data: cats } = useSuspenseQuery(categoriesQO);
  const { data: products } = useSuspenseQuery(productsQO(search));

  return (
    <div className="container-page py-10">
      <h1 className="font-display text-4xl font-semibold">{t("nav.shop")}</h1>

      <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && navigate({ search: (s: SearchParams) => ({ ...s, q: query || undefined }) })}
            placeholder={t("common.search")}
            className="pl-9"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <Button
          variant={!search.category ? "default" : "outline"}
          size="sm"
          onClick={() => navigate({ search: (s: SearchParams) => ({ ...s, category: undefined }) })}
        >All</Button>
        {cats.map((c) => (
          <Button
            key={c.id}
            variant={search.category === c.id ? "default" : "outline"}
            size="sm"
            onClick={() => navigate({ search: (s: SearchParams) => ({ ...s, category: c.id }) })}
          >{c.name}</Button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
      {products.length === 0 && (
        <div className="py-20 text-center text-muted-foreground">No products found.</div>
      )}
    </div>
  );
}
