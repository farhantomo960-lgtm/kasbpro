import List "mo:core/List";
import Common "../types/common";
import CustomerTypes "../types/customers";
import CustomerLib "../lib/customers";

mixin (
  customers : List.List<CustomerTypes.Customer>,
  nextCustomerId : { var val : Nat },
) {
  public func addCustomer(input : CustomerTypes.CustomerInput) : async CustomerTypes.CustomerView {
    let (customer, newId) = CustomerLib.addCustomer(customers, nextCustomerId.val, input);
    nextCustomerId.val := newId;
    CustomerLib.toView(customer);
  };

  public query func getCustomers() : async [CustomerTypes.CustomerView] {
    CustomerLib.getCustomers(customers);
  };

  public query func getCustomer(id : Common.CustomerId) : async ?CustomerTypes.CustomerView {
    CustomerLib.getCustomer(customers, id);
  };

  public func updateCustomer(id : Common.CustomerId, input : CustomerTypes.CustomerInput) : async Bool {
    CustomerLib.updateCustomer(customers, id, input);
  };

  public func deleteCustomer(id : Common.CustomerId) : async Bool {
    CustomerLib.deleteCustomer(customers, id);
  };
};
