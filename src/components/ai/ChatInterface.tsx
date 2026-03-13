"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Bot, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAIChat } from "@/hooks/useAIChat";
import { cn } from "@/lib/utils";

const SUGGESTED = [
  "How many new leads do I have today?",
  "Which leads need follow-up?",
  "What's my lead conversion rate?",
];

interface ChatInterfaceProps {
  compact?: boolean;
}

export function ChatInterface({ compact = false }: ChatInterfaceProps) {
  const { messages, streaming, error, sendMessage } = useAIChat();
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSend(text?: string) {
    const msg = text || input.trim();
    if (!msg || streaming) return;
    setInput("");
    await sendMessage(msg);
  }

  return (
    <div className={cn("flex flex-col", compact ? "h-64" : "h-[500px]")}>
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.length === 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-xs text-slate-400 text-center">Ask your AI business assistant anything</p>
            {SUGGESTED.map((s) => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                className="w-full text-left text-xs text-slate-600 bg-slate-50 hover:bg-orange-50 hover:text-orange-600 border border-slate-200 rounded-lg px-3 py-2 transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={cn("flex gap-2", msg.role === "user" ? "justify-end" : "justify-start")}>
            {msg.role === "assistant" && (
              <div className="w-6 h-6 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-orange-600" />
              </div>
            )}
            <div
              className={cn(
                "max-w-[85%] rounded-lg px-3 py-2 text-sm",
                msg.role === "user"
                  ? "bg-orange-500 text-white"
                  : "bg-slate-100 text-slate-800"
              )}
            >
              {msg.content || (streaming && i === messages.length - 1 ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : null)}
            </div>
            {msg.role === "user" && (
              <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-slate-600" />
              </div>
            )}
          </div>
        ))}

        {error && <p className="text-xs text-red-500 text-center">{error}</p>}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex gap-2 mt-3 pt-3 border-t border-slate-100">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask anything about your business..."
          className="text-sm"
          disabled={streaming}
        />
        <Button size="icon" onClick={() => handleSend()} disabled={!input.trim() || streaming}>
          {streaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </div>
    </div>
  );
}
