import React from 'react';
import { Globe, Shuffle } from 'lucide-react';
import { ALL_COUNTRIES } from '../data/recipes';
import { TRANSLATIONS, translateCountry } from '../i18n/translations';
import type { AppLanguage, DietaryFilter } from '../types';

interface GlobalFilterBarProps {
  language?: AppLanguage;
  selectedCountry: string;
  onSelectCountry: (country: string) => void;
  dietaryFilter: DietaryFilter;
  onChangeDietaryFilter: (filter: DietaryFilter) => void;
  onSurpriseMe: () => void;
  countryCount?: number;
  className?: string;
}

const FEATURED_COUNTRIES = [
  'India',
  'Italy',
  'Japan',
  'Thailand',
  'Mexico',
  'Turkey',
  'Korea',
  'France',
  'Lebanon',
  'Morocco',
];

export const GlobalFilterBar: React.FC<GlobalFilterBarProps> = ({
  language = 'en',
  selectedCountry,
  onSelectCountry,
  dietaryFilter,
  onChangeDietaryFilter,
  onSurpriseMe,
  className = '',
}) => {
  const t = TRANSLATIONS[language];
  const quickCountries = Array.from(
    new Set([
      ...FEATURED_COUNTRIES.filter((c) => ALL_COUNTRIES.includes(c)),
      ...(selectedCountry !== 'All' ? [selectedCountry] : []),
    ]),
  );

  return (
    <section
      aria-label={t.countryLabel}
      className={`rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3.5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Prominent Country Dropdown */}
        <div className="flex items-center gap-2.5 flex-1 min-w-[210px]">
          <label
            htmlFor="global-country-select"
            className="text-xs font-semibold text-zinc-600 dark:text-zinc-300 whitespace-nowrap shrink-0"
          >
            {t.countryLabel}
          </label>
          <div className="relative flex-1 max-w-xs">
            <Globe className="w-4 h-4 text-orange-600 dark:text-orange-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="global-country-select"
              value={selectedCountry}
              onChange={(e) => onSelectCountry(e.target.value)}
              className="w-full h-11 pl-9 pr-8 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-orange-600"
            >
              <option value="All">
                {t.allCountries} ({ALL_COUNTRIES.length})
              </option>
              {ALL_COUNTRIES.map((country) => (
                <option key={country} value={country}>
                  {translateCountry(country, language)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Veg / Non-Veg + Chef's Pick Surprise */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800">
            {(['all', 'veg', 'non-veg'] as DietaryFilter[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onChangeDietaryFilter(mode)}
                className={`min-h-[38px] px-3 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  dietaryFilter === mode
                    ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-50 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {mode === 'all' ? t.dietAll : mode === 'veg' ? t.dietVeg : t.dietNonVeg}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onSurpriseMe}
            className="min-h-[44px] px-3.5 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 hover:border-orange-500 text-xs font-medium text-zinc-800 dark:text-zinc-100 inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5 text-orange-600 dark:text-orange-400" />
            <span>{t.chefsPick}</span>
          </button>
        </div>
      </div>

      {/* Scrollable Quick Country Buttons (All vs Special Countries right upfront) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-0.5">
        <button
          type="button"
          onClick={() => onSelectCountry('All')}
          className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
            selectedCountry === 'All'
              ? 'bg-orange-600 text-white border-orange-600'
              : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
          }`}
        >
          {t.allCountries}
        </button>

        {quickCountries.map((country) => (
          <button
            key={country}
            type="button"
            onClick={() => onSelectCountry(country)}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              selectedCountry === country
                ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400'
            }`}
          >
            {translateCountry(country, language)}
          </button>
        ))}
      </div>
    </section>
  );
};
