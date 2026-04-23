import type { ProductView } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCreateProduct,
  useDeleteProduct,
  useInventory,
  useLowStockProducts,
  useUpdateProduct,
} from "@/lib/backend";
import {
  AlertTriangle,
  Edit2,
  Package,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ProductFormState {
  name: string;
  sku: string;
  description: string;
  category: string;
  unitPrice: string;
  quantity: string;
  reorderLevel: string;
}

const emptyForm: ProductFormState = {
  name: "",
  sku: "",
  description: "",
  category: "",
  unitPrice: "",
  quantity: "",
  reorderLevel: "",
};

function toProductInput(f: ProductFormState) {
  return {
    name: f.name,
    sku: f.sku,
    description: f.description,
    category: f.category,
    unitPrice: Number.parseFloat(f.unitPrice) || 0,
    quantity: BigInt(Math.max(0, Number.parseInt(f.quantity, 10) || 0)),
    reorderLevel: BigInt(Math.max(0, Number.parseInt(f.reorderLevel, 10) || 0)),
  };
}

export default function InventoryPage() {
  const { data: products, isLoading } = useInventory();
  const { data: lowStock } = useLowStockProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<ProductView | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm);

  const filtered = (products ?? []).filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()),
  );

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(p: ProductView) {
    setEditing(p);
    setForm({
      name: p.name,
      sku: p.sku,
      description: p.description,
      category: p.category,
      unitPrice: String(p.unitPrice),
      quantity: String(Number(p.quantity)),
      reorderLevel: String(Number(p.reorderLevel)),
    });
    setDialogOpen(true);
  }

  function handleFormChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const input = toProductInput(form);
    if (editing) {
      await updateProduct.mutateAsync({ id: editing.id, data: input });
      toast.success("Product updated");
    } else {
      await createProduct.mutateAsync(input);
      toast.success("Product added");
    }
    setDialogOpen(false);
  }

  async function handleDelete(id: bigint) {
    await deleteProduct.mutateAsync(id);
    toast.success("Product removed");
  }

  const lowStockIds = new Set((lowStock ?? []).map((p) => String(p.id)));

  return (
    <div className="p-6 space-y-6" data-ocid="inventory.page">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            Inventory
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Track your products and stock levels
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="gap-2"
          data-ocid="inventory.add_button"
        >
          <Plus className="w-4 h-4" /> Add Product
        </Button>
      </div>

      {/* Low stock alert */}
      {(lowStock?.length ?? 0) > 0 && (
        <div
          className="flex items-center gap-3 p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800"
          data-ocid="inventory.low_stock.alert"
        >
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <p className="text-sm font-medium">
            {lowStock!.length} product{lowStock!.length !== 1 ? "s" : ""} below
            reorder level — {lowStock!.map((p) => p.name).join(", ")}
          </p>
        </div>
      )}

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search products…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-ocid="inventory.search_input"
        />
      </div>

      {/* List */}
      {isLoading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-20 w-full rounded-xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center" data-ocid="inventory.empty_state">
          <Package className="w-12 h-12 mx-auto mb-3 text-muted-foreground/40" />
          <p className="font-medium text-foreground">No products found</p>
          <p className="text-sm text-muted-foreground mt-1">
            {search
              ? "Try a different search term."
              : "Add your first product to get started."}
          </p>
          {!search && (
            <Button
              onClick={openAdd}
              className="mt-4 gap-2"
              data-ocid="inventory.empty_state.add_button"
            >
              <Plus className="w-4 h-4" /> Add Product
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3" data-ocid="inventory.list">
          {filtered.map((p, idx) => {
            const isLow = lowStockIds.has(String(p.id));
            return (
              <Card
                key={String(p.id)}
                className="shadow-subtle hover:shadow-elevated transition-smooth"
                data-ocid={`inventory.item.${idx + 1}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Package className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-foreground text-sm">
                          {p.name}
                        </p>
                        <span className="text-xs text-muted-foreground font-mono">
                          {p.sku}
                        </span>
                        {isLow && (
                          <Badge
                            variant="outline"
                            className="text-xs border-yellow-400 text-yellow-700 bg-yellow-50"
                          >
                            Low Stock
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {p.category}
                      </p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-sm font-semibold text-foreground">
                          SAR {p.unitPrice.toLocaleString()}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Stock:{" "}
                          <span
                            className={
                              isLow
                                ? "text-yellow-700 font-semibold"
                                : "text-foreground"
                            }
                          >
                            {Number(p.quantity)}
                          </span>
                          {" / min "}
                          {Number(p.reorderLevel)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 hover:bg-primary/10 hover:text-primary"
                        onClick={() => openEdit(p)}
                        data-ocid={`inventory.edit_button.${idx + 1}`}
                        aria-label="Edit product"
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleDelete(p.id)}
                        data-ocid={`inventory.delete_button.${idx + 1}`}
                        aria-label="Delete product"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="inventory.dialog">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Product" : "Add Product"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="name">Product Name *</Label>
                <Input
                  id="name"
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  placeholder="Premium Coffee Beans"
                  required
                  data-ocid="inventory.name.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sku">SKU *</Label>
                <Input
                  id="sku"
                  name="sku"
                  value={form.sku}
                  onChange={handleFormChange}
                  placeholder="COF-001"
                  required
                  data-ocid="inventory.sku.input"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                name="description"
                value={form.description}
                onChange={handleFormChange}
                placeholder="Product description"
                data-ocid="inventory.description.input"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  name="category"
                  value={form.category}
                  onChange={handleFormChange}
                  placeholder="Beverages"
                  data-ocid="inventory.category.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="unitPrice">Unit Price (SAR)</Label>
                <Input
                  id="unitPrice"
                  name="unitPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.unitPrice}
                  onChange={handleFormChange}
                  placeholder="85"
                  data-ocid="inventory.unit_price.input"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="quantity">Current Stock</Label>
                <Input
                  id="quantity"
                  name="quantity"
                  type="number"
                  min="0"
                  value={form.quantity}
                  onChange={handleFormChange}
                  placeholder="100"
                  data-ocid="inventory.quantity.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reorderLevel">Reorder Level</Label>
                <Input
                  id="reorderLevel"
                  name="reorderLevel"
                  type="number"
                  min="0"
                  value={form.reorderLevel}
                  onChange={handleFormChange}
                  placeholder="20"
                  data-ocid="inventory.reorder_level.input"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                data-ocid="inventory.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createProduct.isPending || updateProduct.isPending}
                data-ocid="inventory.submit_button"
              >
                {editing ? "Save Changes" : "Add Product"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
