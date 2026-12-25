"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import ModelSelector from "./ModelSelector";
import FileChip from "./FileChip";
import { readFile } from "@/lib/attachments";
import { LIMITS, VISION_MODEL } from "@/lib/types";

export default function ChatInput({
  onSend,
  model,
  onModelChange,
  isStreaming,
  onStop,
}) {
  const [text, setText] = useState("");
  const textareaRef = useRef(null);
  const fileRef = useRef(null);
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState([]);
  const [reading, setReading] = useState(0);
  const [dragging, setDragging] = useState(false);

  const addFiles = useCallback(async (list) => {
    const picked = Array.from(list);
    if (!picked.length) return;
    setErrors([]);
    setReading((n) => n + 1);
    for (const file of picked) {
      try {
        const added = await readFile(file);
        setFiles((prev) => {
          const next = [...prev, ...added];
          if (next.length > LIMITS.attachments) {
            setErrors((e) => [...new Set([...e, `Only ${LIMITS.attachments} attachments per message`])]);
          }
          return next.slice(0, LIMITS.attachments);
        });
      } catch (err) {
        setErrors((e) => [...e, err.message]);
      }
    }
    setReading((n) => n - 1);
  }, []);

  // Accept drops anywhere on the page, and stop the browser from opening the file instead.
  useEffect(() => {
    const hasFiles = (e) => e.dataTransfer?.types.includes("Files");
    const over = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragging(true);
    };
    const leave = (e) => !e.relatedTarget && setDragging(false);
    const drop = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragging(false);
      addFiles(e.dataTransfer.files);
    };
    const events = { dragenter: over, dragover: over, dragleave: leave, drop };
    Object.entries(events).forEach(([k, v]) => window.addEventListener(k, v));
    return () => Object.entries(events).forEach(([k, v]) => window.removeEventListener(k, v));
  }, [addFiles]);

  const handlePaste = useCallback(
    (e) => {
      if (!e.clipboardData.files.length) return;
      e.preventDefault();
      addFiles(e.clipboardData.files);
    },
    [addFiles],
  );

  const canSend = (text.trim() || files.length > 0) && !reading;

  const adjustHeight = useCallback(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = Math.min(ta.scrollHeight, 200) + "px";
  }, []);

  useEffect(() => adjustHeight(), [text, adjustHeight]);

  const handleSend = useCallback(() => {
    const trimmed = text.trim();
    if (!canSend || isStreaming) return;
    onSend(trimmed, files);
    setText("");
    setFiles([]);
    setErrors([]);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  }, [text, files, canSend, isStreaming, onSend]);

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  return (
    <div className="w-full px-16 max-md:px-3 box-border">
      {dragging && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 pointer-events-none">
          <p className="rounded-2xl border-2 border-dashed border-white px-8 py-6 text-white font-medium">
            Drop images, zip files or documents
          </p>
        </div>
      )}
      <div className="w-full max-w-[640px] mx-auto">
        <div className="flex flex-col gap-3 p-3 bg-input-bg border border-input-border rounded-3xl transition-colors">
          {(files.length > 0 || reading > 0) && (
            <div className="flex flex-wrap gap-2">
              {files.map((f) => (
                <FileChip key={f.id} file={f} onRemove={() => setFiles((p) => p.filter((x) => x.id !== f.id))} />
              ))}
              {reading > 0 && <span className="text-xs text-text-tertiary self-center">Reading files…</span>}
            </div>
          )}
          {errors.map((message) => (
            <p key={message} role="alert" className="text-xs text-red-500">{message}</p>
          ))}
          {files.some((f) => f.kind === "image") && model !== VISION_MODEL && (
            <p className="text-xs text-text-tertiary">Gemma 4 will answer, since it can see images.</p>
          )}
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder="Message Goose.ai..."
            rows={1}
            className="w-full bg-transparent resize-none outline-none text-text-primary placeholder:text-text-tertiary text-[15px] leading-6 min-h-[24px] max-h-[200px]"
            disabled={isStreaming}
          />
          <div className="flex items-center justify-between h-8">
            <div className="flex items-center gap-1.5">
              <input
                ref={fileRef}
                type="file"
                multiple
                hidden
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              <button
                type="button"
                onClick={() => fileRef.current.click()}
                className="flex items-center justify-center w-8 h-8 rounded-full bg-action-bg hover:bg-action-bg-hover text-text-secondary"
                aria-label="Attach files"
                title="Attach images, zip files, documents or code"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
              <ModelSelector value={model} onChange={onModelChange} />
            </div>
            {isStreaming ? (
              <button
                onClick={onStop}
                className="flex items-center justify-center w-8 h-8 rounded-full bg-accent hover:bg-accent-hover transition-colors"
                aria-label="Stop generating"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <rect x="3" y="3" width="8" height="8" rx="1" fill="white" />
                </svg>
              </button>
            ) : (
              <button
                onClick={handleSend}
                disabled={!canSend}
                className={`flex items-center justify-center w-8 h-8 rounded-full transition-colors ${
                  canSend
                    ? "bg-accent hover:bg-accent-hover"
                    : "bg-action-bg"
                }`}
                aria-label="Send message"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M8 3L8 13M8 3L4 7M8 3L12 7"
                    stroke={canSend ? "white" : "var(--text-tertiary)"}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
