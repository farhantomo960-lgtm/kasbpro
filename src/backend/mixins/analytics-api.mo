import List "mo:core/List";
import AnalyticsTypes "../types/analytics";
import BillingTypes "../types/billing";
import CustomerTypes "../types/customers";
import InventoryTypes "../types/inventory";
import BillingLib "../lib/billing";

mixin (
  customers : List.List<CustomerTypes.Customer>,
  products : List.List<InventoryTypes.Product>,
  invoices : List.List<BillingTypes.Invoice>,
) {
  public query func getDashboardStats() : async AnalyticsTypes.DashboardStats {
    let todaySales = BillingLib.getTodaySales(invoices);
    let profit = todaySales * 0.3;
    let totalCustomers = customers.size();
    let totalProducts = products.size();
    let recentInvoices = BillingLib.getRecentInvoices(invoices, 5);
    {
      todaySales;
      profit;
      totalCustomers;
      totalProducts;
      recentInvoices;
    };
  };

  public query func getSalesData() : async [AnalyticsTypes.SalesDataPoint] {
    BillingLib.getSalesLast7Days(invoices);
  };
};
