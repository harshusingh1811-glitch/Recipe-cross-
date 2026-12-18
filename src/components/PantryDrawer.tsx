import React, { useMemo, useState } from 'react';
import { Check, ChefHat, RotateCcw, Search, X } from 'lucide-react';
import { PANTRY_CATEGORIES, RECIPES } from '../data/recipes';
import { formatT, TRANSLATIONS, translateCountry } from '../i18n/translations';
import type { AppLanguage, DietaryFilter, Recipe } from '../types';
import { DietIndicator } from './RecipeCard';

interface PantryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language?: AppLanguage;
  selectedPantry: string[];
  onTogglePantryItem: (key: string) => void;
  onClearPantry: () => void;
  onSelectRecipe: (recipe: Recipe) => void;
}

export const PantryDrawer: React.FC<PantryDrawerProps> = ({
  isOpen,
  onClose,
  language = 'en',
  selectedPantry,
  onTogglePantryItem,
  onClearPantry,
  onSelectRecipe,
}) => {
  const t = TRANSLATIONS[language];
  const [searchTerm, setSearchTerm] = useState('');
  const [dietFilter, setDietFilter] = useState<DietaryFilter>('all');
  const [visibleLimit, setVisibleLimit] = useState(24);

  const selectedSet = useMemo(() => new Set(selectedPantry), [selectedPantry]);

  const filteredCategories = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return PANTRY_CATEGORIES;
    return PANTRY_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter((item) => item.label.toLowerCase().includes(q)),
    })).filter((cat) => cat.items.length > 0);
  }, [searchTerm]);

  const matchedRecipes = useMemo(() => {
    if (selectedSet.size === 0) return [];
    return RECIPES.filter((r) => dietFilter === 'all' || r.diet === dietFilter)
      .map((recipe) => {
        const total = recipe.ingredients.length;
        const matched = recipe.ingredients.filter((ing) => selectedSet.has(ing.pantryKey));
        const missing = recipe.ingredients.filter((ing) => !selectedSet.has(ing.pantryKey));
        const ratio = total > 0 ? matched.length / total : 0;
        return {
          recipe,
          matchedCount: matched.length,
          totalCount: total,
          missingNames: missing.map((m) => m.name),
          ratio,
        };
      })
      .filter((entry) => entry.matchedCount > 0)
      .sort((a, b) => b.ratio - a.ratio || b.matchedCount - a.matchedCount);
  }, [selectedSet, dietFilter]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close kitchen pantry drawer"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />

      <aside
        aria-label="Kitchen Pantry Drawer"
        className="relative z-10 w-full max-w-lg bg-white dark:bg-zinc-900 border-l border-zinc-200 dark:border-zinc-800 h-full flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <ChefHat className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50 truncate">
                {t.pantryTitle}
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {t.pantrySubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Search & Reset */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.pantrySearchPlaceholder}
                className="w-full h-11 pl-10 pr-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-600"
              />
            </div>

            {selectedPantry.length > 0 && (
              <button
                type="button"
                onClick={onClearPantry}
                className="min-h-[44px] px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{formatT(t.clear, { count: selectedPantry.length })}</span>
              </button>
            )}
          </div>

          {/* Ingredient Categories */}
          <div className="space-y-5">
            {filteredCategories.map((cat) => (
              <div key={cat.category} className="space-y-2.5">
                <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                  {cat.category}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {cat.items.map((item) => {
                    const active = selectedSet.has(item.key);
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => onTogglePantryItem(item.key)}
                        className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-orange-600 border-orange-600 text-white'
                            : 'bg-zinc-50 dark:bg-zinc-800/70 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-zinc-600'
                        }`}
                      >
                        {active && <Check className="w-3.5 h-3.5" />}
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Matched Recipes */}
          <div className="pt-5 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  {t.dishesYouCanMake}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {selectedPantry.length === 0
                    ? t.pantryEmptyHint
                    : formatT(t.recipesMatchKitchen, { count: matchedRecipes.length })}
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800">
                {(['all', 'veg', 'non-veg'] as DietaryFilter[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDietFilter(mode)}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                      dietFilter === mode
                        ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {mode === 'all' ? t.dietAll : mode === 'veg' ? t.vegLabel : t.nonVegLabel}
                  </button>
                ))}
              </div>
            </div>

            {matchedRecipes.length > 0 && (
              <div className="space-y-3">
                <ul className="space-y-2.5">
                  {matchedRecipes
                    .slice(0, visibleLimit)
                    .map(({ recipe, matchedCount, totalCount, missingNames }) => {
                      const isReady = missingNames.length === 0;
                      return (
                        <li key={recipe.id}>
                          <button
                            type="button"
                            onClick={() => {
                              onSelectRecipe(recipe);
                              onClose();
                            }}
                            className="w-full p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-950/60 hover:border-orange-400 dark:hover:border-orange-600 text-left transition-colors space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                                {recipe.title}
                              </span>
                              <span
                                className={`font-mono-nums text-xs font-semibold shrink-0 ${
                                  isReady
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-orange-600 dark:text-orange-400'
                                }`}
                              >
                                {formatT(t.readyRatio, {
                                  matched: matchedCount,
                                  total: totalCount,
                                })}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                              <DietIndicator diet={recipe.diet} language={language} />
                              <span aria-hidden="true">·</span>
                              <span>{translateCountry(recipe.country, language)}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono-nums">
                                {recipe.prepMinutes + recipe.cookMinutes} {t.minShort}
                              </span>
                            </div>

                            {missingNames.length > 0 ? (
                              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                                {t.missingPrefix} {missingNames.slice(0, 3).join(', ')}
                                {missingNames.length > 3
                                  ? ` ${formatT(t.moreSuffix, { count: missingNames.length - 3 })}`
                                  : ''}
                              </p>
                            ) : (
                              <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                                {t.everyIngredientReady}
                              </p>
                            )}
                          </button>
                        </li>
                      );
                    })}
                </ul>

                {matchedRecipes.length > visibleLimit && (
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + 24)}
                    className="w-full min-h-[44px] rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    {formatT(t.showMoreMatches, {
                      remaining: matchedRecipes.length - visibleLimit,
                    })}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
};
