import type { MutableRefObject } from "react";
import type { CustomAction } from "../../../shared/types";
import { copyText } from "../clipboard";
import { ResultPanel } from "./ResultPanel";
import { TranslationPanel } from "./TranslationPanel";
import { Icon } from "./Icon";

interface WorkspaceCardProps {
  position: { x: number; y: number };
  expanded: boolean;
  pinned: boolean;
  draftText: string;
  activeAction?: CustomAction;
  result: string;
  loading: boolean;
  error?: string;
  retryAfterSeconds?: number;
  retryCountdown: number;
  loadingIndex: number;
  saved: boolean;
  copied: boolean;
  languages: string[];
  targetLanguage: string;
  languageQuery: string;
  translationContext: string;
  dragRef: MutableRefObject<{ dx: number; dy: number } | null>;
  onDraftTextChange: (text: string) => void;
  onTargetLanguageChange: (language: string) => void;
  onLanguageQueryChange: (query: string) => void;
  onTranslationContextChange: (context: string) => void;
  onRunTranslation: () => void;
  onRetry: () => void;
  onRunCreative: () => void;
  onRunNormal: () => void;
  onToggleTools: () => void;
  onTogglePinned: () => void;
  onToggleExpanded: () => void;
  onClose: () => void;
  onFavorite: () => void;
  onRegenerate: () => void;
  onCopied: () => void;
}

export function WorkspaceCard(props: WorkspaceCardProps) {
  const isTranslation = Boolean(props.activeAction?.isTranslation);

  return (
    <section
      className={`aca-card ${props.expanded ? "expanded" : ""} ${props.activeAction?.id === "creative" ? "mode-creative" : "mode-normal"}`}
      style={{ left: props.position.x, top: props.position.y }}
      role="dialog"
      aria-label="AI Context Assistant"
    >
      <header
        className="aca-topbar"
        onPointerDown={(event) => {
          props.dragRef.current = { dx: event.clientX - props.position.x, dy: event.clientY - props.position.y };
        }}
      >
        <div className="aca-brand">
          <span className="aca-kicker">AI Context Assistant</span>
          <span className="aca-title">{props.activeAction?.name ?? "Quick action"}</span>
        </div>
        <button className="aca-icon-button" title="Tools" onClick={props.onToggleTools}>
          <Icon name="search" />
        </button>
        <button className="aca-icon-button" title="Pin" onClick={props.onTogglePinned}>
          <Icon name={props.pinned ? "pinned" : "pin"} />
        </button>
        <button className="aca-icon-button" title="Expand" onClick={props.onToggleExpanded}>
          <Icon name="expand" />
        </button>
        <button className="aca-icon-button" title="Close" onClick={props.onClose}>
          <Icon name="close" />
        </button>
      </header>

      <main className="aca-body">
        <label className="aca-field-label">Original text</label>
        <textarea autoFocus className="aca-selected editable" value={props.draftText} onChange={(event) => props.onDraftTextChange(event.target.value)} />
        {isTranslation && props.activeAction && (
          <TranslationPanel
            action={props.activeAction}
            languages={props.languages}
            targetLanguage={props.targetLanguage}
            languageQuery={props.languageQuery}
            translationContext={props.translationContext}
            onTargetLanguageChange={props.onTargetLanguageChange}
            onLanguageQueryChange={props.onLanguageQueryChange}
            onTranslationContextChange={props.onTranslationContextChange}
            onTranslate={props.onRunTranslation}
          />
        )}
        <ResultPanel
          active={Boolean(props.activeAction)}
          loading={props.loading}
          isTranslation={isTranslation}
          loadingIndex={props.loadingIndex}
          result={props.result}
          error={props.error}
          retryAfterSeconds={props.retryAfterSeconds}
          retryCountdown={props.retryCountdown}
          onRetry={props.onRetry}
        />
      </main>

      <footer className="aca-footer">
        <div className="aca-actions">
          <button className="aca-chip" onClick={props.onToggleTools}>
            Tools
          </button>
          <button className="aca-chip" onClick={props.onRunCreative}>
            Creative
          </button>
          <button className="aca-chip" onClick={props.onRunNormal}>
            Normal
          </button>
        </div>
        <div className="aca-actions">
          <button className="aca-icon-button" title="Favorite" onClick={props.onFavorite}>
            <Icon name={props.saved ? "favoriteFilled" : "favorite"} />
          </button>
          <button className="aca-icon-button" title="Regenerate" disabled={props.loading} onClick={props.onRegenerate}>
            <Icon name="refresh" />
          </button>
          <button
            className={`aca-icon-button ${props.copied ? "copied" : ""}`}
            title="Copy result"
            onClick={async () => {
              await copyText(props.result || "");
              props.onCopied();
            }}
          >
            {props.copied ? (
              <>
                <Icon name="check" /> Copied
              </>
            ) : (
              <Icon name="copy" />
            )}
          </button>
          <button className="aca-icon-button" title="Settings" onClick={() => chrome.runtime.sendMessage({ type: "OPEN_SETTINGS" })}>
            <Icon name="settings" />
          </button>
        </div>
      </footer>
    </section>
  );
}
