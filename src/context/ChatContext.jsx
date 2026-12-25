"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { DEFAULT_MODEL } from "@/lib/types";
import { streamChat } from "@/lib/stream";
import { saveFile, loadFile, deleteFiles } from "@/lib/fileStore";

const ChatContext = createContext(null);

function generateId() {
  return crypto.randomUUID();
}

function loadConversations() {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem("gooseai-conversations");
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveConversations(convos) {
  try {
    localStorage.setItem("gooseai-conversations", JSON.stringify(convos));
  } catch (err) {
    console.warn("Could not save chats, browser storage is full", err);
  }
}

export function ChatProvider({ children }) {
  const [conversations, setConversations] = useState(() => loadConversations());
  const [activeId, setActiveId] = useState(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [model, setModel] = useState(DEFAULT_MODEL);
  const abortRef = useRef(null);

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  const activeConversation =
    conversations.find((c) => c.id === activeId) || null;

  const newConversation = useCallback(() => {
    setActiveId(null);
  }, []);

  const setActiveConversation = useCallback((id) => {
    setActiveId(id);
  }, []);

  const deleteConversation = useCallback(
    (id) => {
      const gone = conversations.find((c) => c.id === id);
      deleteFiles(gone?.messages.flatMap((m) => m.attachments?.map((a) => a.id) ?? []) ?? []);
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) setActiveId(null);
    },
    [activeId, conversations],
  );

  const stopStreaming = useCallback(() => {
    abortRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const sendMessage = useCallback(
    async (content, files = []) => {
      // Chat history keeps only names and previews; the contents go to IndexedDB.
      await Promise.all(files.map((f) => saveFile(f.id, { text: f.text, dataUrl: f.dataUrl })));
      const attachments = files.map(({ id, name, kind, thumb, note }) => ({ id, name, kind, thumb, note }));
      const label = content || files.map((f) => f.name).join(", ");

      const userMsg = {
        id: generateId(),
        role: "user",
        content,
        ...(attachments.length && { attachments }),
        createdAt: Date.now(),
      };

      let convoId = activeId;
      let updatedConvos;

      if (!convoId) {
        const newConvo = {
          id: generateId(),
          title: label.slice(0, 50) + (label.length > 50 ? "..." : ""),
          messages: [userMsg],
          model,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        convoId = newConvo.id;
        updatedConvos = [newConvo, ...conversations];
        setActiveId(convoId);
      } else {
        updatedConvos = conversations.map((c) =>
          c.id === convoId
            ? {
                ...c,
                messages: [...c.messages, userMsg],
                updatedAt: Date.now(),
              }
            : c,
        );
      }
      setConversations(updatedConvos);

      const assistantMsg = {
        id: generateId(),
        role: "assistant",
        content: "",
        createdAt: Date.now(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === convoId
            ? {
                ...c,
                messages: [
                  ...c.messages.filter((m) => m.id !== assistantMsg.id),
                  assistantMsg,
                ],
              }
            : c,
        ),
      );

      setIsStreaming(true);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const targetConvo = updatedConvos.find((c) => c.id === convoId);
        // Only the last 10 messages are used by the server, so only load files for those.
        const apiMessages = await Promise.all(
          targetConvo.messages.slice(-10).map(async (m) => ({
            role: m.role,
            content: m.content,
            attachments: m.attachments && await Promise.all(
              m.attachments.map(async (a) => ({ name: a.name, kind: a.kind, ...(await loadFile(a.id)) })),
            ),
          })),
        );

        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: apiMessages,
            model
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`API error: ${res.status}`);
        }

        const reader = res.body.getReader();
        let accumulated = "";

        for await (const event of streamChat(reader)) {
          if (event.done) break;
          if (event.error) {
          accumulated += `\n\n*Error: ${event.error}*`;
          setConversations((prev) => prev.map((c) => c.id === convoId ? { ...c, messages: c.messages.map((m) => m.id === assistantMsg.id ? { ...m, content: accumulated } : m) } : c));
          break;
        }
          if (event.message) {
            accumulated += event.message;
            setConversations((prev) =>
              prev.map((c) =>
                c.id === convoId
                  ? {
                      ...c,
                      messages: c.messages.map((m) =>
                        m.id === assistantMsg.id
                          ? { ...m, content: accumulated }
                          : m,
                      ),
                    }
                  : c,
              ),
            );
          }
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        setConversations((prev) =>
          prev.map((c) =>
            c.id === convoId
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMsg.id
                      ? {
                          ...m,
                          content:
                            m.content ||
                            "*Failed to get a response. Please try again.*",
                        }
                      : m,
                  ),
                }
              : c,
          ),
        );
      } finally {
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [activeId, conversations, model],
  );

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        isStreaming,
        model,
        setModel,
        sendMessage,
        stopStreaming,
        newConversation,
        setActiveConversation,
        deleteConversation,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error("useChat must be used within ChatProvider");
  return ctx;
}
