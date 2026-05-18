import { useEffect } from "react";
import type { MutableRefObject, RefObject } from "react";
import type { CustomAction } from "../../shared/types";

export function usePopupDrag(
  dragRef: MutableRefObject<{ dx: number; dy: number } | null>,
  setPosition: (position: { x: number; y: number }) => void
) {
  useEffect(() => {
    const onPointerUp = () => (dragRef.current = null);
    const onPointerMove = (event: PointerEvent) => {
      if (!dragRef.current) return;
      setPosition({
        x: Math.min(window.innerWidth - 24, Math.max(12, event.clientX - dragRef.current.dx)),
        y: Math.min(window.innerHeight - 24, Math.max(12, event.clientY - dragRef.current.dy))
      });
    };
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointermove", onPointerMove);
    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, [dragRef, setPosition]);
}

export function useOutsideDismiss(open: boolean, targetRef: RefObject<HTMLElement | null>, onDismiss: () => void) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = targetRef.current;
      if (target && event.composedPath().includes(target)) return;
      onDismiss();
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [onDismiss, open, targetRef]);
}

export function useKeyboardShortcuts(options: {
  paletteOpen: boolean;
  activeAction?: CustomAction;
  translationContext: string;
  close: () => void;
  setPaletteOpen: (open: boolean) => void;
  runAction: (action: CustomAction, options?: { translationContext?: string }) => void;
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (options.paletteOpen) options.setPaletteOpen(false);
        else options.close();
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        options.setPaletteOpen(true);
      }
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter" && options.activeAction) {
        options.runAction(options.activeAction, { translationContext: options.translationContext });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [options]);
}
