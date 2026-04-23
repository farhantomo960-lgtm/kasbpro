import List "mo:core/List";
import Time "mo:core/Time";
import Common "../types/common";
import InventoryTypes "../types/inventory";

module {
  public func toView(p : InventoryTypes.Product) : InventoryTypes.ProductView {
    {
      id = p.id;
      name = p.name;
      sku = p.sku;
      quantity = p.quantity;
      unitPrice = p.unitPrice;
      category = p.category;
      description = p.description;
      reorderLevel = p.reorderLevel;
      createdAt = p.createdAt;
    };
  };

  public func addProduct(
    products : List.List<InventoryTypes.Product>,
    nextId : Nat,
    input : InventoryTypes.ProductInput,
  ) : (InventoryTypes.Product, Nat) {
    let product : InventoryTypes.Product = {
      id = nextId;
      var name = input.name;
      var sku = input.sku;
      var quantity = input.quantity;
      var unitPrice = input.unitPrice;
      var category = input.category;
      var description = input.description;
      var reorderLevel = input.reorderLevel;
      createdAt = Time.now();
    };
    products.add(product);
    (product, nextId + 1);
  };

  public func getProducts(products : List.List<InventoryTypes.Product>) : [InventoryTypes.ProductView] {
    products.map<InventoryTypes.Product, InventoryTypes.ProductView>(toView).toArray();
  };

  public func getProduct(
    products : List.List<InventoryTypes.Product>,
    id : Common.ProductId,
  ) : ?InventoryTypes.ProductView {
    switch (products.find(func(p : InventoryTypes.Product) : Bool { p.id == id })) {
      case (?p) ?toView(p);
      case null null;
    };
  };

  public func updateProduct(
    products : List.List<InventoryTypes.Product>,
    id : Common.ProductId,
    input : InventoryTypes.ProductInput,
  ) : Bool {
    switch (products.find(func(p : InventoryTypes.Product) : Bool { p.id == id })) {
      case (?p) {
        p.name := input.name;
        p.sku := input.sku;
        p.quantity := input.quantity;
        p.unitPrice := input.unitPrice;
        p.category := input.category;
        p.description := input.description;
        p.reorderLevel := input.reorderLevel;
        true;
      };
      case null false;
    };
  };

  public func deleteProduct(
    products : List.List<InventoryTypes.Product>,
    id : Common.ProductId,
  ) : Bool {
    let sizeBefore = products.size();
    let filtered = products.filter(func(p : InventoryTypes.Product) : Bool { p.id != id });
    products.clear();
    products.append(filtered);
    products.size() < sizeBefore;
  };

  public func getLowStockProducts(products : List.List<InventoryTypes.Product>) : [InventoryTypes.ProductView] {
    products
      .filter(func(p : InventoryTypes.Product) : Bool { p.quantity <= p.reorderLevel })
      .map<InventoryTypes.Product, InventoryTypes.ProductView>(toView)
      .toArray();
  };

  public func adjustQuantity(
    products : List.List<InventoryTypes.Product>,
    id : Common.ProductId,
    delta : Int,
  ) {
    switch (products.find(func(p : InventoryTypes.Product) : Bool { p.id == id })) {
      case (?p) {
        let newQty : Int = p.quantity.toInt() + delta;
        p.quantity := if (newQty > 0) newQty.toNat() else 0;
      };
      case null {};
    };
  };
};
