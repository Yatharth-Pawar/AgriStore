import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient, queryOptions } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { useState, useRef } from "react";
import { Plus, Upload, Loader2 } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { inr } from "@/lib/format";

const productsQO = queryOptions({ queryKey: ["products", "admin"], queryFn: () => api.listProducts() });
const categoriesQO = queryOptions({ queryKey: ["categories"], queryFn: () => api.listCategories() });

export const Route = createFileRoute("/admin/products")({
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(productsQO);
    context.queryClient.prefetchQuery(categoriesQO);
  },
  component: AdminProducts,
});

function AdminProducts() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const { data: products } = useSuspenseQuery(productsQO);
  const { data: categories } = useSuspenseQuery(categoriesQO);
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    nameEn: "",
    descriptionEn: "",
    brand: "",
    categoryId: "",
    sku: "",
    label: "",
    price: "",
    mrp: "",
    stock: "",
    imageUrls: [] as string[],
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await api.uploadImage(file);
      setForm((f) => ({ ...f, imageUrls: [...f.imageUrls, url] }));
      toast.success("Image uploaded");
    } catch (err) {
      toast.error(String(err));
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleCreate = async () => {
    if (!form.nameEn || !form.categoryId || !form.sku || !form.label || !form.price) {
      toast.error("Fill required fields");
      return;
    }
    setSaving(true);
    try {
      await api.createProduct({
        nameEn: form.nameEn,
        descriptionEn: form.descriptionEn || form.nameEn,
        brand: form.brand || undefined,
        categoryId: form.categoryId,
        variants: [{
          sku: form.sku,
          label: form.label,
          price: parseFloat(form.price),
          mrp: parseFloat(form.mrp || form.price),
          stockQuantity: parseInt(form.stock || "0", 10),
          imageUrls: form.imageUrls.length > 0 ? form.imageUrls : ["https://placehold.co/400x400/22c55e/ffffff?text=Product"],
        }],
      });
      await qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product created");
      setOpen(false);
      setForm({ nameEn: "", descriptionEn: "", brand: "", categoryId: "", sku: "", label: "", price: "", mrp: "", stock: "", imageUrls: [] });
    } catch (err) {
      toast.error(String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold">{t("admin.products")}</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 size-4" /> Add product</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add new product</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-2">
              <div>
                <Label>Name</Label>
                <Input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} />
              </div>
              <div>
                <Label>Brand</Label>
                <Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
              </div>
              <div>
                <Label>Category</Label>
                <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>SKU</Label><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
                <div><Label>Variant label</Label><Input value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} placeholder="1 kg" /></div>
                <div><Label>Price (₹)</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
                <div><Label>MRP (₹)</Label><Input type="number" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} /></div>
                <div><Label>Stock</Label><Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} /></div>
              </div>
              <div>
                <Label>Product images</Label>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleUpload} />
                <Button type="button" variant="outline" className="mt-1" onClick={() => fileRef.current?.click()} disabled={uploading}>
                  {uploading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Upload className="mr-2 size-4" />}
                  Upload image
                </Button>
                {form.imageUrls.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {form.imageUrls.map((url) => (
                      <img key={url} src={url} alt="" className="size-16 rounded-md object-cover" />
                    ))}
                  </div>
                )}
              </div>
              <Button onClick={handleCreate} disabled={saving}>
                {saving && <Loader2 className="mr-2 size-4 animate-spin" />}
                Create product
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-4 overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Product</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Variants</TableHead>
              <TableHead className="text-right">Price range</TableHead>
              <TableHead className="text-right">Total stock</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map((p) => {
              const min = Math.min(...p.variants.map((v) => v.price));
              const max = Math.max(...p.variants.map((v) => v.price));
              const stock = p.variants.reduce((s, v) => s + v.stock, 0);
              return (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <img src={p.images[0]} alt="" className="size-10 rounded-md object-cover" />
                      <span className="font-medium">{p.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>{p.brand}</TableCell>
                  <TableCell>{p.variants.map((v) => v.label).join(", ")}</TableCell>
                  <TableCell className="text-right">{inr(min)} – {inr(max)}</TableCell>
                  <TableCell className="text-right">{stock}</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
