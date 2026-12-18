import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronRight,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ALL_COUNTRIES, RECIPES } from '../data/recipes';
import {
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  translateCountry,
} from '../i18n/translations';
import type { AppLanguage, DietaryFilter, Recipe, TabSection } from '../types';
import { DishVisual } from './DishVisual';
import { DietIndicator } from './RecipeCard';

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: AppLanguage;
  onChangeLanguage?: (lang: AppLanguage) => void;
  currentCountry: string;
  currentDiet: DietaryFilter;
  pantryIngredients: string[];
  onApplyFilters: (opts: {
    country?: string;
    diet?: DietaryFilter;
    tab?: TabSection;
  }) => void;
  onSelectRecipe: (recipe: Recipe) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface VoiceAssistantApiResponse {
  replyText: string;
  country: string;
  dietaryFilter: string;
  targetTab: string;
  specialOnly: boolean;
  searchKeywords: string[];
}

export const VoiceAssistantModal: React.FC<VoiceAssistantModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  onChangeLanguage,
  currentCountry,
  currentDiet,
  pantryIngredients,
  onApplyFilters,
  onSelectRecipe,
}) => {
  const t = TRANSLATIONS[language];
  const activeLocale =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language)?.speechLocale || 'en-IN';

  const [inputText, setInputText] = useState('');
  const [listening, setListening] = useState(false);
  const [speakAloud, setSpeakAloud] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string | null>(null);
  const [suggestedRecipes, setSuggestedRecipes] = useState<Recipe[]>([]);
  const [appliedSummary, setAppliedSummary] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    if (!isOpen) {
      recognitionRef.current?.stop();
      setListening(false);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }, [isOpen]);

  const speakText = (text: string) => {
    if (!speakAloud || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = activeLocale;
    utterance.rate = 1.0;
    window.speechSynthesis.speak(utterance);
  };

  const matchRecipesFromIntent = (intent: VoiceAssistantApiResponse): Recipe[] => {
    const validCountry = ALL_COUNTRIES.includes(intent.country) ? intent.country : null;
    const validDiet =
      intent.dietaryFilter === 'veg' || intent.dietaryFilter === 'non-veg'
        ? intent.dietaryFilter
        : null;
    const keywords = Array.isArray(intent.searchKeywords)
      ? intent.searchKeywords.map((k) => k.toLowerCase().trim()).filter(Boolean)
      : [];

    const scored = RECIPES.filter((r) => {
      if (validCountry && r.country !== validCountry) return false;
      if (validDiet && r.diet !== validDiet) return false;
      if (intent.specialOnly && !r.isSpecial) return false;
      return true;
    }).map((recipe) => {
      const hay = `${recipe.title} ${recipe.nativeName} ${recipe.description} ${recipe.country} ${recipe.ingredients
        .map((i) => i.name)
        .join(' ')}`.toLowerCase();
      let score = recipe.isSpecial ? 1 : 0;
      for (const kw of keywords) {
        if (hay.includes(kw)) score += 4;
        if (recipe.title.toLowerCase().includes(kw)) score += 3;
      }
      return { recipe, score };
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 4).map((s) => s.recipe);
  };

  const askVoiceAssistant = async (spokenText: string) => {
    const trimmed = spokenText.trim();
    if (!trimmed) return;

    setLoading(true);
    setErrorMsg(null);

    try {
      const response = await fetch('/api/voice-assist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: trimmed,
          countries: ALL_COUNTRIES,
          currentCountry,
          currentDiet,
          preferredLanguage: language,
          pantryIngredients,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Voice assistant could not process your request.');
      }

      const intent = data as VoiceAssistantApiResponse;
      setReplyText(intent.replyText);
      speakText(intent.replyText);

      const matches = matchRecipesFromIntent(intent);
      setSuggestedRecipes(matches);

      const filterPatch: { country?: string; diet?: DietaryFilter; tab?: TabSection } = {};
      const summaryParts: string[] = [];

      if (intent.country === 'All' || ALL_COUNTRIES.includes(intent.country)) {
        filterPatch.country = intent.country;
        summaryParts.push(translateCountry(intent.country, language));
      }
      if (
        intent.dietaryFilter === 'veg' ||
        intent.dietaryFilter === 'non-veg' ||
        intent.dietaryFilter === 'all'
      ) {
        filterPatch.diet = intent.dietaryFilter;
        summaryParts.push(
          intent.dietaryFilter === 'veg'
            ? t.vegLabel
            : intent.dietaryFilter === 'non-veg'
              ? t.nonVegLabel
              : t.dietAll,
        );
      }
      if (
        intent.targetTab === 'home' ||
        intent.targetTab === 'recipes' ||
        intent.targetTab === 'special'
      ) {
        filterPatch.tab = intent.targetTab;
      }

      if (Object.keys(filterPatch).length > 0) {
        onApplyFilters(filterPatch);
        setAppliedSummary(summaryParts.length > 0 ? summaryParts.join(' · ') : null);
      } else {
        setAppliedSummary(null);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not reach Voice Assistant.');
    } finally {
      setLoading(false);
    }
  };

  const toggleMicrophone = () => {
    setErrorMsg(null);
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setErrorMsg(t.micUnsupported);
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = activeLocale;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setInputText(transcript);
          void askVoiceAssistant(transcript);
        }
      };

      recognition.onerror = (event) => {
        setListening(false);
        setErrorMsg(
          event.error === 'not-allowed'
            ? t.micBlocked
            : `${event.error}: ${t.micUnsupported}`,
        );
      };

      recognition.onend = () => {
        setListening(false);
      };

      recognitionRef.current = recognition;
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
      setErrorMsg(t.micBlocked);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button
        type="button"
        aria-label="Close voice assistant"
        onClick={onClose}
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.voiceTitle}
        className="relative z-10 w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="w-10 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mt-3 sm:hidden" />

        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {t.voiceTitle}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.voiceSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (speakAloud && 'speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                }
                setSpeakAloud((s) => !s);
              }}
              aria-label={speakAloud ? 'Mute spoken replies' : 'Unmute spoken replies'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              {speakAloud ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close voice assistant"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Mic Controls */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 flex flex-col items-center text-center gap-3">
            {onChangeLanguage && (
              <div className="flex flex-wrap items-center justify-center gap-1 p-1 rounded-xl bg-zinc-200/70 dark:bg-zinc-800">
                {LANGUAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangeLanguage(opt.code)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      language === opt.code
                        ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-xs'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={toggleMicrophone}
              className={`w-16 h-16 rounded-full flex items-center justify-center transition-transform active:scale-95 ${
                listening
                  ? 'bg-red-600 text-white shadow-lg shadow-red-600/30'
                  : 'bg-orange-600 hover:bg-orange-700 text-white shadow-md shadow-orange-600/20'
              }`}
              aria-label={listening ? 'Stop listening' : 'Tap to speak'}
            >
              {listening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
            </button>

            <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
              {listening
                ? t.voiceListening
                : loading
                  ? t.voiceThinking
                  : t.voiceTapToSpeak}
            </p>
          </div>

          {/* Text Input Fallback */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void askVoiceAssistant(inputText);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t.voiceInputPlaceholder}
              className="flex-1 h-11 px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              aria-label="Ask assistant"
              className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 text-sm font-medium disabled:opacity-50 inline-flex items-center justify-center"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {/* Sample Prompts */}
          {!replyText && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {t.tryAsking}
              </p>
              <div className="flex flex-wrap gap-2">
                {t.samplePrompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => {
                      setInputText(prompt);
                      void askVoiceAssistant(prompt);
                    }}
                    className="px-3 py-2 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/70 hover:border-orange-500 text-xs text-zinc-700 dark:text-zinc-200 text-left transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 px-4 py-3 text-xs text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          {/* Assistant Reply & Recommended Dishes */}
          {replyText && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-orange-200 dark:border-orange-900/60 bg-orange-50/70 dark:bg-orange-950/30 p-4 space-y-1.5">
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-relaxed">
                  {replyText}
                </p>
                {appliedSummary && (
                  <p className="text-xs text-orange-700 dark:text-orange-300">
                    {t.appliedFilter} · {appliedSummary}
                  </p>
                )}
              </div>

              {suggestedRecipes.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                    {t.recommendedRecipes}
                  </h3>
                  <ul className="space-y-2.5">
                    {suggestedRecipes.map((recipe) => (
                      <li key={recipe.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectRecipe(recipe);
                            onClose();
                          }}
                          className="w-full p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-orange-500 flex items-center gap-3 text-left transition-colors"
                        >
                          <div className="w-16 h-14 rounded-lg overflow-hidden shrink-0">
                            <DishVisual recipe={recipe} className="w-full h-full" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                              {recipe.title}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                              <DietIndicator diet={recipe.diet} language={language} />
                              <span aria-hidden="true">·</span>
                              <span>{translateCountry(recipe.country, language)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-nums">
                                {recipe.prepMinutes + recipe.cookMinutes} {t.minShort}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
