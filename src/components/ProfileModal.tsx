import React, { useState } from 'react';
import { Bookmark, ChevronRight, Heart, LogIn, LogOut, User as UserIcon, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import { RECIPE_BY_ID } from '../data/recipes';
import { formatT, TRANSLATIONS, translateCountry } from '../i18n/translations';
import type { AppLanguage, Recipe } from '../types';
import { DietIndicator } from './RecipeCard';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: AppLanguage;
  user: User | null;
  favoriteRecipeIds: string[];
  likedRecipeIds: string[];
  pantryCount: number;
  onSignIn: () => void;
  onSignOut: () => void;
  onSelectRecipe: (recipe: Recipe) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  language = 'en',
  user,
  favoriteRecipeIds,
  likedRecipeIds,
  pantryCount,
  onSignIn,
  onSignOut,
  onSelectRecipe,
}) => {
  const [activeList, setActiveList] = useState<'favorites' | 'likes'>('favorites');

  if (!isOpen) return null;

  const t = TRANSLATIONS[language];
  const favoriteRecipes = favoriteRecipeIds
    .map((id) => RECIPE_BY_ID.get(id))
    .filter((r): r is Recipe => Boolean(r));
  const likedRecipes = likedRecipeIds
    .map((id) => RECIPE_BY_ID.get(id))
    .filter((r): r is Recipe => Boolean(r));
  const shownRecipes = activeList === 'favorites' ? favoriteRecipes : likedRecipes;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button
        type="button"
        aria-label="Close profile dialog"
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.profileTitle}
        className="relative z-10 w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 max-h-[88vh] flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="w-10 h-1.5 bg-zinc-300 dark:bg-zinc-700 rounded-full mx-auto mt-3 sm:hidden" />

        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50">
            {t.profileTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Identity Card */}
          <div className="flex items-center gap-4">
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName || 'Profile avatar'}
                referrerPolicy="no-referrer"
                className="w-14 h-14 rounded-full object-cover border border-zinc-200 dark:border-zinc-700"
              />
            ) : (
              <div className="w-14 h-14 rounded-full bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 flex items-center justify-center border border-orange-200 dark:border-orange-800">
                <UserIcon className="w-6 h-6" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {user ? user.displayName || t.homeChef : t.guestCook}
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                {user ? user.email : t.signInProfileHint}
              </p>
            </div>
          </div>

          {user ? (
            <button
              type="button"
              onClick={onSignOut}
              className="w-full min-h-[44px] px-4 rounded-xl border border-zinc-200 dark:border-zinc-700 text-sm font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 inline-flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>{t.signOut}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="w-full min-h-[44px] px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>{t.signInGoogle}</span>
            </button>
          )}

          {/* Stats Row */}
          <div className="grid grid-cols-3 gap-3 py-3 border-y border-zinc-100 dark:border-zinc-800 text-center">
            <div>
              <p className="font-mono-nums text-xl font-bold text-zinc-900 dark:text-zinc-50">
                {favoriteRecipeIds.length}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.savedStat}</p>
            </div>
            <div>
              <p className="font-mono-nums text-xl font-bold text-zinc-900 dark:text-zinc-50">
                {likedRecipeIds.length}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.likedStat}</p>
            </div>
            <div>
              <p className="font-mono-nums text-xl font-bold text-zinc-900 dark:text-zinc-50">
                {pantryCount}
              </p>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">{t.pantryStat}</p>
            </div>
          </div>

          {/* Saved Favorites vs Liked Toggle */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800">
              <button
                type="button"
                onClick={() => setActiveList('favorites')}
                className={`min-h-[40px] rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                  activeList === 'favorites'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>{formatT(t.favoritesTab, { count: favoriteRecipes.length })}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveList('likes')}
                className={`min-h-[40px] rounded-lg text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
                  activeList === 'likes'
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span>{formatT(t.likedTab, { count: likedRecipes.length })}</span>
              </button>
            </div>

            {shownRecipes.length === 0 ? (
              <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-6">
                {activeList === 'favorites'
                  ? t.noFavoritesProfileHint
                  : t.noLikesProfileHint}
              </p>
            ) : (
              <ul className="divide-y divide-zinc-100 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
                {shownRecipes.map((recipe) => (
                  <li key={recipe.id}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectRecipe(recipe);
                        onClose();
                      }}
                      className="w-full min-h-[56px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800/60 transition-colors"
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
          </div>
        </div>
      </div>
    </div>
  );
};
