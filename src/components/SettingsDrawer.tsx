import React from 'react';
import {
  Bookmark,
  ChevronRight,
  Heart,
  Languages,
  LogIn,
  LogOut,
  Moon,
  PlusCircle,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { RECIPE_BY_ID } from '../data/recipes';
import {
  formatT,
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  translateCountry,
} from '../i18n/translations';
import type { AppLanguage, DietaryFilter, Recipe } from '../types';
import { DietIndicator } from './RecipeCard';

interface SettingsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  dietaryFilter: DietaryFilter;
  onChangeDietaryFilter: (filter: DietaryFilter) => void;
  likedRecipeIds: string[];
  favoriteRecipeIds: string[];
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onSelectRecipe: (recipe: Recipe) => void;
  onOpenShareDish?: (tab: 'submit' | 'mine' | 'admin') => void;
  isAdmin?: boolean;
  pendingSubmissionsCount?: number;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  isOpen,
  onClose,
  language,
  onChangeLanguage,
  darkMode,
  onToggleDarkMode,
  dietaryFilter,
  onChangeDietaryFilter,
  likedRecipeIds,
  favoriteRecipeIds,
  user,
  onSignIn,
  onSignOut,
  onSelectRecipe,
  onOpenShareDish,
  isAdmin = false,
  pendingSubmissionsCount = 0,
}) => {
  if (!isOpen) return null;

  const t = TRANSLATIONS[language];
  const likedRecipes = likedRecipeIds
    .map((id) => RECIPE_BY_ID.get(id))
    .filter((r): r is Recipe => Boolean(r));
  const favoriteRecipes = favoriteRecipeIds
    .map((id) => RECIPE_BY_ID.get(id))
    .filter((r): r is Recipe => Boolean(r));

  return (
    <div className="fixed inset-0 z-50 flex justify-start">
      <button
        type="button"
        aria-label={t.openMenuAria}
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
      />

      <aside
        aria-label={t.settingsTitle}
        className="relative z-10 w-full max-w-sm bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 h-full flex flex-col shadow-2xl"
      >
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {t.settingsTitle}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {t.settingsSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-7">
          {/* Language Setting */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
              <span>{t.languageHeading}</span>
            </h3>
            <div className="flex flex-wrap gap-2">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => onChangeLanguage(opt.code)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-orange-600 border-orange-600 text-white'
                        : 'bg-zinc-50 dark:bg-zinc-950 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-200 hover:border-orange-500'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Community Dish Submissions */}
          {onOpenShareDish && (
            <section className="space-y-2.5">
              <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                Community Recipes
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenShareDish('submit');
                }}
                className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-orange-200 dark:border-orange-900/60 bg-orange-50/80 dark:bg-orange-950/30 hover:border-orange-500 flex items-center justify-between gap-2 text-sm font-semibold text-orange-700 dark:text-orange-300 transition-colors"
              >
                <span className="inline-flex items-center gap-2">
                  <PlusCircle className="w-4 h-4" />
                  <span>Share a Missing Dish</span>
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenShareDish('admin');
                  }}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 hover:border-emerald-500 flex items-center justify-between gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100 transition-colors"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Review User Dishes</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    {pendingSubmissionsCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-white">
                        {pendingSubmissionsCount}
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </span>
                </button>
              )}
            </section>
          )}

          {/* Dark Mode Setting */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {t.displayTheme}
            </h3>
            <button
              type="button"
              onClick={onToggleDarkMode}
              className="w-full min-h-[52px] px-4 py-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 flex items-center justify-between gap-3 hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
            >
              <span className="inline-flex items-center gap-2.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {darkMode ? (
                  <Moon className="w-4 h-4 text-orange-400" />
                ) : (
                  <Sun className="w-4 h-4 text-orange-600" />
                )}
                <span>{darkMode ? t.darkModeOn : t.lightModeOn}</span>
              </span>
              <span
                aria-hidden="true"
                className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                  darkMode ? 'bg-orange-600 justify-end' : 'bg-zinc-300 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
              </span>
            </button>
          </section>

          {/* Dietary Filter Setting */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
              {t.defaultDietFilter}
            </h3>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800">
              {(['all', 'veg', 'non-veg'] as DietaryFilter[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => onChangeDietaryFilter(mode)}
                  className={`min-h-[40px] px-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    dietaryFilter === mode
                      ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
                      : 'text-zinc-600 dark:text-zinc-400'
                  }`}
                >
                  {mode === 'all' ? t.dietAll : mode === 'veg' ? t.dietVeg : t.dietNonVeg}
                </button>
              ))}
            </div>
          </section>

          {/* Liked Recipes ("Jo Acha Laga") */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>{formatT(t.whatYouLiked, { count: likedRecipes.length })}</span>
              </h3>
            </div>

            {likedRecipes.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400 py-2">
                {t.noLikedYet}
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
                {likedRecipes.map((recipe) => (
                  <li key={recipe.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectRecipe(recipe);
                        onClose();
                      }}
                      className="w-full min-h-[56px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                          {recipe.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                          <DietIndicator diet={recipe.diet} language={language} />
                          <span aria-hidden="true">·</span>
                          <span>{translateCountry(recipe.country, language)}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Saved Favorites Shortcut */}
          <section className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 inline-flex items-center gap-1.5">
              <Bookmark className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
              <span>{formatT(t.savedFavoritesHeading, { count: favoriteRecipes.length })}</span>
            </h3>

            {favoriteRecipes.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400 py-1">
                {t.noFavoritesYet}
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
                {favoriteRecipes.map((recipe) => (
                  <li key={recipe.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectRecipe(recipe);
                        onClose();
                      }}
                      className="w-full min-h-[52px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors"
                    >
                      <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">
                        {recipe.title}
                      </span>
                      <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Account Footer */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950">
          {user ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {user.displayName || t.signedIn}
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                  {t.syncedToCloud}
                </p>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                className="min-h-[44px] px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{t.signOut}</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full min-h-[44px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.signInToSync}</span>
            </button>
          )}
        </div>
      </aside>
    </div>
  );
};
