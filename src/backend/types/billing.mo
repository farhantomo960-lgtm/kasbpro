import Common "common";

module {
  public type InvoiceStatus = { #paid; #unpaid };

  public type InvoiceItem = {
    productId : Common.ProductId;
    productName : Text;
    quantity : Nat;
    unitPrice : Float;
    lineTotal : Float;
  };

  public type Invoice = {
    id : Common.InvoiceId;
    customerId : Common.CustomerId;
    customerName : Text;
    items : [InvoiceItem];
    subtotal : Float;
    tax : Float;
    discount : Float;
    total : Float;
    var status : InvoiceStatus;
    createdAt : Common.Timestamp;
  };

  // Shared (immutable) type for API boundary
  public type InvoiceView = {
    id : Common.InvoiceId;
    customerId : Common.CustomerId;
    customerName : Text;
    items : [InvoiceItem];
    subtotal : Float;
    tax : Float;
    discount : Float;
    total : Float;
    status : InvoiceStatus;
    createdAt : Common.Timestamp;
  };

  public type InvoiceInput = {
    customerId : Common.CustomerId;
    customerName : Text;
    items : [InvoiceItem];
    subtotal : Float;
    tax : Float;
    discount : Float;
    total : Float;
  };
};
