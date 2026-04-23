import List "mo:core/List";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Common "../types/common";
import BillingTypes "../types/billing";

module {
  let nsPerDay : Int = 86_400_000_000_000;

  public func toView(inv : BillingTypes.Invoice) : BillingTypes.InvoiceView {
    {
      id = inv.id;
      customerId = inv.customerId;
      customerName = inv.customerName;
      items = inv.items;
      subtotal = inv.subtotal;
      tax = inv.tax;
      discount = inv.discount;
      total = inv.total;
      status = inv.status;
      createdAt = inv.createdAt;
    };
  };

  public func createInvoice(
    invoices : List.List<BillingTypes.Invoice>,
    nextId : Nat,
    input : BillingTypes.InvoiceInput,
  ) : (BillingTypes.Invoice, Nat) {
    let invoice : BillingTypes.Invoice = {
      id = nextId;
      customerId = input.customerId;
      customerName = input.customerName;
      items = input.items;
      subtotal = input.subtotal;
      tax = input.tax;
      discount = input.discount;
      total = input.total;
      var status = #unpaid;
      createdAt = Time.now();
    };
    invoices.add(invoice);
    (invoice, nextId + 1);
  };

  public func getInvoices(invoices : List.List<BillingTypes.Invoice>) : [BillingTypes.InvoiceView] {
    invoices.map<BillingTypes.Invoice, BillingTypes.InvoiceView>(toView).toArray();
  };

  public func getInvoice(
    invoices : List.List<BillingTypes.Invoice>,
    id : Common.InvoiceId,
  ) : ?BillingTypes.InvoiceView {
    switch (invoices.find(func(inv : BillingTypes.Invoice) : Bool { inv.id == id })) {
      case (?inv) ?toView(inv);
      case null null;
    };
  };

  public func markInvoicePaid(
    invoices : List.List<BillingTypes.Invoice>,
    id : Common.InvoiceId,
  ) : Bool {
    switch (invoices.find(func(inv : BillingTypes.Invoice) : Bool { inv.id == id })) {
      case (?inv) {
        inv.status := #paid;
        true;
      };
      case null false;
    };
  };

  public func deleteInvoice(
    invoices : List.List<BillingTypes.Invoice>,
    id : Common.InvoiceId,
  ) : Bool {
    let sizeBefore = invoices.size();
    let filtered = invoices.filter(func(inv : BillingTypes.Invoice) : Bool { inv.id != id });
    invoices.clear();
    invoices.append(filtered);
    invoices.size() < sizeBefore;
  };

  func todayStart() : Int {
    let now = Time.now();
    now - Int.rem(now, nsPerDay);
  };

  // Converts nanosecond timestamp to YYYY-MM-DD using Gregorian calendar (Int arithmetic)
  func timestampToDate(ts : Int) : Text {
    let totalDays : Int = ts / nsPerDay;
    let z : Int = totalDays + 719468;
    let era : Int = (if (z >= 0) z else z - 146096) / 146097;
    let doe : Int = z - era * 146097;
    let yoe : Int = (doe - doe / 1460 + doe / 36524 - doe / 146096) / 365;
    let y : Int = yoe + era * 400;
    let doy : Int = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp : Int = (5 * doy + 2) / 153;
    let d : Int = doy - (153 * mp + 2) / 5 + 1;
    let m : Int = if (mp < 10) mp + 3 else mp - 9;
    let yr : Int = if (m <= 2) y + 1 else y;

    let pad2 = func(n : Int) : Text {
      let abs = Int.abs(n);
      if (abs < 10) "0" # abs.toText() else abs.toText()
    };
    yr.toText() # "-" # pad2(m) # "-" # pad2(d);
  };

  public func getTodaySales(invoices : List.List<BillingTypes.Invoice>) : Float {
    let start = todayStart();
    invoices.foldLeft<Float, BillingTypes.Invoice>(
      0.0,
      func(acc : Float, inv : BillingTypes.Invoice) : Float {
        if (inv.createdAt >= start) acc + inv.total else acc;
      },
    );
  };

  public func getRecentInvoices(invoices : List.List<BillingTypes.Invoice>, count : Nat) : [BillingTypes.InvoiceView] {
    let total = invoices.size();
    let startIdx : Int = if (total > count) (total - count) else 0;
    invoices
      .range(startIdx, total)
      .map<BillingTypes.Invoice, BillingTypes.InvoiceView>(toView)
      .toArray()
      .reverse();
  };

  public func getSalesLast7Days(invoices : List.List<BillingTypes.Invoice>) : [{ date : Text; sales : Float }] {
    let now = Time.now();
    var result : [{ date : Text; sales : Float }] = [];
    var day : Int = 0;
    while (day < 7) {
      let dayStart : Int = now - nsPerDay * (day + 1);
      let dayEnd : Int = now - nsPerDay * day;
      let dateStr = timestampToDate(dayStart);
      let sales = invoices.foldLeft(
        0.0,
        func(acc : Float, inv : BillingTypes.Invoice) : Float {
          if (inv.createdAt >= dayStart and inv.createdAt < dayEnd) acc + inv.total else acc;
        },
      );
      result := result.concat([{ date = dateStr; sales }]);
      day := day + 1;
    };
    result.reverse();
  };
};
