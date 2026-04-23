import Common "common";

module {
  public type Product = {
    id : Common.ProductId;
    var name : Text;
    var sku : Text;
    var quantity : Nat;
    var unitPrice : Float;
    var category : Text;
    var description : Text;
    var reorderLevel : Nat;
    createdAt : Common.Timestamp;
  };

  // Shared (immutable) type for API boundary
  public type ProductView = {
    id : Common.ProductId;
    name : Text;
    sku : Text;
    quantity : Nat;
    unitPrice : Float;
    category : Text;
    description : Text;
    reorderLevel : Nat;
    createdAt : Common.Timestamp;
  };

  public type ProductInput = {
    name : Text;
    sku : Text;
    quantity : Nat;
    unitPrice : Float;
    category : Text;
    description : Text;
    reorderLevel : Nat;
  };
};
