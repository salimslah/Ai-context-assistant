export type AiMode = "normal" | "creative";

export type AiProvider = "openai" | "gemini" | "claude" | "ollama";

export type SelectionKind = "code" | "email" | "article" | "tweet" | "text";

export interface CustomAction {
  id: string;
  name: string;
  promptTemplate: string;
  icon?: string;
  color?: string;
  category?: string;
  pinned?: boolean;
  preferredMode?: AiMode;
  isTranslation?: boolean;
  favorite?: boolean;
}

export interface ProviderConfig {
  provider: AiProvider;
  model: string;
  apiKey?: string;
  baseUrl?: string;
}

export interface AssistantSettings {
  theme: "system" | "light" | "dark";
  language: "en" | "ar";
  defaultMode: AiMode;
  defaultSelectionAction: string;
  translationLanguages: string[];
  defaultTargetLanguage: string;
  provider: ProviderConfig;
  customActions: CustomAction[];
  analyticsEnabled: boolean;
  autoRunAction?: string;
}

export interface SelectionContext {
  text: string;
  pageTitle: string;
  pageUrl: string;
  surroundingText?: string;
  language: string;
  kind: SelectionKind;
}

export interface AiRequest {
  id: string;
  actionId?: string;
  actionName?: string;
  mode: AiMode;
  instruction: string;
  translationContext?: string;
  sourceLanguage?: string;
  targetLanguage?: string;
  selection: SelectionContext;
  memory: ConversationTurn[];
}

export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
}

export interface HistoryItem {
  id: string;
  createdAt: number;
  actionName: string;
  prompt: string;
  mode: AiMode;
  provider: AiProvider;
  model: string;
  selection: SelectionContext;
  result: string;
  favorite?: boolean;
}

export interface StreamChunk {
  type: "chunk" | "done" | "error";
  id: string;
  text?: string;
  error?: string;
}

export interface StorageShape {
  settings: AssistantSettings;
  history: HistoryItem[];
}
