import React from "react";
import { createRoot } from "react-dom/client";
import css from "../styles/content.css?inline";
import { detectLanguage, detectSelectionKind, extractSurroundingText } from "../shared/detect";
import { getSettings } from "../shared/storage";
import { FloatingAssistant } from "./FloatingAssistant";
import { getAllActions, useFloatingStore } from "./store";
import { resolveDefaultAction } from "../features/assistant/actions";

const host = document.createElement("ai-context-assistant");
const shadow = host.attachShadow({ mode: "open" });
const style = document.createElement("style");
style.textContent = css;
shadow.append(style);
const rootNode = document.createElement("div");
shadow.append(rootNode);
document.documentElement.append(host);
createRoot(rootNode).render(<FloatingAssistant />);

async function refreshSettings() {
  useFloatingStore.getState().setSettings(await getSettings());
}

void refreshSettings();
chrome.storage.onChanged.addListener(() => void refreshSettings());

function clampPopupPosition(rect: DOMRect) {
  const width = 420;
  const height = 420;
  return {
    x: Math.min(window.innerWidth - width - 12, Math.max(12, rect.left + rect.width / 2 - width / 2)),
    y: rect.bottom + height + 16 > window.innerHeight ? Math.max(12, rect.top - height - 12) : rect.bottom + 10
  };
}

function openForSelection(selection: Selection, actionId?: string) {
  const text = selection.toString().trim();
  if (!text || text.length < 2) return;
  const range = selection.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  const selectionContext = {
    text,
    pageTitle: document.title,
    pageUrl: location.href,
    surroundingText: extractSurroundingText(selection),
    language: detectLanguage(text),
    kind: detectSelectionKind(text)
  };
  const store = useFloatingStore.getState();
  store.openAt(selectionContext, clampPopupPosition(rect));
  if (!actionId) return;
  triggerAction(actionId);
}

function triggerAction(actionId = "default") {
  const store = useFloatingStore.getState();
  if (actionId === "open") {
    store.openWorkspace();
    return;
  }
  const explicitAction = actionId ? getAllActions(store.settings).find((action) => action.id === actionId) : undefined;
  const defaultAction = actionId && actionId !== "default"
    ? actionId === "normal" || actionId === "explain"
      ? { type: "quick" as const, mode: "normal" as const }
      : actionId === "creative"
        ? { type: "quick" as const, mode: "creative" as const }
        : explicitAction
          ? { type: "tool" as const, action: explicitAction }
          : undefined
    : resolveDefaultAction(store.settings);
  if (defaultAction?.type === "quick") {
    window.setTimeout(() => useFloatingStore.getState().runQuickAction(defaultAction.mode), 80);
  } else if (defaultAction?.type === "tool") {
    window.setTimeout(
      () =>
        useFloatingStore
          .getState()
          .runAction(defaultAction.action, defaultAction.action.isTranslation ? { targetLanguage: store.settings.defaultTargetLanguage, sourceLanguage: "Auto Detect" } : undefined),
      80
    );
  }
}

document.addEventListener("mousedown", (event) => {
  if (event.composedPath().includes(host)) return;
  if (!useFloatingStore.getState().pinned) useFloatingStore.getState().close();
});

chrome.runtime.onMessage.addListener((message) => {
  if (message.type === "RUN_SHORTCUT_OPEN" || message.type === "RUN_SHORTCUT_DEFAULT" || message.type === "RUN_SHORTCUT_EXPLAIN" || message.type === "CONTEXT_MENU_ACTION") {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
      openForSelection(selection, message.type === "RUN_SHORTCUT_OPEN" ? "open" : message.type === "RUN_SHORTCUT_DEFAULT" ? "default" : message.actionId ?? "normal");
    } else if (message.text) {
      const fakeSelection = {
        text: message.text,
        pageTitle: document.title,
        pageUrl: location.href,
        language: detectLanguage(message.text),
        kind: detectSelectionKind(message.text)
      };
      useFloatingStore.getState().openAt(fakeSelection, { x: 24, y: 24 });
      triggerAction(message.actionId ?? "open");
    }
  }
});
