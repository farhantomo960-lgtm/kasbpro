import Common "common";

module {
  public type ChatRole = { #user; #assistant };

  public type ChatMessage = {
    role : ChatRole;
    content : Text;
    timestamp : Common.Timestamp;
  };
};
