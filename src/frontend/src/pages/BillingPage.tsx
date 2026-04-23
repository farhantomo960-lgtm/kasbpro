import { InvoiceStatus } from "@/backend";
import type { InvoiceView } from "@/backend";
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useCreateInvoice,
  useCustomers,
  useDeleteInvoice,
  useInvoices,
  useMarkInvoicePaid,
  useProducts,
} from "@/lib/backend";
import jsPDF from "jspdf";
import {
  CheckCircle,
  Download,
  FileText,
  Plus,
  Printer,
  Trash2,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

// ── Invoice PDF generator ────────────────────────────────────────────────────

function generatePDF(inv: InvoiceView) {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.text("KasbPro", 14, 22);
  doc.setFontSize(12);
  doc.text("Tax Invoice", 14, 32);
  doc.setFontSize(10);
  doc.text(`Invoice #${String(inv.id)}`, 14, 45);
  doc.text(`Customer: ${inv.customerName}`, 14, 53);
  doc.text(
    `Status: ${inv.status === InvoiceStatus.paid ? "Paid" : "Unpaid"}`,
    14,
    61,
  );

  doc.setLineWidth(0.3);
  doc.line(14, 68, 196, 68);

  let y = 76;
  doc.setFontSize(9);
  doc.text("Item", 14, y);
  doc.text("Qty", 110, y);
  doc.text("Unit Price", 135, y);
  doc.text("Total", 170, y);
  y += 6;
  doc.line(14, y, 196, y);
  y += 5;

  for (const item of inv.items) {
    doc.text(item.productName, 14, y);
    doc.text(String(Number(item.quantity)), 110, y);
    doc.text(`SAR ${item.unitPrice.toFixed(2)}`, 135, y);
    doc.text(`SAR ${item.lineTotal.toFixed(2)}`, 170, y);
    y += 7;
  }

  y += 4;
  doc.line(14, y, 196, y);
  y += 7;
  doc.text(`Subtotal: SAR ${inv.subtotal.toFixed(2)}`, 135, y);
  y += 7;
  doc.text(`Tax: SAR ${inv.tax.toFixed(2)}`, 135, y);
  y += 7;
  doc.text(`Discount: -SAR ${inv.discount.toFixed(2)}`, 135, y);
  y += 7;
  doc.setFontSize(11);
  doc.text(`Total: SAR ${inv.total.toFixed(2)}`, 135, y);

  doc.save(`invoice-${String(inv.id)}.pdf`);
}

// ── Status badge ─────────────────────────────────────────────────────────────

function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  if (status === InvoiceStatus.paid) {
    return (
      <Badge className="bg-green-100 text-green-800 border-0 text-xs">
        Paid
      </Badge>
    );
  }
  return (
    <Badge className="bg-yellow-100 text-yellow-800 border-0 text-xs">
      Unpaid
    </Badge>
  );
}

// ── New invoice form state ────────────────────────────────────────────────────

let _lineCounter = 0;
function newLineId() {
  return ++_lineCounter;
}

interface LineItem {
  _key: number;
  productId: string;
  productName: string;
  quantity: string;
  unitPrice: string;
}

