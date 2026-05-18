import { create } from "zustand";
import { DEFAULT_SETTINGS } from "../../shared/defaults";
import type { AiMode, AssistantSettings, ConversationTurn, CustomAction, SelectionContext } from "../../shared/types";
import { createQuickAction, getAllActions } from "./actions";
import { streamAi } from "./api";

interface RunOptions {
  translationContext?: string;
  targetLanguage?: string;
  sourceLanguage?: string;
}

interface FloatingState {
  visible: boolean;
  responseOpen: boolean;
  pinned: boolean;
  expanded: boolean;
  paletteOpen: boolean;
  position: { x: number; y: number };
  settings: AssistantSettings;
  selection?: SelectionContext;
  draftText: string;
  activeAction?: CustomAction;
  lastRequest?: { action: CustomAction } & RunOptions;
  currentRequestId?: string;
  result: string;
  loading: boolean;
  error?: string;
  retryAfterSeconds?: number;
  memory: ConversationTurn[];
  setSettings: (settings: AssistantSettings) => void;
  openAt: (selection: SelectionContext, position: { x: number; y: number }) => void;
  close: () => void;
  setPosition: (position: { x: number; y: number }) => void;
  setPinned: (pinned: boolean) => void;
  setExpanded: (expanded: boolean) => void;
  setPaletteOpen: (open: boolean) => void;
  setDraftText: (text: string) => void;
  openTool: (action: CustomAction) => void;
  openWorkspace: (action?: CustomAction) => void;
  runQuickAction: (mode: AiMode) => void;
  runAction: (action: CustomAction, options?: RunOptions) => void;
}

export const useFloatingStore = create<FloatingState>((set, get) => ({
  visible: false,
  responseOpen: false,
  pinned: false,
  expanded: false,
  paletteOpen: false,
  position: { x: 24, y: 24 },
  settings: DEFAULT_SETTINGS,
  draftText: "",
  result: "",
  loading: false,
  memory: [],
  setSettings: (settings) => set({ settings }),
  openAt: (selection, position) =>
    set({
      visible: true,
      responseOpen: false,
      selection,
      draftText: selection.text,
      position,
      result: "",
      error: undefined,
      retryAfterSeconds: undefined,
      loading: false,
      memory: [],
      activeAction: undefined,
      lastRequest: undefined,
      currentRequestId: undefined
    }),
  close: () => {
    if (!get().pinned) set({ visible: false, paletteOpen: false });
  },
  setPosition: (position) => set({ position }),
  setPinned: (pinned) => set({ pinned }),
  setExpanded: (expanded) => set({ expanded }),
  setPaletteOpen: (paletteOpen) => set({ paletteOpen }),
  setDraftText: (draftText) => set({ draftText }),
  openTool: (action) =>
    set({
      responseOpen: true,
      activeAction: action,
      result: "",
      error: undefined,
      retryAfterSeconds: undefined,
      loading: false,
      lastRequest: { action }
    }),
  openWorkspace: (action) =>
    set({
      responseOpen: true,
      activeAction: action,
      result: "",
      error: undefined,
      retryAfterSeconds: undefined,
      loading: false,
      lastRequest: action ? { action } : undefined
    }),
  runQuickAction: (mode) => get().runAction(createQuickAction(mode)),
  runAction: (action, options) => {
    const state = get();
    if (!state.selection) return;
    const mode = action.id === "creative" ? "creative" : "normal";
    const requestId = crypto.randomUUID();
    const selection = { ...state.selection, text: state.draftText.trim() || state.selection.text };
    set({
      responseOpen: true,
      loading: true,
      result: "",
      error: undefined,
      retryAfterSeconds: undefined,
      activeAction: action,
      lastRequest: { action, ...options },
      currentRequestId: requestId
    });
    streamAi(
      {
        id: requestId,
        actionId: action.id,
        actionName: action.name,
        mode,
        instruction: action.promptTemplate,
        translationContext: options?.translationContext,
        sourceLanguage: options?.sourceLanguage,
        targetLanguage: options?.targetLanguage,
        selection,
        memory: state.memory
      },
      {
        onChunk: (text) => set((current) => ({ result: current.result + text })),
        onDone: () => {
          const current = get();
          set({
            loading: false,
            memory: [
              ...current.memory,
              { role: "user", content: `${action.name}: ${selection.text}` },
              { role: "assistant", content: current.result }
            ]
          });
        },
        onError: (message) => {
          if (message.startsWith("RATE_LIMIT:")) {
            set({ loading: false, error: "You've reached the current AI usage limit.", retryAfterSeconds: Number(message.split(":")[1] || 52) });
            return;
          }
          set({ loading: false, error: message });
        }
      }
    );
  }
}));

export { getAllActions };
