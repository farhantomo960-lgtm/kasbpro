import List "mo:core/List";
import Common "../types/common";
import BillingTypes "../types/billing";
import CustomerTypes "../types/customers";
import InventoryTypes "../types/inventory";
import BillingLib "../lib/billing";
import CustomerLib "../lib/customers";
import InventoryLib "../lib/inventory";

mixin (
  invoices : List.List<BillingTypes.Invoice>,
  nextInvoiceId : { var val : Nat },
  customers : List.List<CustomerTypes.Customer>,
  products : List.List<InventoryTypes.Product>,
) {
  public func createInvoice(input : BillingTypes.InvoiceInput) : async BillingTypes.InvoiceView {
    let (invoice, newId) = BillingLib.createInvoice(invoices, nextInvoiceId.val, input);
    nextInvoiceId.val := newId;
    // Update customer purchases and inventory quantities
    CustomerLib.incrementPurchases(customers, input.customerId, 1);
    for (item in input.items.values()) {
      InventoryLib.adjustQuantity(products, item.productId, -item.quantity.toInt());
    };
    BillingLib.toView(invoice);
  };

  public query func getInvoices() : async [BillingTypes.InvoiceView] {
    BillingLib.getInvoices(invoices);
  };

  public query func getInvoice(id : Common.InvoiceId) : async ?BillingTypes.InvoiceView {
    BillingLib.getInvoice(invoices, id);
  };

  public func markInvoicePaid(id : Common.InvoiceId) : async Bool {
    BillingLib.markInvoicePaid(invoices, id);
  };

  public func deleteInvoice(id : Common.InvoiceId) : async Bool {
    BillingLib.deleteInvoice(invoices, id);
  };
};
