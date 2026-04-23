import List "mo:core/List";
import ChatTypes "../types/chat";
import CustomerTypes "../types/customers";
import InventoryTypes "../types/inventory";
import BillingTypes "../types/billing";
import ChatLib "../lib/chat";

mixin (
  chatHistory : List.List<ChatTypes.ChatMessage>,
  customers : List.List<CustomerTypes.Customer>,
  products : List.List<InventoryTypes.Product>,
  invoices : List.List<BillingTypes.Invoice>,
) {
  public func sendChatMessage(message : Text) : async Text {
    ChatLib.addMessage(chatHistory, #user, message);
    let response = ChatLib.generateAiResponse(message, customers, products, invoices);
    ChatLib.addMessage(chatHistory, #assistant, response);
    response;
  };

  public query func getChatHistory() : async [ChatTypes.ChatMessage] {
    ChatLib.getChatHistory(chatHistory, 50);
  };

  public func clearChatHistory() : async () {
    ChatLib.clearHistory(chatHistory);
  };
};
