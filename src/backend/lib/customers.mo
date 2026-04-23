import List "mo:core/List";
import Time "mo:core/Time";
import Common "../types/common";
import CustomerTypes "../types/customers";

module {
  public func toView(c : CustomerTypes.Customer) : CustomerTypes.CustomerView {
    {
      id = c.id;
      name = c.name;
      email = c.email;
      phone = c.phone;
      address = c.address;
      createdAt = c.createdAt;
      totalPurchases = c.totalPurchases;
      lastVisit = c.lastVisit;
    };
  };

  public func addCustomer(
    customers : List.List<CustomerTypes.Customer>,
    nextId : Nat,
    input : CustomerTypes.CustomerInput,
  ) : (CustomerTypes.Customer, Nat) {
    let now = Time.now();
    let customer : CustomerTypes.Customer = {
      id = nextId;
      var name = input.name;
      var email = input.email;
      var phone = input.phone;
      var address = input.address;
      createdAt = now;
      var totalPurchases = 0;
      var lastVisit = now;
    };
    customers.add(customer);
    (customer, nextId + 1);
  };

  public func getCustomers(customers : List.List<CustomerTypes.Customer>) : [CustomerTypes.CustomerView] {
    customers.map<CustomerTypes.Customer, CustomerTypes.CustomerView>(toView).toArray();
  };

  public func getCustomer(
    customers : List.List<CustomerTypes.Customer>,
    id : Common.CustomerId,
  ) : ?CustomerTypes.CustomerView {
    switch (customers.find(func(c : CustomerTypes.Customer) : Bool { c.id == id })) {
      case (?c) ?toView(c);
      case null null;
    };
  };

  public func updateCustomer(
    customers : List.List<CustomerTypes.Customer>,
    id : Common.CustomerId,
    input : CustomerTypes.CustomerInput,
  ) : Bool {
    switch (customers.find(func(c : CustomerTypes.Customer) : Bool { c.id == id })) {
      case (?c) {
        c.name := input.name;
        c.email := input.email;
        c.phone := input.phone;
        c.address := input.address;
        true;
      };
      case null false;
    };
  };

  public func deleteCustomer(
    customers : List.List<CustomerTypes.Customer>,
    id : Common.CustomerId,
  ) : Bool {
    let sizeBefore = customers.size();
    let filtered = customers.filter(func(c : CustomerTypes.Customer) : Bool { c.id != id });
    customers.clear();
    customers.append(filtered);
    customers.size() < sizeBefore;
  };

  public func incrementPurchases(
    customers : List.List<CustomerTypes.Customer>,
    id : Common.CustomerId,
    amount : Nat,
  ) {
    switch (customers.find(func(c : CustomerTypes.Customer) : Bool { c.id == id })) {
      case (?c) {
        c.totalPurchases := c.totalPurchases + amount;
        c.lastVisit := Time.now();
      };
      case null {};
    };
  };
};
