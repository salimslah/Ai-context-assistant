import type { AssistantSettings, CustomAction } from "./types";

export const BUILT_IN_ACTIONS: CustomAction[] = [
  {
    id: "summarize",
    name: "Summarize",
    icon: "sparkles",
    color: "#2563eb",
    category: "Core",
    pinned: true,
    promptTemplate: "Summarize the selected text in a concise, structured way."
  },
  {
    id: "rewrite",
    name: "Rewrite",
    icon: "list",
    color: "#0f766e",
    category: "Writing",
    pinned: true,
    promptTemplate: "Rewrite the selected text so it is clear, polished, and natural."
  },
  {
    id: "eli5",
    name: "Explain Like I'm 5",
    icon: "wand",
    color: "#7c3aed",
    category: "Core",
    promptTemplate: "Explain the selected text in very simple language with one familiar example."
  },
  {
    id: "translate",
    name: "Translate",
    icon: "palette",
    color: "#c2410c",
    category: "Language",
    pinned: true,
    isTranslation: true,
    promptTemplate: "Translate the selected text. Follow the Translation Context exactly when provided."
  }
];

export const DEFAULT_CUSTOM_ACTIONS: CustomAction[] = [
  {
    id: "tweet",
    name: "Tweet",
    icon: "message-circle",
    color: "#111827",
    category: "Social",
    promptTemplate: "Rewrite this text as a viral Twitter/X post with a strong hook."
  },
  {
    id: "professional",
    name: "Professional Rewrite",
    icon: "languages",
    color: "#15803d",
    category: "Writing",
    pinned: true,
    promptTemplate: "Rewrite this text in a professional, concise, executive-ready tone."
  },
  {
    id: "bullets",
    name: "Bullets",
    icon: "list",
    color: "#0369a1",
    category: "Structure",
    promptTemplate: "Convert this text into crisp bullet points."
  },
  {
    id: "grammar",
    name: "Fix Grammar",
    icon: "check",
    color: "#475569",
    category: "Writing",
    promptTemplate: "Fix grammar, spelling, and clarity while preserving the original meaning."
  }
];

export const DEFAULT_SETTINGS: AssistantSettings = {
  theme: "system",
  language: "en",
  defaultMode: "normal",
  defaultSelectionAction: "normal",
  translationLanguages: ["Arabic", "English"],
  defaultTargetLanguage: "Arabic",
  analyticsEnabled: false,
  provider: {
    provider: "openai",
    model: "gpt-4o-mini"
  },
  customActions: DEFAULT_CUSTOM_ACTIONS
};

export const NORMAL_MODE_PROMPT =
  "Use a clear, direct, productivity-focused tone. Be concise, accurate, and easy to understand.";

export const CREATIVE_MODE_PROMPT =
  "Use an expressive, engaging, human tone. Include analogies or examples when they make the answer more memorable.";
