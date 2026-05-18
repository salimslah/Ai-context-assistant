import { forwardRef, useState } from "react";
import type { CustomAction } from "../../../shared/types";
import { Icon } from "./Icon";

interface ToolsMenuProps {
  actions: CustomAction[];
  position: { x: number; y: number };
  onChoose: (action: CustomAction) => void;
}

export const ToolsMenu = forwardRef<HTMLDivElement, ToolsMenuProps>(function ToolsMenu({ actions, onChoose, position }, ref) {
  const [query, setQuery] = useState("");
  const filtered = actions
    .filter((action) => `${action.name} ${action.category ?? ""} ${action.promptTemplate}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || (a.category ?? "Other").localeCompare(b.category ?? "Other"));
  const groups = filtered.reduce<Record<string, CustomAction[]>>((acc, action) => {
    const category = action.pinned ? "Pinned" : action.category ?? "Other";
    acc[category] = [...(acc[category] ?? []), action];
    return acc;
  }, {});

  return (
    <div
      ref={ref}
      className="aca-tools"
      style={{ left: Math.min(window.innerWidth - 372, Math.max(12, position.x)), top: Math.min(window.innerHeight - 452, position.y + 54) }}
    >
      <input autoFocus placeholder="Search tools..." value={query} onChange={(event) => setQuery(event.target.value)} />
      <div className="aca-tools-list">
        {Object.entries(groups).map(([category, items]) => (
          <div key={category}>
            <div className="aca-category">{category}</div>
            {items.map((action) => (
              <button key={action.id} className="aca-tool-row" onClick={() => onChoose(action)}>
                <span className="aca-tool-dot" style={{ background: action.color ?? "#64748b" }} />
                <span className="aca-tool-meta">
                  <span className="aca-tool-name">{action.name}</span>
                  <span className="aca-tool-prompt">{action.promptTemplate}</span>
                </span>
                {action.pinned && <Icon name="pinned" />}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
});
