import React, { useEffect, useState } from "react";
import "./CommandPalette.css";

const CommandPalette = ({
  onGoHome,
  onGoMyDrive,
  onGoRecent,
  onGoShared,
  onGoStarred,
  onGoTrash,
  onToggleTheme,
}) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  /* ⌘K / CTRL+K */
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const COMMANDS = [
    { label: "Go to Home", action: onGoHome },
    { label: "Go to My Drive", action: onGoMyDrive },
    { label: "Go to Recent", action: onGoRecent },
    { label: "Go to Shared", action: onGoShared },
    { label: "Go to Starred", action: onGoStarred },
    { label: "Go to Trash", action: onGoTrash },
    { label: "Toggle Dark / Light Mode", action: onToggleTheme },
  ];

  const filtered = COMMANDS.filter((c) =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  if (!open) return null;

  return (
    <div className="cp-overlay" onClick={() => setOpen(false)}>
      <div className="cp-box" onClick={(e) => e.stopPropagation()}>
        <input
          autoFocus
          placeholder="Type a command…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="cp-list">
          {filtered.length === 0 ? (
            <div className="cp-empty">No command found</div>
          ) : (
            filtered.map((cmd, i) => (
              <div
                key={i}
                className="cp-item"
                onClick={() => {
                  cmd.action?.();
                  setOpen(false);
                }}
              >
                {cmd.label}
              </div>
            ))
          )}
        </div>

        <div className="cp-hint">Ctrl + K / ⌘ K • Esc to close</div>
      </div>
    </div>
  );
};

export default CommandPalette;
