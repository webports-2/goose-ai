"use client";

import { useState } from "react";
import { useTheme } from "@/context/ThemeContext";
import FruitLogo from "./FruitLogo";

export default function SettingsMenu({ collapsed, onClearAll }) {
  const [open, setOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const item = "w-full text-left px-3 py-2.5 rounded-lg text-sm hover:bg-action-bg-hover";

  return (
    <div className="border-t border-border py-2">
      {open && (
        <div className="mb-1 p-1 rounded-xl bg-action-bg">
          <button className={item} onClick={toggleTheme} title="Switch theme">
            {theme === "light" ? "🌙" : "☀️"}
            {!collapsed && (theme === "light" ? " Dark mode" : " Light mode")}
          </button>
          <button
            className={`${item} text-red-500`}
            title="Delete all chats"
            onClick={() => window.confirm("Delete every chat?") && onClearAll()}
          >
            🗑️{!collapsed && " Delete all chats"}
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        aria-label="Settings"
        aria-expanded={open}
        className={`flex items-center gap-3 w-full p-1.5 rounded-xl hover:bg-action-bg-hover ${collapsed ? "justify-center" : ""}`}
      >
        <FruitLogo size={32} />
        {!collapsed && <span className="text-sm font-medium text-text-secondary">Settings</span>}
      </button>
    </div>
  );
}
