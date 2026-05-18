import { TRANSLATION_PRESETS } from "../actions";
import type { CustomAction } from "../../../shared/types";

interface TranslationPanelProps {
  action: CustomAction;
  languages: string[];
  targetLanguage: string;
  languageQuery: string;
  translationContext: string;
  onTargetLanguageChange: (language: string) => void;
  onLanguageQueryChange: (query: string) => void;
  onTranslationContextChange: (context: string) => void;
  onTranslate: () => void;
}

export function TranslationPanel({
  languages,
  targetLanguage,
  languageQuery,
  translationContext,
  onTargetLanguageChange,
  onLanguageQueryChange,
  onTranslationContextChange,
  onTranslate
}: TranslationPanelProps) {
  return (
    <div className="aca-translation">
      <button className="aca-translate-main" onClick={onTranslate}>
        Translate
      </button>
      <label>To</label>
      <div className="aca-language-row">
        {languages.map((language) => (
          <button key={language} className={`aca-language ${targetLanguage === language ? "active" : ""}`} onClick={() => onTargetLanguageChange(language)}>
            {language}
          </button>
        ))}
      </div>
      <input
        className="aca-language-search"
        placeholder="Search or add language..."
        value={languageQuery}
        onChange={(event) => onLanguageQueryChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && languageQuery.trim()) onTargetLanguageChange(languageQuery.trim());
        }}
      />
      <label>Context</label>
      <textarea
        className="aca-context-input"
        value={translationContext}
        onChange={(event) => onTranslationContextChange(event.target.value)}
        placeholder="Business email, casual conversation, technical documentation, marketing tone, academic translation..."
      />
      <div className="aca-presets">
        {TRANSLATION_PRESETS.map((preset) => (
          <button key={preset} className="aca-preset" onClick={() => onTranslationContextChange(preset)}>
            {preset}
          </button>
        ))}
      </div>
    </div>
  );
}
