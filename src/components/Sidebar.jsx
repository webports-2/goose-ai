"use client";

import FruitLogo from "./FruitLogo";
import SettingsMenu from "./SettingsMenu";

export default function Sidebar({
  conversations, activeId, onSelect, onNew, onDelete,
  collapsed, onToggleCollapse, mobileOpen, onCloseMobile,
}) {
  const content = (mini) => (
    <div className="flex flex-col h-full min-h-0">
      <div className={`flex items-center h-12 px-1 gap-2 ${mini ? "justify-center" : ""}`}>
        {!mini && (
          <>
            <FruitLogo size={28} />
            <span className="font-bold text-text-primary">Fruit AI</span>
          </>
        )}
        <button
          onClick={mobileOpen ? onCloseMobile : onToggleCollapse}
          aria-label="Toggle sidebar"
          className={`w-8 h-8 rounded-full text-text-tertiary hover:bg-action-bg-hover ${mini ? "" : "ml-auto"}`}
        >
          {mobileOpen ? "✕" : mini ? "›" : "‹"}
        </button>
      </div>

      <button
        onClick={() => { onNew(); onCloseMobile(); }}
        aria-label="New chat"
        className="my-2 py-2 rounded-xl border border-border text-sm font-medium text-text-primary hover:bg-action-bg-hover"
      >
        {mini ? "+" : "+ New Chat"}
      </button>

      <div className="flex-1 overflow-y-auto">
        {!mini && conversations.map((c) => (
          <div
            key={c.id}
            className={`group flex items-center rounded-lg mb-0.5 text-sm ${
              c.id === activeId ? "bg-action-bg text-text-primary" : "text-text-secondary hover:bg-action-bg"
            }`}
          >
            <button
              className="flex-1 min-w-0 truncate text-left px-3 py-2"
              onClick={() => { onSelect(c.id); onCloseMobile(); }}
            >
              {c.title}
            </button>
            <button
              onClick={() => onDelete(c.id)}
              aria-label="Delete conversation"
              className="px-2 md:opacity-0 group-hover:opacity-100 focus:opacity-100"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <SettingsMenu collapsed={mini} onClearAll={() => conversations.forEach((c) => onDelete(c.id))} />
    </div>
  );

  return (
    <>
      <aside
        className={`hidden md:flex flex-col shrink-0 h-full px-2 pt-2 border-r border-border transition-[width] duration-200 ${
          collapsed ? "w-[60px]" : "w-[280px]"
        }`}
      >
        {content(collapsed)}
      </aside>
      {mobileOpen && (
        <>
          <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={onCloseMobile} />
          <aside className="fixed inset-y-0 left-0 w-[280px] px-2 pt-2 bg-bg-primary z-50 md:hidden shadow-xl animate-[slide-in-left_0.2s_ease-out]">
            {content(false)}
          </aside>
        </>
      )}
    </>
  );
}
