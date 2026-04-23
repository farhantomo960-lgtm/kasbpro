import List "mo:core/List";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Int "mo:core/Int";
import ChatTypes "../types/chat";
import CustomerTypes "../types/customers";
import InventoryTypes "../types/inventory";
import BillingTypes "../types/billing";

module {
  let maxHistory = 100;

  let nsPerDay : Int = 86_400_000_000_000;

  // Format a Float as a simple string with 2 decimal places
  func fmtFloat(f : Float) : Text {
    let whole = Int.abs(f.toInt());
    let frac = Int.abs(((f - f.toInt().toFloat()) * 100.0).toInt());
    let fracStr = if (frac < 10) "0" # frac.toText() else frac.toText();
    (if (f < 0.0) "-" else "") # whole.toText() # "." # fracStr;
  };

  public func generateAiResponse(
    message : Text,
    customers : List.List<CustomerTypes.Customer>,
    products : List.List<InventoryTypes.Product>,
    invoices : List.List<BillingTypes.Invoice>,
  ) : Text {
    let lower = message.toLower();

    if (lower.contains(#text "sales") or lower.contains(#text "revenue")) {
      let start = Time.now() - nsPerDay;
      let todaySales = invoices.foldLeft(
        0.0,
        func(acc : Float, inv : BillingTypes.Invoice) : Float {
          if (inv.createdAt >= start) acc + inv.total else acc;
        },
      );
      let totalSales = invoices.foldLeft(
        0.0,
        func(acc : Float, inv : BillingTypes.Invoice) : Float { acc + inv.total },
      );
      let invoiceCount = invoices.size();
      "📊 Sales Report:\n• Today's Sales: $" # fmtFloat(todaySales) #
        "\n• Total All-Time Sales: $" # fmtFloat(totalSales) #
        "\n• Total Invoices: " # invoiceCount.toText() #
        "\n• Estimated Profit (30%): $" # fmtFloat(totalSales * 0.3);

    } else if (lower.contains(#text "stock") or lower.contains(#text "inventory") or lower.contains(#text "product")) {
      let lowStock = products.filter(func(p : InventoryTypes.Product) : Bool {
        p.quantity <= p.reorderLevel
      });
      let totalProducts = products.size();
      let lowCount = lowStock.size();
      var details = "📦 Inventory Summary:\n• Total Products: " # totalProducts.toText() #
        "\n• Low Stock Alerts: " # lowCount.toText();
      lowStock.forEach(func(p : InventoryTypes.Product) {
        details := details # "\n  ⚠️ " # p.name # " (" # p.quantity.toText() # " left, reorder at " # p.reorderLevel.toText() # ")";
      });
      details;

    } else if (lower.contains(#text "customer")) {
      let totalCustomers = customers.size();
      let arr = customers.toArray();
      let sorted = arr.sort(func(a : CustomerTypes.Customer, b : CustomerTypes.Customer) : Order.Order {
        if (a.totalPurchases > b.totalPurchases) #less
        else if (a.totalPurchases < b.totalPurchases) #greater
        else #equal
      });
      var details = "👥 Customer Summary:\n• Total Customers: " # totalCustomers.toText() # "\n• Top Customers:";
      var i = 0;
      for (c in sorted.values()) {
        if (i < 3) {
          details := details # "\n  " # (i + 1).toText() # ". " # c.name # " — " # c.totalPurchases.toText() # " purchases";
          i := i + 1;
        };
      };
      details;

    } else if (lower.contains(#text "invoice")) {
      let total = invoices.size();
      let startIdx : Int = if (total > 5) (total - 5) else 0;
      let recent = invoices.range(startIdx, total).toArray();
      var details = "🧾 Recent Invoices (last " # recent.size().toText() # "):";
      for (inv in recent.values()) {
        let statusText = switch (inv.status) { case (#paid) "✅ Paid"; case (#unpaid) "⏳ Unpaid" };
        details := details # "\n  Invoice #" # inv.id.toText() # " — $" # fmtFloat(inv.total) # " [" # statusText # "] — " # inv.customerName;
      };
      details;

    } else if (lower.contains(#text "best") or lower.contains(#text "top")) {
      let salesMap = List.empty<(Nat, Text, Nat)>();
      invoices.forEach(func(inv : BillingTypes.Invoice) {
        for (item in inv.items.values()) {
          switch (salesMap.find(func(e : (Nat, Text, Nat)) : Bool { e.0 == item.productId })) {
            case (?_) {
              salesMap.mapInPlace(func(e) {
                if (e.0 == item.productId) (e.0, e.1, e.2 + item.quantity) else e
              });
            };
            case null {
              salesMap.add((item.productId, item.productName, item.quantity));
            };
          };
        };
      });
      let sorted = salesMap.toArray().sort(func(a : (Nat, Text, Nat), b : (Nat, Text, Nat)) : Order.Order {
        if (a.2 > b.2) #less else if (a.2 < b.2) #greater else #equal
      });
      var details = "🏆 Best-Selling Products:";
      var i = 0;
      for (entry in sorted.values()) {
        if (i < 5) {
          details := details # "\n  " # (i + 1).toText() # ". " # entry.1 # " — " # entry.2.toText() # " units sold";
          i := i + 1;
        };
      };
      if (sorted.size() == 0) details := details # "\n  No sales data yet.";
      details;

    } else {
      let totalCustomers = customers.size();
      let totalProducts = products.size();
      let totalInvoices = invoices.size();
      let totalRevenue = invoices.foldLeft(
        0.0,
        func(acc : Float, inv : BillingTypes.Invoice) : Float { acc + inv.total },
      );
      let lowStockCount = products.filter(func(p : InventoryTypes.Product) : Bool {
        p.quantity <= p.reorderLevel
      }).size();
      "🏪 KasbPro Business Summary:\n• Customers: " # totalCustomers.toText() #
        "\n• Products: " # totalProducts.toText() #
        "\n• Total Invoices: " # totalInvoices.toText() #
        "\n• Total Revenue: $" # fmtFloat(totalRevenue) #
        "\n• Estimated Profit (30%): $" # fmtFloat(totalRevenue * 0.3) #
        "\n• Low Stock Items: " # lowStockCount.toText() #
        "\n\nAsk me about sales, inventory, customers, invoices, or best-selling products!";
    };
  };

  public func addMessage(
    history : List.List<ChatTypes.ChatMessage>,
    role : ChatTypes.ChatRole,
    content : Text,
  ) {
    if (history.size() >= maxHistory) {
      let trimmed = history.range(1, history.size()).toArray();
      history.clear();
      history.addAll(trimmed.values());
    };
    history.add({
      role;
      content;
      timestamp = Time.now();
    });
  };

  public func getChatHistory(history : List.List<ChatTypes.ChatMessage>, limit : Nat) : [ChatTypes.ChatMessage] {
    let total = history.size();
    let startIdx : Int = if (total > limit) (total - limit) else 0;
    history.range(startIdx, total).toArray();
  };

  public func clearHistory(history : List.List<ChatTypes.ChatMessage>) {
    history.clear();
  };
};
