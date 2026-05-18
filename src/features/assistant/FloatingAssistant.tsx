import { useEffect, useMemo, useRef, useState } from "react";
import type { CustomAction } from "../../shared/types";
import { getAllActions, useFloatingStore } from "./store";
import { useKeyboardShortcuts, useOutsideDismiss, usePopupDrag } from "./hooks";
import { ToolsMenu } from "./components/ToolsMenu";
import { WorkspaceCard } from "./components/WorkspaceCard";

export function FloatingAssistant() {
  const {
    visible,
    responseOpen,
    pinned,
    expanded,
    paletteOpen,
    position,
    settings,
    selection,
    draftText,
    activeAction,
    lastRequest,
    currentRequestId,
    result,
    loading,
    error,
    retryAfterSeconds,
    setPinned,
    setExpanded,
    setPaletteOpen,
    setPosition,
    setDraftText,
    close,
    openTool,
    runQuickAction,
    runAction
  } = useFloatingStore();
  const tools = useMemo(() => getAllActions(settings), [settings]);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const [translationContext, setTranslationContext] = useState("");
  const [targetLanguage, setTargetLanguage] = useState(settings.defaultTargetLanguage);
  const [languageQuery, setLanguageQuery] = useState("");
  const [retryCountdown, setRetryCountdown] = useState(0);
  const [loadingIndex, setLoadingIndex] = useState(0);
  const dragRef = useRef<{ dx: number; dy: number } | null>(null);
  const toolsRef = useRef<HTMLDivElement | null>(null);

  usePopupDrag(dragRef, setPosition);
  useOutsideDismiss(paletteOpen, toolsRef, () => setPaletteOpen(false));
  useKeyboardShortcuts({ paletteOpen, activeAction, translationContext, close, setPaletteOpen, runAction });

  useEffect(() => setTargetLanguage(settings.defaultTargetLanguage), [settings.defaultTargetLanguage]);

  useEffect(() => {
    if (!loading) return;
    const timer = window.setInterval(() => setLoadingIndex((index) => index + 1), 1500);
    return () => window.clearInterval(timer);
  }, [loading]);

  useEffect(() => {
    if (!retryAfterSeconds) return;
    setRetryCountdown(retryAfterSeconds);
    const timer = window.setInterval(() => {
      setRetryCountdown((current) => {
        if (current <= 1) {
          window.clearInterval(timer);
          retryLastRequest();
          return 0;
        }
        return current - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [retryAfterSeconds, lastRequest]);

  if (!selection) return null;

  const availableLanguages = settings.translationLanguages.length ? settings.translationLanguages : ["Arabic", "English"];

  function chooseTool(tool: CustomAction) {
    setPaletteOpen(false);
    setTranslationContext("");
    if (tool.isTranslation) openTool(tool);
    else runAction(tool);
  }

  function retryLastRequest() {
    if (!lastRequest) return;
    runAction(lastRequest.action, {
      translationContext: lastRequest.translationContext,
      targetLanguage: lastRequest.targetLanguage,
      sourceLanguage: lastRequest.sourceLanguage
    });
  }

  function runActiveTranslation() {
    if (!activeAction) return;
    runAction(activeAction, { translationContext, targetLanguage, sourceLanguage: "Auto Detect" });
  }

  return (
    <div className={`aca-root aca-theme-${settings.theme}`} onMouseDown={(event) => event.target === event.currentTarget && close()}>
      {visible && responseOpen && (
        <WorkspaceCard
          position={position}
          expanded={expanded}
          pinned={pinned}
          draftText={draftText}
          activeAction={activeAction}
          result={result}
          loading={loading}
          error={error}
          retryAfterSeconds={retryAfterSeconds}
          retryCountdown={retryCountdown}
          loadingIndex={loadingIndex}
          saved={saved}
          copied={copied}
          languages={availableLanguages}
          targetLanguage={targetLanguage}
          languageQuery={languageQuery}
          translationContext={translationContext}
          dragRef={dragRef}
          onDraftTextChange={setDraftText}
          onTargetLanguageChange={setTargetLanguage}
          onLanguageQueryChange={setLanguageQuery}
          onTranslationContextChange={setTranslationContext}
          onRunTranslation={runActiveTranslation}
          onRetry={retryLastRequest}
          onRunCreative={() => runQuickAction("creative")}
          onRunNormal={() => runQuickAction("normal")}
          onToggleTools={() => setPaletteOpen(!paletteOpen)}
          onTogglePinned={() => setPinned(!pinned)}
          onToggleExpanded={() => setExpanded(!expanded)}
          onClose={close}
          onFavorite={() => {
            if (!currentRequestId) return;
            chrome.runtime.sendMessage({ type: "TOGGLE_HISTORY_FAVORITE", id: currentRequestId });
            setSaved(true);
          }}
          onRegenerate={() =>
            lastRequest &&
            runAction(lastRequest.action, {
              translationContext: lastRequest.translationContext ?? translationContext,
              targetLanguage: lastRequest.targetLanguage ?? targetLanguage,
              sourceLanguage: lastRequest.sourceLanguage ?? "Auto Detect"
            })
          }
          onCopied={() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          }}
        />
      )}
      {paletteOpen && <ToolsMenu ref={toolsRef} actions={tools} onChoose={chooseTool} position={position} />}
    </div>
  );
}
