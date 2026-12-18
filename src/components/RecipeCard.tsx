import React from 'react';
import { Bookmark, Heart } from 'lucide-react';
import {
  formatT,
  TRANSLATIONS,
  translateCountry,
  translateDifficulty,
} from '../i18n/translations';
import type { AppLanguage, Recipe } from '../types';
import { DishVisual } from './DishVisual';

interface RecipeCardProps {
  recipe: Recipe;
  language?: AppLanguage;
  isFavorite: boolean;
  isLiked: boolean;
  onToggleFavorite: (recipeId: string) => void;
  onSelect: (recipe: Recipe) => void;
  showSpecialStory?: boolean;
  pantryMatchCount?: number;
}

export const DietIndicator: React.FC<{ diet: Recipe['diet']; language?: AppLanguage }> = ({
  diet,
  language = 'en',
}) => {
  const isVeg = diet === 'veg';
  const t = TRANSLATIONS[language];
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-300">
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border ${
          isVeg
            ? 'border-emerald-700 dark:border-emerald-400'
            : 'border-red-700 dark:border-red-400'
        }`}
      >
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            isVeg ? 'bg-emerald-700 dark:bg-emerald-400' : 'bg-red-700 dark:bg-red-400'
          }`}
        />
      </span>
      <span>{isVeg ? t.vegLabel : t.nonVegLabel}</span>
    </span>
  );
};

export const RecipeCard: React.FC<RecipeCardProps> = ({
  recipe,
  language = 'en',
  isFavorite,
  isLiked,
  onToggleFavorite,
  onSelect,
  showSpecialStory = false,
  pantryMatchCount,
}) => {
  const totalTime = recipe.prepMinutes + recipe.cookMinutes;
  const t = TRANSLATIONS[language];

  return (
    <article className="group flex flex-col rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden transition-colors hover:border-zinc-300 dark:hover:border-zinc-700">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(recipe)}
          className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
          aria-label={`Open recipe for ${recipe.title}`}
        >
          <DishVisual recipe={recipe} className="w-full h-full" />
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(recipe.id);
          }}
          aria-label={isFavorite ? `Remove ${recipe.title} from favorites` : `Save ${recipe.title} to favorites`}
          className="absolute top-2.5 right-2.5 min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md text-zinc-800 dark:text-zinc-100 border border-zinc-200/60 dark:border-zinc-700/60 hover:scale-105 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
        >
          <Bookmark
            className={`w-4 h-4 ${
              isFavorite ? 'fill-orange-600 text-orange-600 dark:fill-orange-400 dark:text-orange-400' : ''
            }`}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSelect(recipe)}
        className="flex-1 flex flex-col justify-between p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-orange-600"
      >
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500 dark:text-zinc-400">
            <DietIndicator diet={recipe.diet} language={language} />
            <span aria-hidden="true">·</span>
            <span>{translateCountry(recipe.country, language)}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-nums">
              {totalTime} {t.minShort}
            </span>
          </div>

          <h3 className="font-display text-lg font-semibold leading-snug text-zinc-900 dark:text-zinc-100 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
            {recipe.title}
          </h3>

          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400 truncate">
            {recipe.nativeName}
          </p>

          <p className="text-sm text-zinc-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
            {showSpecialStory && recipe.specialTagline ? recipe.specialTagline : recipe.description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">
            {pantryMatchCount !== undefined
              ? formatT(t.pantryMatchCount, {
                  matched: pantryMatchCount,
                  total: recipe.ingredients.length,
                })
              : formatT(t.ingredientsCount, { count: recipe.ingredients.length })}
          </span>
          <span className="inline-flex items-center gap-1">
            {isLiked && (
              <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600 dark:fill-rose-400 dark:text-rose-400" />
            )}
            <span>{translateDifficulty(recipe.difficulty, language)}</span>
          </span>
        </div>
      </button>
    </article>
  );
};
