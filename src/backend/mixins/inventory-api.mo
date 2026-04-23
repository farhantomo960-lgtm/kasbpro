import List "mo:core/List";
import Common "../types/common";
import InventoryTypes "../types/inventory";
import InventoryLib "../lib/inventory";

mixin (
  products : List.List<InventoryTypes.Product>,
  nextProductId : { var val : Nat },
) {
  public func addProduct(input : InventoryTypes.ProductInput) : async InventoryTypes.ProductView {
    let (product, newId) = InventoryLib.addProduct(products, nextProductId.val, input);
    nextProductId.val := newId;
    InventoryLib.toView(product);
  };

  public query func getProducts() : async [InventoryTypes.ProductView] {
    InventoryLib.getProducts(products);
  };

  public query func getProduct(id : Common.ProductId) : async ?InventoryTypes.ProductView {
    InventoryLib.getProduct(products, id);
  };

  public func updateProduct(id : Common.ProductId, input : InventoryTypes.ProductInput) : async Bool {
    InventoryLib.updateProduct(products, id, input);
  };

  public func deleteProduct(id : Common.ProductId) : async Bool {
    InventoryLib.deleteProduct(products, id);
  };

  public query func getLowStockProducts() : async [InventoryTypes.ProductView] {
    InventoryLib.getLowStockProducts(products);
  };
};
