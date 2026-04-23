import { r as reactExports, j as jsxRuntimeExports, d as Button, e as Search, I as Input, S as Skeleton, P as Package, B as Badge, u as ue } from "./index-D3bAJXXT.js";
import { C as Card, c as CardContent } from "./card-J_bWnFzv.js";
import { P as Plus, D as Dialog, a as DialogContent, b as DialogHeader, c as DialogTitle, L as Label } from "./label-DNeETzVt.js";
import { g as useInventory, h as useLowStockProducts, i as useCreateProduct, j as useUpdateProduct, k as useDeleteProduct } from "./backend-DwhNGUwx.js";
import { T as TriangleAlert } from "./triangle-alert-CwTVlmqI.js";
import { P as Pen } from "./pen-CvgnsclV.js";
import { T as Trash2 } from "./trash-2-V-ozzNa2.js";
const emptyForm = {
  name: "",
  sku: "",
  description: "",
  category: "",
  unitPrice: "",
  quantity: "",
  reorderLevel: ""
};
function toProductInput(f) {
  return {
    name: f.name,
    sku: f.sku,
    description: f.description,
    category: f.category,
    unitPrice: Number.parseFloat(f.unitPrice) || 0,
    quantity: BigInt(Math.max(0, Number.parseInt(f.quantity, 10) || 0)),
    reorderLevel: BigInt(Math.max(0, Number.parseInt(f.reorderLevel, 10) || 0))
  };
}
function InventoryPage() {
  const { data: products, isLoading } = useInventory();
  const { data: lowStock } = useLowStockProducts();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const [search, setSearch] = reactExports.useState("");
  const [dialogOpen, setDialogOpen] = reactExports.useState(false);
  const [editing, setEditing] = reactExports.useState(null);
  const [form, setForm] = reactExports.useState(emptyForm);
  const filtered = (products ?? []).filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())
  );
  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }
  function openEdit(p) {
    setEditing(p);
    setForm({
      name: p.name,
      sku: p.sku,
      description: p.description,
      category: p.category,
      unitPrice: String(p.unitPrice),
      quantity: String(Number(p.quantity)),
      reorderLevel: String(Number(p.reorderLevel))
    });
    setDialogOpen(true);
  }
  function handleFormChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }
  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    const input = toProductInput(form);
    if (editing) {
      await updateProduct.mutateAsync({ id: editing.id, data: input });
      ue.success("Product updated");
    } else {
      await createProduct.mutateAsync(input);
      ue.success("Product added");
    }
    setDialogOpen(false);
  }
  async function handleDelete(id) {
    await deleteProduct.mutateAsync(id);
    ue.success("Product removed");
  }
  const lowStockIds = new Set((lowStock ?? []).map((p) => String(p.id)));
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "p-6 space-y-6", "data-ocid": "inventory.page", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center justify-between gap-4 flex-wrap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h1", { className: "font-display font-bold text-2xl text-foreground", children: "Inventory" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-muted-foreground text-sm mt-0.5", children: "Track your products and stock levels" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Button,
        {
          onClick: openAdd,
          className: "gap-2",
          "data-ocid": "inventory.add_button",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
            " Add Product"
          ]
        }
      )
    ] }),
    ((lowStock == null ? void 0 : lowStock.length) ?? 0) > 0 && /* @__PURE__ */ jsxRuntimeExports.jsxs(
      "div",
      {
        className: "flex items-center gap-3 p-3 rounded-lg bg-yellow-50 border border-yellow-200 text-yellow-800",
        "data-ocid": "inventory.low_stock.alert",
        children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(TriangleAlert, { className: "w-4 h-4 flex-shrink-0" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "text-sm font-medium", children: [
            lowStock.length,
            " product",
            lowStock.length !== 1 ? "s" : "",
            " below reorder level — ",
            lowStock.map((p) => p.name).join(", ")
          ] })
        ]
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "relative max-w-sm", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(
        Input,
        {
          placeholder: "Search products…",
          value: search,
          onChange: (e) => setSearch(e.target.value),
          className: "pl-9",
          "data-ocid": "inventory.search_input"
        }
      )
    ] }),
    isLoading ? /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", children: [1, 2, 3, 4].map((i) => /* @__PURE__ */ jsxRuntimeExports.jsx(Skeleton, { className: "h-20 w-full rounded-xl" }, i)) }) : filtered.length === 0 ? /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "py-16 text-center", "data-ocid": "inventory.empty_state", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Package, { className: "w-12 h-12 mx-auto mb-3 text-muted-foreground/40" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-foreground", children: "No products found" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-sm text-muted-foreground mt-1", children: search ? "Try a different search term." : "Add your first product to get started." }),
      !search && /* @__PURE__ */ jsxRuntimeExports.jsxs(
        Button,
        {
          onClick: openAdd,
          className: "mt-4 gap-2",
          "data-ocid": "inventory.empty_state.add_button",
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Plus, { className: "w-4 h-4" }),
            " Add Product"
          ]
        }
      )
    ] }) : /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "space-y-3", "data-ocid": "inventory.list", children: filtered.map((p, idx) => {
      const isLow = lowStockIds.has(String(p.id));
      return /* @__PURE__ */ jsxRuntimeExports.jsx(
        Card,
        {
          className: "shadow-subtle hover:shadow-elevated transition-smooth",
          "data-ocid": `inventory.item.${idx + 1}`,
          children: /* @__PURE__ */ jsxRuntimeExports.jsx(CardContent, { className: "p-4", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxRuntimeExports.jsx(Package, { className: "w-5 h-5 text-primary" }) }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "min-w-0 flex-1", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "font-medium text-foreground text-sm", children: p.name }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "text-xs text-muted-foreground font-mono", children: p.sku }),
                isLow && /* @__PURE__ */ jsxRuntimeExports.jsx(
                  Badge,
                  {
                    variant: "outline",
                    className: "text-xs border-yellow-400 text-yellow-700 bg-yellow-50",
                    children: "Low Stock"
                  }
                )
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "text-xs text-muted-foreground mt-0.5", children: p.category }),
              /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-4 mt-1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-sm font-semibold text-foreground", children: [
                  "SAR ",
                  p.unitPrice.toLocaleString()
                ] }),
                /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "text-xs text-muted-foreground", children: [
                  "Stock:",
                  " ",
                  /* @__PURE__ */ jsxRuntimeExports.jsx(
                    "span",
                    {
                      className: isLow ? "text-yellow-700 font-semibold" : "text-foreground",
                      children: Number(p.quantity)
                    }
                  ),
                  " / min ",
                  Number(p.reorderLevel)
                ] })
              ] })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex items-center gap-2 flex-shrink-0", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  variant: "ghost",
                  size: "icon",
                  className: "w-8 h-8 hover:bg-primary/10 hover:text-primary",
                  onClick: () => openEdit(p),
                  "data-ocid": `inventory.edit_button.${idx + 1}`,
                  "aria-label": "Edit product",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Pen, { className: "w-4 h-4" })
                }
              ),
              /* @__PURE__ */ jsxRuntimeExports.jsx(
                Button,
                {
                  variant: "ghost",
                  size: "icon",
                  className: "w-8 h-8 hover:bg-destructive/10 hover:text-destructive",
                  onClick: () => handleDelete(p.id),
                  "data-ocid": `inventory.delete_button.${idx + 1}`,
                  "aria-label": "Delete product",
                  children: /* @__PURE__ */ jsxRuntimeExports.jsx(Trash2, { className: "w-4 h-4" })
                }
              )
            ] })
          ] }) })
        },
        String(p.id)
      );
    }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Dialog, { open: dialogOpen, onOpenChange: setDialogOpen, children: /* @__PURE__ */ jsxRuntimeExports.jsxs(DialogContent, { "data-ocid": "inventory.dialog", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(DialogHeader, { children: /* @__PURE__ */ jsxRuntimeExports.jsx(DialogTitle, { children: editing ? "Edit Product" : "Add Product" }) }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("form", { onSubmit: handleSubmit, className: "space-y-4 mt-2", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "name", children: "Product Name *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "name",
                name: "name",
                value: form.name,
                onChange: handleFormChange,
                placeholder: "Premium Coffee Beans",
                required: true,
                "data-ocid": "inventory.name.input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "sku", children: "SKU *" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "sku",
                name: "sku",
                value: form.sku,
                onChange: handleFormChange,
                placeholder: "COF-001",
                required: true,
                "data-ocid": "inventory.sku.input"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "description", children: "Description" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Input,
            {
              id: "description",
              name: "description",
              value: form.description,
              onChange: handleFormChange,
              placeholder: "Product description",
              "data-ocid": "inventory.description.input"
            }
          )
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "category", children: "Category" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "category",
                name: "category",
                value: form.category,
                onChange: handleFormChange,
                placeholder: "Beverages",
                "data-ocid": "inventory.category.input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "unitPrice", children: "Unit Price (SAR)" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "unitPrice",
                name: "unitPrice",
                type: "number",
                min: "0",
                step: "0.01",
                value: form.unitPrice,
                onChange: handleFormChange,
                placeholder: "85",
                "data-ocid": "inventory.unit_price.input"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "grid grid-cols-2 gap-3", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "quantity", children: "Current Stock" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "quantity",
                name: "quantity",
                type: "number",
                min: "0",
                value: form.quantity,
                onChange: handleFormChange,
                placeholder: "100",
                "data-ocid": "inventory.quantity.input"
              }
            )
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "space-y-1.5", children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx(Label, { htmlFor: "reorderLevel", children: "Reorder Level" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              Input,
              {
                id: "reorderLevel",
                name: "reorderLevel",
                type: "number",
                min: "0",
                value: form.reorderLevel,
                onChange: handleFormChange,
                placeholder: "20",
                "data-ocid": "inventory.reorder_level.input"
              }
            )
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "flex justify-end gap-3 pt-2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "button",
              variant: "outline",
              onClick: () => setDialogOpen(false),
              "data-ocid": "inventory.cancel_button",
              children: "Cancel"
            }
          ),
          /* @__PURE__ */ jsxRuntimeExports.jsx(
            Button,
            {
              type: "submit",
              disabled: createProduct.isPending || updateProduct.isPending,
              "data-ocid": "inventory.submit_button",
              children: editing ? "Save Changes" : "Add Product"
            }
          )
        ] })
      ] })
    ] }) })
  ] });
}
export {
  InventoryPage as default
};
