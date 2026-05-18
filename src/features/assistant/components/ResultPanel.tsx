import DOMPurify from "dompurify";
import { loadingMessageFor } from "../actions";

interface ResultPanelProps {
  active: boolean;
  loading: boolean;
  isTranslation: boolean;
  loadingIndex: number;
  result: string;
  error?: string;
  retryAfterSeconds?: number;
  retryCountdown: number;
  onRetry: () => void;
}

export function ResultPanel({ active, loading, isTranslation, loadingIndex, result, error, retryAfterSeconds, retryCountdown, onRetry }: ResultPanelProps) {
  const emptyText = active ? "Your AI response will appear here" : "Select an action to begin";
  const text = result || (loading ? loadingMessageFor(isTranslation, loadingIndex) : emptyText);
  const safeResult = DOMPurify.sanitize(text, { ALLOWED_TAGS: [] });

  return (
    <div className={`aca-result ${loading ? "loading" : ""} ${error ? "aca-error" : ""}`} aria-live="polite">
      {error ? (
        <div>
          <strong>{error}</strong>
          {retryAfterSeconds && <span className="aca-retry">Retry available in: 00:{String(retryCountdown).padStart(2, "0")}</span>}
          {retryAfterSeconds && (
            <button className="aca-retry-button" onClick={onRetry}>
              Retry now
            </button>
          )}
        </div>
      ) : (
        safeResult
      )}
    </div>
  );
}
