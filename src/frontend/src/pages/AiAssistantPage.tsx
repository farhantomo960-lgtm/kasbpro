import { ChatRole } from "@/backend";
import type { ChatMessage } from "@/backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useChatHistory,
  useClearChatHistory,
  useSendMessage,
} from "@/lib/backend";
import { cn } from "@/lib/utils";
import { Bot, Send, Sparkles, Trash2, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";

// ── Typewriter component ─────────────────────────────────────────────────────

function TypewriterText({
  text,
  onDone,
}: { text: string; onDone?: () => void }) {
  const [displayed, setDisplayed] = useState("");
  const stateRef = useRef({
    wordIdx: 0,
    done: false,
    words: text.split(" "),
    onDone,
  });
  stateRef.current.onDone = onDone;

  useEffect(() => {
    const words = text.split(" ");
    stateRef.current = {
      wordIdx: 0,
      done: false,
      words,
      onDone: stateRef.current.onDone,
    };
    setDisplayed("");
    const interval = setInterval(() => {
      const s = stateRef.current;
      if (s.wordIdx >= s.words.length) {
        clearInterval(interval);
        if (!s.done) {
          s.done = true;
          s.onDone?.();
        }
        return;
      }
      const word = s.words[s.wordIdx];
      setDisplayed((prev) => (prev ? `${prev} ${word}` : word));
      s.wordIdx += 1;
    }, 50);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return <span>{displayed}</span>;
}

// ── Message bubble ───────────────────────────────────────────────────────────

function MessageBubble({
  msg,
  isLatestAssistant,
}: {
  msg: ChatMessage;
  isLatestAssistant: boolean;
}) {
  const isUser = msg.role === ChatRole.user;

  return (
    <div
      className={cn(
        "flex items-start gap-3",
        isUser ? "flex-row-reverse" : "flex-row",
      )}
    >
      <div
        className={cn(
          "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5",
          isUser ? "bg-primary text-primary-foreground" : "bg-muted",
        )}
      >
        {isUser ? (
          <User className="w-4 h-4" />
        ) : (
          <Bot className="w-4 h-4 text-primary" />
        )}
      </div>
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-none"
            : "bg-card border border-border text-foreground rounded-tl-none shadow-subtle",
        )}
      >
        {isLatestAssistant ? (
          <TypewriterText text={msg.content} />
        ) : (
          <span>{msg.content}</span>
        )}
      </div>
    </div>
  );
}

// ── Suggested prompts ────────────────────────────────────────────────────────

const SUGGESTIONS = [
  "What are my sales this month?",
  "Which products are low in stock?",
  "Who are my top customers?",
  "Show pending invoices",
];

// ── Main page ────────────────────────────────────────────────────────────────

export default function AiAssistantPage() {
  const { data: history, isLoading } = useChatHistory();
  const sendMessage = useSendMessage();
  const clearHistory = useClearChatHistory();

  const [input, setInput] = useState("");
  const [optimisticMessages, setOptimisticMessages] = useState<ChatMessage[]>(
    [],
  );
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const allMessages = [...(history ?? []), ...optimisticMessages];
  const latestAssistantIdx =
    allMessages
      .map((m, i) => ({ m, i }))
      .filter(({ m }) => m.role === ChatRole.assistant)
      .pop()?.i ?? -1;

  const scrollEl = scrollRef.current;
  // Scroll to bottom on render via layout effect
  useEffect(() => {
    if (scrollEl) {
      scrollEl.scrollTop = scrollEl.scrollHeight;
    }
  });

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sendMessage.isPending) return;
    setInput("");

    // Optimistic user message
    const userMsg: ChatMessage = {
      content: trimmed,
      role: ChatRole.user,
      timestamp: BigInt(Date.now()),
    };
    setOptimisticMessages([userMsg]);

    try {
      const reply = await sendMessage.mutateAsync(trimmed);
      setOptimisticMessages([
        userMsg,
        {
          content: reply,
          role: ChatRole.assistant,
          timestamp: BigInt(Date.now()),
        },
      ]);
      // After query invalidation refreshes, clear optimistic
      setTimeout(() => setOptimisticMessages([]), 1500);
    } catch {
      setOptimisticMessages([]);
    }

    inputRef.current?.focus();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    send(input);
  }

  async function handleClear() {
    await clearHistory.mutateAsync();
    setOptimisticMessages([]);
  }

  const isEmpty = allMessages.length === 0 && !isLoading;

  return (
    <div className="flex flex-col h-full" data-ocid="ai_assistant.page">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg text-foreground">
              AI Assistant
            </h1>
            <p className="text-xs text-muted-foreground">
              Powered by intelligent business analysis
            </p>
          </div>
        </div>
        {allMessages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
            onClick={handleClear}
            disabled={clearHistory.isPending}
            data-ocid="ai_assistant.clear_button"
          >
            <Trash2 className="w-4 h-4" /> Clear
          </Button>
        )}
      </div>

      {/* Messages area */}
      <ScrollArea
        className="flex-1 px-6 py-4"
        ref={scrollRef as React.Ref<HTMLDivElement>}
      >
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div key={i} className="flex items-start gap-3">
                <Skeleton className="w-8 h-8 rounded-full" />
                <Skeleton className="h-16 w-64 rounded-2xl" />
              </div>
            ))}
          </div>
        ) : isEmpty ? (
          <div
            className="flex flex-col items-center justify-center py-16 text-center"
            data-ocid="ai_assistant.empty_state"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h2 className="font-display font-semibold text-lg text-foreground">
              Hello! I'm your KasbPro AI
            </h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-sm">
              Ask me anything about your sales, inventory, customers, or
              business performance.
            </p>
            <div className="grid grid-cols-2 gap-2 mt-6 w-full max-w-sm">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="text-left text-xs p-3 rounded-xl border border-border bg-card hover:bg-muted hover:border-primary/30 transition-smooth text-muted-foreground hover:text-foreground"
                  data-ocid="ai_assistant.suggestion_button"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div
            className="space-y-4 pb-2"
            data-ocid="ai_assistant.messages.list"
          >
            {allMessages.map((msg, i) => (
              <MessageBubble
                key={`${msg.role}-${i}`}
                msg={msg}
                isLatestAssistant={i === latestAssistantIdx}
              />
            ))}
            {sendMessage.isPending && (
              <div
                className="flex items-start gap-3"
                data-ocid="ai_assistant.loading_state"
              >
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-card border border-border rounded-2xl rounded-tl-none px-4 py-2.5 shadow-subtle">
                  <div className="flex gap-1 items-center h-5">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Input bar */}
      <div className="px-6 py-4 border-t border-border bg-card">
        <form onSubmit={handleSubmit} className="flex gap-3 items-center">
          <Input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about sales, inventory, customers…"
            className="flex-1"
            disabled={sendMessage.isPending}
            data-ocid="ai_assistant.message.input"
            autoComplete="off"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!input.trim() || sendMessage.isPending}
            data-ocid="ai_assistant.send_button"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
