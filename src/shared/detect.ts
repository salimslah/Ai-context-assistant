import type { SelectionKind } from "./types";

const CODE_HINTS = [/=>|function\s|\bconst\b|\blet\b|\bclass\b|<\/?[a-z][\s\S]*>/i, /[{;}]\s*$/m, /\b(import|export|return|async|await)\b/];
const EMAIL_HINT = /^[^\s@]+@[^\s@]+\.[^\s@]+$|^(hi|hello|dear)\b[\s\S]*(regards|thanks|sincerely)/i;
const TWEET_HINT = /^@?\w{1,15}\s|#\w+|https?:\/\/t\.co/i;

export function detectSelectionKind(text: string): SelectionKind {
  const trimmed = text.trim();
  if (CODE_HINTS.some((pattern) => pattern.test(trimmed))) return "code";
  if (EMAIL_HINT.test(trimmed)) return "email";
  if (TWEET_HINT.test(trimmed) && trimmed.length < 500) return "tweet";
  if (trimmed.split(/\s+/).length > 90) return "article";
  return "text";
}

export function detectLanguage(text: string): string {
  if (/[\u0600-\u06ff]/.test(text)) return "ar";
  if (/[\u3040-\u30ff]/.test(text)) return "ja";
  if (/[\u4e00-\u9fff]/.test(text)) return "zh";
  if (/[\u0400-\u04ff]/.test(text)) return "ru";
  return "auto";
}

export function extractSurroundingText(selection: Selection): string {
  const node = selection.anchorNode;
  const text = node?.textContent?.replace(/\s+/g, " ").trim() ?? "";
  if (!text) return "";
  const selected = selection.toString();
  const index = text.indexOf(selected);
  if (index < 0) return text.slice(0, 700);
  return text.slice(Math.max(0, index - 300), Math.min(text.length, index + selected.length + 300));
}