export default function BillingPage() {
  const { data: invoices, isLoading } = useInvoices();
  const { data: customers } = useCustomers();
  const { data: products } = useProducts();
  const createInvoice = useCreateInvoice();
  const markPaid = useMarkInvoicePaid();
  const deleteInvoice = useDeleteInvoice();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewInv, setViewInv] = useState<InvoiceView | null>(null);
  const [customerId, setCustomerId] = useState("");
  const [taxRate, setTaxRate] = useState("15");
  const [discount, setDiscount] = useState("0");
  const [lines, setLines] = useState<LineItem[]>([
    {
      _key: newLineId(),
      productId: "",
      productName: "",
      quantity: "1",
      unitPrice: "",
    },
  ]);

  const printRef = useRef<HTMLDivElement>(null);

  function handlePrint(inv: InvoiceView) {
    setViewInv(inv);
    setTimeout(() => window.print(), 300);
  }

  function openAdd() {
    setCustomerId("");
    setTaxRate("15");
    setDiscount("0");
    setLines([
      {
        _key: newLineId(),
        productId: "",
        productName: "",
        quantity: "1",
        unitPrice: "",
      },
    ]);
    setDialogOpen(true);
  }

  function setLine(i: number, field: keyof LineItem, value: string) {
    setLines((prev) => {
      const next = [...prev];
      next[i] = { ...next[i], [field]: value };
      if (field === "productId") {
        const prod = (products ?? []).find((p) => String(p.id) === value);
        if (prod) {
          next[i].productName = prod.name;
          next[i].unitPrice = String(prod.unitPrice);
        }
      }
      return next;
    });
  }

  function addLine() {
    setLines((prev) => [
      ...prev,
      {
        _key: newLineId(),
        productId: "",
        productName: "",
        quantity: "1",
        unitPrice: "",
      },
    ]);
  }

  function removeLine(i: number) {
    setLines((prev) => prev.filter((_, idx) => idx !== i));
  }

  const subtotal = lines.reduce((sum, l) => {
    const qty = Number(l.quantity) || 0;
    const price = Number(l.unitPrice) || 0;
    return sum + qty * price;
  }, 0);
  const taxAmt = subtotal * ((Number(taxRate) || 0) / 100);
  const discAmt = Number(discount) || 0;
  const total = subtotal + taxAmt - discAmt;

  async function handleCreateInvoice(e: React.FormEvent) {
    e.preventDefault();
    const customer = (customers ?? []).find((c) => String(c.id) === customerId);
    if (!customer) {
      toast.error("Select a customer");
      return;
    }

    const items = lines
      .filter((l) => l.productId && Number(l.quantity) > 0)
      .map((l) => ({
        productId: BigInt(l.productId),
        productName: l.productName || "Unknown",
        quantity: BigInt(Math.max(1, Number.parseInt(l.quantity, 10) || 1)),
        unitPrice: Number.parseFloat(l.unitPrice) || 0,
        lineTotal:
          (Number.parseInt(l.quantity, 10) || 1) *
          (Number.parseFloat(l.unitPrice) || 0),
      }));

    if (items.length === 0) {
      toast.error("Add at least one item");
      return;
    }

    await createInvoice.mutateAsync({
      customerId: customer.id,
      customerName: customer.name,
      items,
      subtotal,
      tax: taxAmt,
      discount: discAmt,
      total,
    });
    toast.success("Invoice created");
    setDialogOpen(false);
  }

  async function handleMarkPaid(id: bigint) {
    await markPaid.mutateAsync(id);
    toast.success("Invoice marked as paid");
  }

  async function handleDelete(id: bigint) {
    await deleteInvoice.mutateAsync(id);
    toast.success("Invoice deleted");
  }

  const sorted = [...(invoices ?? [])].sort(
    (a, b) => Number(b.id) - Number(a.id),
  );

  return (
    <div className="p-6 space-y-6" data-ocid="billing.page">
      {/* Print-only view — hidden on screen */}
      {viewInv && (
        <div className="hidden print:block" ref={printRef}>
          <h1 className="text-2xl font-bold mb-2">KasbPro — Tax Invoice</h1>
          <p>Invoice #{String(viewInv.id)}</p>
          <p>Customer: {viewInv.customerName}</p>
          <p>
            Status: {viewInv.status === InvoiceStatus.paid ? "Paid" : "Unpaid"}
          </p>
          <hr className="my-4" />
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="text-left">Item</th>
                <th className="text-right">Qty</th>
                <th className="text-right">Unit Price</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {viewInv.items.map((item) => (
                <tr key={item.productName + String(item.quantity)}>
                  <td>{item.productName}</td>
                  <td className="text-right">{Number(item.quantity)}</td>
                  <td className="text-right">
                    SAR {item.unitPrice.toFixed(2)}
                  </td>
                  <td className="text-right">
                    SAR {item.lineTotal.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <hr className="my-4" />
          <p className="text-right">
            Subtotal: SAR {viewInv.subtotal.toFixed(2)}
          </p>
          <p className="text-right">Tax: SAR {viewInv.tax.toFixed(2)}</p>
          <p className="text-right">
            Discount: -SAR {viewInv.discount.toFixed(2)}
          </p>
          <p className="text-right font-bold">
            Total: SAR {viewInv.total.toFixed(2)}
          </p>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap print:hidden">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            Billing
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage invoices and payments
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="gap-2"
          data-ocid="billing.add_button"
        >
          <Plus className="w-4 h-4" /> New Invoice
        </Button>
      </div>

      {/* Invoice list */}
      <div className="print:hidden">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="py-16 text-center" data-ocid="billing.empty_state">
            <FileText className="w-12 h-12 mx-auto mb-3 text-muted-foreground/40" />
            <p className="font-medium text-foreground">No invoices yet</p>
            <p className="text-sm text-muted-foreground mt-1">
              Create your first invoice to get started.
            </p>
            <Button
              onClick={openAdd}
              className="mt-4 gap-2"
              data-ocid="billing.empty_state.add_button"
            >
              <Plus className="w-4 h-4" /> New Invoice
            </Button>
          </div>
        ) : (
          <div className="space-y-3" data-ocid="billing.list">
            {sorted.map((inv, idx) => (
              <Card
                key={String(inv.id)}
                className="shadow-subtle hover:shadow-elevated transition-smooth"
                data-ocid={`billing.item.${idx + 1}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-5 h-5 text-primary" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-foreground text-sm">
                          {inv.customerName}
                        </p>
                        <InvoiceStatusBadge status={inv.status} />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Invoice #{String(inv.id)} · {inv.items.length} item
                        {inv.items.length !== 1 ? "s" : ""}
                      </p>
                      <p className="text-sm font-semibold text-foreground mt-1">
                        SAR{" "}
                        {inv.total.toLocaleString("en-SA", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      {inv.status !== InvoiceStatus.paid && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="w-8 h-8 hover:bg-green-50 hover:text-green-700"
                          onClick={() => handleMarkPaid(inv.id)}
                          data-ocid={`billing.mark_paid_button.${idx + 1}`}
                          aria-label="Mark as paid"
                          title="Mark as paid"
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 hover:bg-primary/10 hover:text-primary"
                        onClick={() => handlePrint(inv)}
                        data-ocid={`billing.print_button.${idx + 1}`}
                        aria-label="Print invoice"
                        title="Print invoice"
                      >
                        <Printer className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 hover:bg-primary/10 hover:text-primary"
                        onClick={() => generatePDF(inv)}
                        data-ocid={`billing.export_button.${idx + 1}`}
                        aria-label="Export PDF"
                        title="Export as PDF"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-8 h-8 hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => handleDelete(inv.id)}
                        data-ocid={`billing.delete_button.${idx + 1}`}
                        aria-label="Delete invoice"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* New invoice dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent
          className="max-w-2xl max-h-[90vh] overflow-y-auto"
          data-ocid="billing.dialog"
        >
          <DialogHeader>
            <DialogTitle>New Invoice</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateInvoice} className="space-y-5 mt-2">
            {/* Customer select */}
            <div className="space-y-1.5">
              <Label htmlFor="customer">Customer *</Label>
              <select
                id="customer"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                required
                data-ocid="billing.customer.select"
              >
                <option value="">Select customer…</option>
                {(customers ?? []).map((c) => (
                  <option key={String(c.id)} value={String(c.id)}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Line items */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Items *</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={addLine}
                  className="text-xs gap-1"
                  data-ocid="billing.add_line_button"
                >
                  <Plus className="w-3 h-3" /> Add Item
                </Button>
              </div>
              {lines.map((line, i) => (
                <div
                  key={line._key}
                  className="grid grid-cols-12 gap-2 items-end"
                  data-ocid={`billing.line_item.${i + 1}`}
                >
                  <div className="col-span-5 space-y-1">
                    {i === 0 && (
                      <Label className="text-xs text-muted-foreground">
                        Product
                      </Label>
                    )}
                    <select
                      value={line.productId}
                      onChange={(e) => setLine(i, "productId", e.target.value)}
                      className="w-full h-8 rounded-md border border-input bg-background px-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">Choose…</option>
                      {(products ?? []).map((p) => (
                        <option key={String(p.id)} value={String(p.id)}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2 space-y-1">
                    {i === 0 && (
                      <Label className="text-xs text-muted-foreground">
                        Qty
                      </Label>
                    )}
                    <Input
                      type="number"
                      min="1"
                      value={line.quantity}
                      onChange={(e) => setLine(i, "quantity", e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="col-span-3 space-y-1">
                    {i === 0 && (
                      <Label className="text-xs text-muted-foreground">
                        Unit Price
                      </Label>
                    )}
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={line.unitPrice}
                      onChange={(e) => setLine(i, "unitPrice", e.target.value)}
                      className="h-8 text-sm"
                    />
                  </div>
                  <div className="col-span-2 flex items-end justify-end gap-1">
                    <span className="text-xs text-muted-foreground pb-1.5">
                      SAR{" "}
                      {(
                        (Number(line.quantity) || 0) *
                        (Number(line.unitPrice) || 0)
                      ).toFixed(0)}
                    </span>
                    {lines.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-destructive hover:bg-destructive/10"
                        onClick={() => removeLine(i)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            {/* Tax & discount */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="taxRate">Tax Rate (%)</Label>
                <Input
                  id="taxRate"
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                  data-ocid="billing.tax.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="discount">Discount (SAR)</Label>
                <Input
                  id="discount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={discount}
                  onChange={(e) => setDiscount(e.target.value)}
                  data-ocid="billing.discount.input"
                />
              </div>
            </div>

            {/* Totals */}
            <div className="bg-muted/40 rounded-lg p-3 space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>SAR {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax ({taxRate}%)</span>
                <span>SAR {taxAmt.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Discount</span>
                <span>-SAR {discAmt.toFixed(2)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-base text-foreground">
                <span>Total</span>
                <span>SAR {total.toFixed(2)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                data-ocid="billing.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createInvoice.isPending}
                data-ocid="billing.submit_button"
              >
                Create Invoice
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
