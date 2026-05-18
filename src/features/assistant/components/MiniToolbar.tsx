import type { AiMode } from "../../../shared/types";

interface MiniToolbarProps {
  position: { x: number; y: number };
  onQuickAction: (mode: AiMode) => void;
}

export function MiniToolbar({ position, onQuickAction }: MiniToolbarProps) {
  return (
    <div className="aca-toolbar" style={{ left: position.x, top: position.y }}>
      <button className="aca-chip blue" onClick={() => onQuickAction("normal")}>
        Normal
      </button>
      <button className="aca-chip primary" onClick={() => onQuickAction("creative")}>
        Creative
      </button>
    </div>
  );
}
