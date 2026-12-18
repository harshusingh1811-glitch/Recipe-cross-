import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  Copy,
  Heart,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Send,
  Star,
  Utensils,
} from 'lucide-react';
import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  formatT,
  TRANSLATIONS,
  translateCountry,
  translateDifficulty,
} from '../i18n/translations';
import type { AppLanguage, Recipe, RecipeFeedbackItem } from '../types';
import { DishVisual } from './DishVisual';
import { DietIndicator } from './RecipeCard';

interface RecipeDetailViewProps {
  recipe: Recipe;
  language?: AppLanguage;
  user: User | null;
  pantryIngredients: string[];
  isFavorite: boolean;
  isLiked: boolean;
  onBack: () => void;
  onToggleFavorite: (recipeId: string) => void;
  onToggleLike: (recipeId: string) => void;
  onRequestSignIn: () => void;
}

function formatScaledAmount(amount: number, baseServings: number, targetServings: number): string {
  const scaled = (amount * targetServings) / baseServings;
  if (Number.isInteger(scaled)) return String(scaled);
  return scaled.toFixed(1).replace(/\.0$/, '');
}

function formatTimerSeconds(totalSec: number): string {
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const RecipeDetailView: React.FC<RecipeDetailViewProps> = ({
  recipe,
  language = 'en',
  user,
  pantryIngredients,
  isFavorite,
  isLiked,
  onBack,
  onToggleFavorite,
  onToggleLike,
  onRequestSignIn,
}) => {
  const t = TRANSLATIONS[language];
  const [servings, setServings] = useState(recipe.servings);
  const [checkedIngredients, setCheckedIngredients] = useState<Record<number, boolean>>({});
  const [copiedIngredients, setCopiedIngredients] = useState(false);
  const [stepTimers, setStepTimers] = useState<
    Record<number, { remainingSec: number; running: boolean }>
  >({});
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);
  const [feedbackList, setFeedbackList] = useState<RecipeFeedbackItem[]>([]);
  const [loadingFeedback, setLoadingFeedback] = useState(true);

  useEffect(() => {
    setServings(recipe.servings);
    setCheckedIngredients({});
    setCopiedIngredients(false);
    setStepTimers({});
    setFeedbackSuccess(false);
    setFeedbackError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [recipe]);

  useEffect(() => {
    const hasRunning = Object.values(stepTimers).some((t) => t.running && t.remainingSec > 0);
    if (!hasRunning) return;

    const interval = window.setInterval(() => {
      setStepTimers((prev) => {
        let changed = false;
        const next: Record<number, { remainingSec: number; running: boolean }> = {};
        for (const [key, timer] of Object.entries(prev)) {
          const idx = Number(key);
          if (timer.running && timer.remainingSec > 0) {
            const nextSec = timer.remainingSec - 1;
            next[idx] = { remainingSec: nextSec, running: nextSec > 0 };
            changed = true;
          } else {
            next[idx] = timer;
          }
        }
        return changed ? next : prev;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [stepTimers]);

  useEffect(() => {
    setLoadingFeedback(true);
    const feedbackPath = 'feedback';
    const q = query(
      collection(db, feedbackPath),
      where('recipeId', '==', recipe.id),
      limit(25),
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: RecipeFeedbackItem[] = snapshot.docs
          .map((docSnap) => {
            const data = docSnap.data();
            const ts = data.createdAt?.toMillis ? data.createdAt.toMillis() : Date.now();
            return {
              id: docSnap.id,
              recipeId: String(data.recipeId || recipe.id),
              authorUid: String(data.authorUid || ''),
              authorName: String(data.authorName || 'Home Cook'),
              rating: Number(data.rating || 5),
              liked: Boolean(data.liked),
              comment: String(data.comment || ''),
              createdAtMs: ts,
            };
          })
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setFeedbackList(items);
        setLoadingFeedback(false);
      },
      (error) => {
        setLoadingFeedback(false);
        handleFirestoreError(error, OperationType.LIST, feedbackPath);
      },
    );

    return unsubscribe;
  }, [recipe.id]);

  const toggleIngredientCheck = (index: number) => {
    setCheckedIngredients((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleCopyIngredients = async () => {
    const lines = recipe.ingredients.map(
      (item) =>
        `- ${item.name}: ${formatScaledAmount(item.amount, recipe.servings, servings)} ${item.unit}${
          item.note ? ` (${item.note})` : ''
        }`,
    );
    const text = `${recipe.title} (${servings} servings)\n${lines.join('\n')}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIngredients(true);
      window.setTimeout(() => setCopiedIngredients(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  const toggleStepTimer = (index: number, durationMinutes: number) => {
    setStepTimers((prev) => {
      const existing = prev[index];
      if (!existing) {
        return {
          ...prev,
          [index]: { remainingSec: durationMinutes * 60, running: true },
        };
      }
      if (existing.remainingSec <= 0) {
        return {
          ...prev,
          [index]: { remainingSec: durationMinutes * 60, running: true },
        };
      }
      return {
        ...prev,
        [index]: { ...existing, running: !existing.running },
      };
    });
  };

  const resetStepTimer = (index: number, durationMinutes: number) => {
    setStepTimers((prev) => ({
      ...prev,
      [index]: { remainingSec: durationMinutes * 60, running: false },
    }));
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackError(null);
    setFeedbackSuccess(false);

    if (!user) {
      onRequestSignIn();
      return;
    }

    const trimmed = comment.trim();
    if (trimmed.length < 2) {
      setFeedbackError(t.feedbackMinChars);
      return;
    }
    if (trimmed.length > 600) {
      setFeedbackError(t.feedbackMaxChars);
      return;
    }

    setSubmitting(true);
    const feedbackPath = 'feedback';
    try {
      await addDoc(collection(db, feedbackPath), {
        recipeId: recipe.id,
        authorUid: user.uid,
        authorName: (user.displayName || user.email?.split('@')[0] || 'Home Cook').slice(0, 80),
        rating,
        liked: isLiked || rating >= 4,
        comment: trimmed,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (!isLiked && rating >= 4) {
        onToggleLike(recipe.id);
      }
      setComment('');
      setFeedbackSuccess(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, feedbackPath);
    } finally {
      setSubmitting(false);
    }
  };

  const pantrySet = new Set(pantryIngredients);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-28 pt-2">
      {/* Compact Sticky Detail Bar */}
      <div className="sticky top-14 z-20 -mx-4 sm:-mx-6 px-4 sm:px-6 py-2.5 bg-zinc-50/90 dark:bg-zinc-950/90 backdrop-blur-md border-b border-zinc-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] inline-flex items-center gap-2 pr-3 text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:text-orange-600 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.back}</span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onToggleLike(recipe.id)}
            aria-label={isLiked ? 'Unlike recipe' : 'Like recipe'}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isLiked
                ? 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            <span>{isLiked ? t.liked : t.like}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(recipe.id)}
            aria-label={isFavorite ? 'Remove from favorites' : 'Save to favorites'}
            className={`min-h-[44px] px-3.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              isFavorite
                ? 'border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            <span>{isFavorite ? t.saved : t.save}</span>
          </button>
        </div>
      </div>

      {/* Hero Dish Presentation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-8">
        <div className="lg:col-span-6 rounded-2xl overflow-hidden border border-zinc-200 dark:border-zinc-800 aspect-[4/3] lg:aspect-auto lg:min-h-[300px]">
          <DishVisual recipe={recipe} className="w-full h-full" priority />
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between space-y-4 py-1">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
              <DietIndicator diet={recipe.diet} language={language} />
              <span aria-hidden="true">·</span>
              <span>
                {translateCountry(recipe.country, language)}, {recipe.region}
              </span>
              {recipe.isSpecial && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-orange-600 dark:text-orange-400 font-semibold">
                    {t.worldSpecial}
                  </span>
                </>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-50 leading-tight text-balance">
              {recipe.title}
            </h1>

            <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
              {recipe.nativeName}
            </p>

            <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
              {recipe.originStory}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.totalTime}</p>
              <p className="font-mono-nums text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                {recipe.prepMinutes + recipe.cookMinutes} {t.minShort}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.difficulty}</p>
              <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                {translateDifficulty(recipe.difficulty, language)}
              </p>
            </div>
            <div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.energy}</p>
              <p className="font-mono-nums text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                {recipe.calories} kcal
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1 (SHOWN FIRST): INGREDIENTS CHECKLIST */}
      <section
        aria-labelledby="ingredients-heading"
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 mb-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
          <div>
            <h2
              id="ingredients-heading"
              className="font-display text-2xl font-semibold text-zinc-900 dark:text-zinc-50"
            >
              {t.ingredientsHeading}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {t.ingredientsSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyIngredients}
              className="min-h-[44px] px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              {copiedIngredients ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>{t.copyList}</span>
                </>
              )}
            </button>

            <span className="text-xs text-zinc-500 dark:text-zinc-400 ml-1">{t.servings}</span>
            <button
              type="button"
              onClick={() => setServings((s) => Math.max(1, s - 1))}
              aria-label="Decrease servings"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-mono-nums w-8 text-center text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {servings}
            </span>
            <button
              type="button"
              onClick={() => setServings((s) => Math.min(12, s + 1))}
              aria-label="Increase servings"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800/80 mt-2">
          {recipe.ingredients.map((item, idx) => {
            const isChecked = Boolean(checkedIngredients[idx]);
            const inPantry = pantrySet.has(item.pantryKey);
            return (
              <li key={`${item.name}-${idx}`}>
                <button
                  type="button"
                  onClick={() => toggleIngredientCheck(idx)}
                  className="w-full min-h-[52px] py-3 flex items-center justify-between gap-4 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/40 px-2 -mx-2 rounded-xl transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                        isChecked
                          ? 'bg-orange-600 border-orange-600 text-white'
                          : 'border-zinc-300 dark:border-zinc-600 bg-transparent'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`text-sm font-medium block ${
                          isChecked
                            ? 'line-through text-zinc-400 dark:text-zinc-500'
                            : 'text-zinc-900 dark:text-zinc-100'
                        }`}
                      >
                        {item.name}
                      </span>
                      {(item.note || inPantry) && (
                        <span className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                          {item.note && <span>{item.note}</span>}
                          {item.note && inPantry && <span aria-hidden="true">·</span>}
                          {inPantry && (
                            <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                              {t.inYourPantry}
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className="font-mono-nums text-sm font-medium text-zinc-700 dark:text-zinc-300 shrink-0">
                    {formatScaledAmount(item.amount, recipe.servings, servings)} {item.unit}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {/* SECTION 2 (AFTER INGREDIENTS): COOKING STEPS */}
      <section aria-labelledby="method-heading" className="space-y-4 mb-10">
        <div className="flex items-center justify-between">
          <h2
            id="method-heading"
            className="font-display text-2xl font-semibold text-zinc-900 dark:text-zinc-50"
          >
            {t.cookingMethod}
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <Utensils className="w-3.5 h-3.5" />
            <span>{formatT(t.stepsCount, { count: recipe.steps.length })}</span>
          </span>
        </div>

        <ol className="space-y-4">
          {recipe.steps.map((step, index) => {
            const activeTimer = stepTimers[index];
            const durationMin = step.durationMinutes;
            const remainingSec = activeTimer
              ? activeTimer.remainingSec
              : durationMin
                ? durationMin * 60
                : 0;
            const isFinished = Boolean(activeTimer && activeTimer.remainingSec === 0);

            return (
              <li
                key={step.title}
                className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
                    <span className="font-mono-nums text-orange-600 dark:text-orange-400 mr-2">
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    {step.title}
                  </h3>
                  {durationMin && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => toggleStepTimer(index, durationMin)}
                        className={`min-h-[38px] px-3 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                          isFinished
                            ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300'
                            : activeTimer?.running
                              ? 'border-orange-300 dark:border-orange-700 bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300'
                              : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-200 hover:border-orange-500'
                        }`}
                      >
                        {activeTimer?.running ? (
                          <Pause className="w-3.5 h-3.5" />
                        ) : activeTimer ? (
                          <Play className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span className="font-mono-nums">
                          {isFinished
                            ? t.timerDone
                            : activeTimer
                              ? formatTimerSeconds(remainingSec)
                              : `${durationMin} ${t.timerSuffix}`}
                        </span>
                      </button>

                      {activeTimer && (
                        <button
                          type="button"
                          onClick={() => resetStepTimer(index, durationMin)}
                          aria-label={`Reset timer for step ${index + 1}`}
                          className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {step.instruction}
                </p>

                {step.tip && (
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                      {t.chefTip}{' '}
                    </span>
                    {step.tip}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      </section>

      {/* SECTION 3 (AT THE END OF EVERY RECIPE): FEEDBACK & RATING */}
      <section
        aria-labelledby="feedback-heading"
        className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2
              id="feedback-heading"
              className="font-display text-2xl font-semibold text-zinc-900 dark:text-zinc-50"
            >
              {t.recipeFeedback}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
              {formatT(t.feedbackSubtitle, { title: recipe.title })}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleLike(recipe.id)}
            className={`min-h-[44px] px-4 rounded-xl border text-sm font-medium inline-flex items-center gap-2 transition-colors ${
              isLiked
                ? 'border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300'
                : 'border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800'
            }`}
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
            <span>{isLiked ? t.likedAchaLaga : t.markAsLiked}</span>
          </button>
        </div>

        <form onSubmit={handleFeedbackSubmit} className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400 mr-1">
              {t.yourRating}
            </span>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((starValue) => (
                <button
                  key={starValue}
                  type="button"
                  onClick={() => setRating(starValue)}
                  aria-label={`Rate ${starValue} out of 5 stars`}
                  className="min-h-[44px] min-w-[40px] flex items-center justify-center rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <Star
                    className={`w-5 h-5 ${
                      starValue <= rating
                        ? 'fill-amber-500 text-amber-500'
                        : 'text-zinc-300 dark:text-zinc-600'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="font-mono-nums text-xs text-zinc-500 dark:text-zinc-400 ml-1">
              {rating}/5
            </span>
          </div>

          <div>
            <label htmlFor="recipe-feedback-input" className="sr-only">
              {t.recipeFeedback}
            </label>
            <textarea
              id="recipe-feedback-input"
              rows={3}
              maxLength={600}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder={user ? t.feedbackPlaceholderUser : t.feedbackPlaceholderGuest}
              className="w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-600"
            />
          </div>

          {feedbackError && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">{feedbackError}</p>
          )}
          {feedbackSuccess && (
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
              {t.feedbackSaved}
            </p>
          )}

          <div className="flex items-center justify-between gap-3">
            <span className="font-mono-nums text-xs text-zinc-400">
              {comment.length}/600
            </span>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>{user ? (submitting ? t.saving : t.submitFeedback) : t.signInAndSubmit}</span>
            </button>
          </div>
        </form>

        {/* Community Feedback List */}
        <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
          <h3 className="text-xs font-semibold tracking-wide text-zinc-500 dark:text-zinc-400">
            {formatT(t.recentNotes, { count: feedbackList.length })}
          </h3>

          {loadingFeedback ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">{t.loadingFeedback}</p>
          ) : feedbackList.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {formatT(t.noFeedbackYet, { title: recipe.title })}
            </p>
          ) : (
            <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {feedbackList.map((item) => (
                <li key={item.id} className="py-3 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.authorName}
                    </span>
                    <span className="font-mono-nums text-xs text-amber-600 dark:text-amber-400 font-medium">
                      {item.rating}/5 ★
                    </span>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {item.comment}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
