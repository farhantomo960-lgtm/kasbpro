import List "mo:core/List";
import CustomerTypes "types/customers";
import InventoryTypes "types/inventory";
import BillingTypes "types/billing";
import ChatTypes "types/chat";
import CustomerLib "lib/customers";
import InventoryLib "lib/inventory";
import BillingLib "lib/billing";
import CustomersApi "mixins/customers-api";
import InventoryApi "mixins/inventory-api";
import BillingApi "mixins/billing-api";
import AnalyticsApi "mixins/analytics-api";
import ChatApi "mixins/chat-api";

actor {
  // --- Shared state ---
  let customers = List.empty<CustomerTypes.Customer>();
  let products = List.empty<InventoryTypes.Product>();
  let invoices = List.empty<BillingTypes.Invoice>();
  let chatHistory = List.empty<ChatTypes.ChatMessage>();

  // Mutable ID counters (start at 1, persist via EOP)
  let customerIdRef = { var val : Nat = 1 };
  let productIdRef  = { var val : Nat = 1 };
  let invoiceIdRef  = { var val : Nat = 1 };

  // --- Sample data initialization (runs once on first deploy) ---
  func initSampleData() {
    // 3 sample customers
    let (_, cId2) = CustomerLib.addCustomer(customers, 1, {
      name = "Ahmed Al-Rashidi";
      email = "ahmed@example.com";
      phone = "+966-50-1234567";
      address = "123 King Fahd Rd, Riyadh";
    });
    let (_, cId3) = CustomerLib.addCustomer(customers, cId2, {
      name = "Fatima Zahra";
      email = "fatima@example.com";
      phone = "+966-55-7654321";
      address = "45 Olaya St, Riyadh";
    });
    let (_, cId4) = CustomerLib.addCustomer(customers, cId3, {
      name = "Mohammed Saleh";
      email = "mohammed@example.com";
      phone = "+966-54-9876543";
      address = "78 Tahlia St, Jeddah";
    });
    customerIdRef.val := cId4;

    // 5 sample products
    let (_, pId2) = InventoryLib.addProduct(products, 1, {
      name = "Samsung Galaxy A54";
      sku = "ELEC-001";
      quantity = 15;
      unitPrice = 399.99;
      category = "Electronics";
      description = "6.4-inch AMOLED display, 128GB storage";
      reorderLevel = 5;
    });
    let (_, pId3) = InventoryLib.addProduct(products, pId2, {
      name = "Men's Formal Shirt";
      sku = "CLO-001";
      quantity = 3;
      unitPrice = 45.00;
      category = "Clothing";
      description = "100% cotton, available in white/blue";
      reorderLevel = 5;
    });
    let (_, pId4) = InventoryLib.addProduct(products, pId3, {
      name = "Basmati Rice 5kg";
      sku = "FOOD-001";
      quantity = 50;
      unitPrice = 12.50;
      category = "Food";
      description = "Premium long-grain basmati rice";
      reorderLevel = 10;
    });
    let (_, pId5) = InventoryLib.addProduct(products, pId4, {
      name = "Wireless Earbuds";
      sku = "ELEC-002";
      quantity = 2;
      unitPrice = 79.99;
      category = "Electronics";
      description = "True wireless, noise cancellation";
      reorderLevel = 5;
    });
    let (_, pId6) = InventoryLib.addProduct(products, pId5, {
      name = "Coffee Beans 1kg";
      sku = "FOOD-002";
      quantity = 30;
      unitPrice = 18.00;
      category = "Food";
      description = "Premium arabica coffee beans";
      reorderLevel = 8;
    });
    productIdRef.val := pId6;

    // 3 sample invoices
    let items1 : [BillingTypes.InvoiceItem] = [{
      productId = 1;
      productName = "Samsung Galaxy A54";
      quantity = 1;
      unitPrice = 399.99;
      lineTotal = 399.99;
    }];
    let (inv1, iId2) = BillingLib.createInvoice(invoices, 1, {
      customerId = 1;
      customerName = "Ahmed Al-Rashidi";
      items = items1;
      subtotal = 399.99;
      tax = 60.00;
      discount = 0.0;
      total = 459.99;
    });
    ignore BillingLib.markInvoicePaid(invoices, inv1.id);

    let items2 : [BillingTypes.InvoiceItem] = [
      { productId = 3; productName = "Basmati Rice 5kg"; quantity = 2; unitPrice = 12.50; lineTotal = 25.00 },
      { productId = 5; productName = "Coffee Beans 1kg"; quantity = 1; unitPrice = 18.00; lineTotal = 18.00 },
    ];
    let (_, iId3) = BillingLib.createInvoice(invoices, iId2, {
      customerId = 2;
      customerName = "Fatima Zahra";
      items = items2;
      subtotal = 43.00;
      tax = 6.45;
      discount = 0.0;
      total = 49.45;
    });

    let items3 : [BillingTypes.InvoiceItem] = [{
      productId = 4;
      productName = "Wireless Earbuds";
      quantity = 1;
      unitPrice = 79.99;
      lineTotal = 79.99;
    }];
    let (inv3, iId4) = BillingLib.createInvoice(invoices, iId3, {
      customerId = 3;
      customerName = "Mohammed Saleh";
      items = items3;
      subtotal = 79.99;
      tax = 12.00;
      discount = 5.0;
      total = 86.99;
    });
    ignore BillingLib.markInvoicePaid(invoices, inv3.id);
    invoiceIdRef.val := iId4;

    // Update customer purchase counts
    CustomerLib.incrementPurchases(customers, 1, 1);
    CustomerLib.incrementPurchases(customers, 2, 1);
    CustomerLib.incrementPurchases(customers, 3, 1);
  };

  // Initialize sample data on first deploy (only if no customers exist)
  if (customers.size() == 0) {
    initSampleData();
  };

  // --- Mixin composition ---
  include CustomersApi(customers, customerIdRef);
  include InventoryApi(products, productIdRef);
  include BillingApi(invoices, invoiceIdRef, customers, products);
  include AnalyticsApi(customers, products, invoices);
  include ChatApi(chatHistory, customers, products, invoices);
};
