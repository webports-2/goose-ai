"use client";

import { useRef, useEffect, useState } from "react";
import MessageBubble from "./MessageBubble";
import EmptyState from "./EmptyState";

export default function ChatMessages({ messages, isStreaming, onPick }) {
  const containerRef = useRef(null);
  const bottomRef = useRef(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const userScrolledUp = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    function onScroll() {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      userScrolledUp.current = !isNearBottom;
      setShowScrollBtn(!isNearBottom);
    }
    container.addEventListener("scroll", onScroll);
    return () => container.removeEventListener("scroll", onScroll);
  }, [messages.length === 0]);

  useEffect(() => {
    if (!userScrolledUp.current) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isStreaming]);

  const scrollToBottom = () => {
    userScrolledUp.current = false;
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    setShowScrollBtn(false);
  };

  if (messages.length === 0) {
    return <EmptyState onPick={onPick} />;
  }

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto relative">
      <div className="max-w-[768px] mx-auto px-16 max-md:px-3 py-6 space-y-5">
        {messages.map((msg, i) => (
          <div key={msg.id}>
            <MessageBubble
              message={msg}
              isStreaming={isStreaming && i === messages.length - 1 && msg.role === "assistant"}
            />
            {msg.role === "assistant" && msg.content && (
              <button
                onClick={() => navigator.clipboard.writeText(msg.content)}
                className="text-xs text-text-tertiary hover:text-text-primary px-1"
              >
                Copy
              </button>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {showScrollBtn && (
        <button
          onClick={scrollToBottom}
          className="absolute bottom-4 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-action-bg hover:bg-action-bg-hover border border-border flex items-center justify-center transition-all shadow-sm"
          aria-label="Scroll to bottom"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M7 3L7 11M7 11L3 7M7 11L11 7"
              stroke="var(--text-secondary)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
