import BillingTypes "billing";

module {
  public type DashboardStats = {
    todaySales : Float;
    profit : Float;
    totalCustomers : Nat;
    totalProducts : Nat;
    recentInvoices : [BillingTypes.InvoiceView];
  };

  public type SalesDataPoint = {
    date : Text;
    sales : Float;
  };
};
