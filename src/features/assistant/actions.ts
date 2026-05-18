import { BUILT_IN_ACTIONS } from "../../shared/defaults";
import type { AiMode, AssistantSettings, CustomAction } from "../../shared/types";

export const TRANSLATION_PRESETS = ["Professional", "Casual", "Technical", "Marketing", "Academic", "Literal", "Natural"];

export function getAllActions(settings: AssistantSettings): CustomAction[] {
  return [...BUILT_IN_ACTIONS, ...settings.customActions];
}

export function createQuickAction(mode: AiMode): CustomAction {
  return {
    id: mode,
    name: mode === "creative" ? "Creative" : "Normal",
    category: "Quick",
    promptTemplate:
      mode === "creative"
        ? "Transform the selected text into a more engaging, memorable, and human explanation. Use vivid but concise wording."
        : "Explain the selected text clearly, directly, and concisely for productive understanding."
  };
}

export function resolveDefaultAction(settings: AssistantSettings): { type: "quick"; mode: AiMode } | { type: "tool"; action: CustomAction } | undefined {
  const id = settings.defaultSelectionAction || settings.autoRunAction;
  if (!id) return undefined;
  if (id === "normal" || id === "explain") return { type: "quick", mode: "normal" };
  if (id === "creative") return { type: "quick", mode: "creative" };
  const action = getAllActions(settings).find((item) => item.id === id);
  return action ? { type: "tool", action } : undefined;
}

export function loadingMessageFor(isTranslation: boolean, index: number): string {
  const messages = isTranslation
    ? ["Reading source tone...", "Refining translation...", "Polishing phrasing..."]
    : ["Understanding context...", "Generating response...", "Tightening the answer..."];
  return messages[index % messages.length];
}
