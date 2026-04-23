import Common "common";

module {
  public type Customer = {
    id : Common.CustomerId;
    var name : Text;
    var email : Text;
    var phone : Text;
    var address : Text;
    createdAt : Common.Timestamp;
    var totalPurchases : Nat;
    var lastVisit : Int;
  };

  // Shared (immutable) type for API boundary
  public type CustomerView = {
    id : Common.CustomerId;
    name : Text;
    email : Text;
    phone : Text;
    address : Text;
    createdAt : Common.Timestamp;
    totalPurchases : Nat;
    lastVisit : Int;
  };

  public type CustomerInput = {
    name : Text;
    email : Text;
    phone : Text;
    address : Text;
  };
};
