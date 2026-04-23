import type { CustomerView } from "@/backend";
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
  useCreateCustomer,
  useCustomers,
  useDeleteCustomer,
  useUpdateCustomer,
} from "@/lib/backend";
import { Edit2, Plus, Search, Trash2, Users } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface CustomerFormState {
  name: string;
  email: string;
  phone: string;
  address: string;
}

const emptyForm: CustomerFormState = {
  name: "",
  email: "",
  phone: "",
  address: "",
};

export default function CustomersPage() {
  const { data: customers, isLoading } = useCustomers();
  const createCustomer = useCreateCustomer();
  const updateCustomer = useUpdateCustomer();
  const deleteCustomer = useDeleteCustomer();

  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<CustomerView | null>(null);
  const [form, setForm] = useState<CustomerFormState>(emptyForm);

  const filtered = (customers ?? []).filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search),
  );

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(c: CustomerView) {
    setEditing(c);
    setForm({
      name: c.name,
      email: c.email,
      phone: c.phone,
      address: c.address,
    });
    setDialogOpen(true);
  }

  function handleFormChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editing) {
      await updateCustomer.mutateAsync({ id: editing.id, data: form });
      toast.success("Customer updated");
    } else {
      await createCustomer.mutateAsync(form);
      toast.success("Customer added");
    }
    setDialogOpen(false);
  }

  async function handleDelete(id: bigint) {
    await deleteCustomer.mutateAsync(id);
    toast.success("Customer removed");
  }

  return (
    <div className="p-6 space-y-6" data-ocid="customers.page">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            Customers
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Manage your customer relationships
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="gap-2"
          data-ocid="customers.add_button"
        >
          <Plus className="w-4 h-4" /> Add Customer
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search customers…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-ocid="customers.search_input"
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
        <div className="py-16 text-center" data-ocid="customers.empty_state">
          <Users className="w-12 h-12 mx-auto mb-3 text-muted-foreground/40" />
          <p className="font-medium text-foreground">No customers found</p>
          <p className="text-sm text-muted-foreground mt-1">
            {search
              ? "Try a different search term."
              : "Add your first customer to get started."}
          </p>
          {!search && (
            <Button
              onClick={openAdd}
              className="mt-4 gap-2"
              data-ocid="customers.empty_state.add_button"
            >
              <Plus className="w-4 h-4" /> Add Customer
            </Button>
          )}
        </div>
      ) : (
        <div className="space-y-3" data-ocid="customers.list">
          {filtered.map((c, idx) => (
            <Card
              key={String(c.id)}
              className="shadow-subtle hover:shadow-elevated transition-smooth"
              data-ocid={`customers.item.${idx + 1}`}
            >
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="text-primary font-semibold text-sm">
                      {c.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-foreground text-sm">
                        {c.name}
                      </p>
                      <Badge variant="outline" className="text-xs">
                        {Number(c.totalPurchases)} purchases
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">
                      {c.email}
                    </p>
                    <p className="text-xs text-muted-foreground">{c.phone}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-8 h-8 hover:bg-primary/10 hover:text-primary"
                      onClick={() => openEdit(c)}
                      data-ocid={`customers.edit_button.${idx + 1}`}
                      aria-label="Edit customer"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="w-8 h-8 hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => handleDelete(c.id)}
                      data-ocid={`customers.delete_button.${idx + 1}`}
                      aria-label="Delete customer"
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

      {/* Add / Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent data-ocid="customers.dialog">
          <DialogHeader>
            <DialogTitle>
              {editing ? "Edit Customer" : "Add Customer"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full Name *</Label>
              <Input
                id="name"
                name="name"
                value={form.name}
                onChange={handleFormChange}
                placeholder="Ahmed Al-Rashid"
                required
                data-ocid="customers.name.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleFormChange}
                placeholder="ahmed@example.com"
                data-ocid="customers.email.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                name="phone"
                value={form.phone}
                onChange={handleFormChange}
                placeholder="+966 50 123 4567"
                data-ocid="customers.phone.input"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                name="address"
                value={form.address}
                onChange={handleFormChange}
                placeholder="Riyadh, Saudi Arabia"
                data-ocid="customers.address.input"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                data-ocid="customers.cancel_button"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createCustomer.isPending || updateCustomer.isPending}
                data-ocid="customers.submit_button"
              >
                {editing ? "Save Changes" : "Add Customer"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
