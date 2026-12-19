import React, { useEffect, useState } from 'react';
import { resolveDishPhotoUrl } from '../data/dishPhotos';
import type { Recipe } from '../types';

interface DishVisualProps {
  recipe: Recipe;
  className?: string;
  priority?: boolean;
}

const ARTWORK_BACKGROUNDS: Record<Recipe['artworkVariant'], string> = {
  curry: 'from-amber-950/90 via-orange-900/80 to-stone-900',
  noodles: 'from-rose-950/90 via-orange-900/80 to-zinc-900',
  bread: 'from-amber-900/90 via-yellow-900/75 to-stone-900',
  aubergine: 'from-emerald-950/90 via-teal-900/75 to-zinc-900',
  rice: 'from-red-950/90 via-orange-900/80 to-stone-900',
  pasta: 'from-yellow-950/90 via-amber-900/80 to-zinc-900',
  tacos: 'from-orange-950/90 via-red-900/80 to-stone-900',
  soup: 'from-sky-950/90 via-slate-900/85 to-zinc-950',
  tagine: 'from-amber-950/90 via-amber-800/80 to-stone-900',
  dip: 'from-rose-950/90 via-red-900/80 to-zinc-900',
  dumpling: 'from-red-950/90 via-rose-900/75 to-zinc-900',
  roast: 'from-stone-900 via-amber-950/85 to-zinc-950',
};

function PlateIllustration({ variant }: { variant: Recipe['artworkVariant'] }) {
  return (
    <svg
      viewBox="0 0 240 180"
      className="w-full h-full opacity-90"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`plate-${variant}`} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.16)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
        </radialGradient>
      </defs>
      {/* Table cloth texture lines */}
      <line x1="16" y1="24" x2="224" y2="24" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
      <line x1="16" y1="156" x2="224" y2="156" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />

      {/* Ceramic Outer Plate */}
      <circle cx="120" cy="90" r="62" fill={`url(#plate-${variant})`} stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
      <circle cx="120" cy="90" r="48" fill="rgba(0,0,0,0.25)" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />

      {variant === 'pasta' && (
        <g stroke="#FBBF24" strokeWidth="2.5" fill="none" strokeLinecap="round">
          <path d="M88 88 C95 66, 145 66, 152 88 C158 108, 86 112, 92 92 C98 76, 142 78, 140 94 C138 106, 102 104, 108 90" />
          <circle cx="105" cy="82" r="2" fill="#18181B" stroke="none" />
          <circle cx="132" cy="96" r="2" fill="#18181B" stroke="none" />
          <circle cx="118" cy="102" r="2" fill="#18181B" stroke="none" />
        </g>
      )}

      {variant === 'noodles' && (
        <g>
          <path d="M86 92 Q120 62 154 92" stroke="#FCD34D" strokeWidth="3" fill="none" />
          <path d="M88 100 Q120 72 152 100" stroke="#FBBF24" strokeWidth="2.5" fill="none" />
          <path d="M94 108 Q120 82 146 108" stroke="#F59E0B" strokeWidth="2.5" fill="none" />
          <line x1="138" y1="44" x2="178" y2="76" stroke="rgba(255,255,255,0.55)" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="145" y1="40" x2="184" y2="72" stroke="rgba(255,255,255,0.4)" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {variant === 'aubergine' && (
        <g>
          <ellipse cx="120" cy="90" rx="34" ry="18" transform="rotate(-18 120 90)" fill="#581C87" stroke="#A855F7" strokeWidth="1.2" />
          <ellipse cx="120" cy="90" rx="25" ry="10" transform="rotate(-18 120 90)" fill="#F97316" opacity="0.85" />
          <circle cx="114" cy="88" r="4" fill="#DC2626" />
          <circle cx="128" cy="86" r="3.5" fill="#16A34A" />
        </g>
      )}

      {variant === 'rice' && (
        <g>
          <circle cx="120" cy="90" r="38" fill="#FEF3C7" opacity="0.9" />
          <path d="M120 90 L120 52 A38 38 0 0 1 154 74 Z" fill="#15803D" opacity="0.85" />
          <path d="M120 90 L154 74 A38 38 0 0 1 146 118 Z" fill="#D97706" opacity="0.85" />
          <path d="M120 90 L90 112 A38 38 0 0 1 120 52 Z" fill="#EA580C" opacity="0.8" />
          <circle cx="120" cy="90" r="10" fill="#DC2626" />
        </g>
      )}

      {variant === 'dip' && (
        <g>
          <circle cx="120" cy="90" r="36" fill="#DC2626" opacity="0.9" />
          <path d="M98 90 C105 74, 135 74, 142 90 C134 104, 108 104, 114 90" stroke="#FDE047" strokeWidth="2.5" fill="none" opacity="0.7" />
          <circle cx="120" cy="90" r="5" fill="#FDE047" />
        </g>
      )}

      {(variant === 'curry' || variant === 'tagine' || variant === 'soup') && (
        <g>
          <circle cx="120" cy="90" r="38" fill="#EA580C" opacity="0.75" />
          <circle cx="108" cy="84" r="7" fill="#FEF3C7" opacity="0.85" />
          <circle cx="130" cy="96" r="8" fill="#FDBA74" opacity="0.85" />
          <circle cx="124" cy="78" r="5" fill="#16A34A" opacity="0.9" />
          <path d="M102 96 Q120 112 138 96" stroke="#FFFBEB" strokeWidth="2" fill="none" opacity="0.65" />
        </g>
      )}

      {(variant === 'roast' || variant === 'bread' || variant === 'dumpling' || variant === 'tacos') && (
        <g>
          <circle cx="104" cy="88" r="16" fill="#D97706" stroke="#FDE68A" strokeWidth="1.2" />
          <circle cx="134" cy="84" r="15" fill="#B45309" stroke="#FDE68A" strokeWidth="1.2" />
          <circle cx="120" cy="105" r="15" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.2" />
          <circle cx="118" cy="88" r="4" fill="#16A34A" />
        </g>
      )}
    </svg>
  );
}

export const DishVisual: React.FC<DishVisualProps> = ({ recipe, className = '', priority = false }) => {
  const [fallbackStage, setFallbackStage] = useState<0 | 1 | 2>(0);
  const bgGradient = ARTWORK_BACKGROUNDS[recipe.artworkVariant];
  const localFallbackUrl = resolveDishPhotoUrl(recipe.artworkVariant, recipe.diet);
  const primaryPhotoUrl = recipe.imageUrl || localFallbackUrl;
  const activeUrl = fallbackStage === 0 ? primaryPhotoUrl : fallbackStage === 1 ? localFallbackUrl : '';

  useEffect(() => {
    setFallbackStage(0);
  }, [primaryPhotoUrl]);

  if (activeUrl && fallbackStage < 2) {
    return (
      <div className={`relative overflow-hidden bg-zinc-900 ${className}`}>
        <img
          src={activeUrl}
          alt={recipe.title}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => {
            if (fallbackStage === 0 && primaryPhotoUrl !== localFallbackUrl) {
              setFallbackStage(1);
            } else {
              setFallbackStage(2);
            }
          }}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${bgGradient} flex items-center justify-center ${className}`}
    >
      <PlateIllustration variant={recipe.artworkVariant} />
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] text-white/75 font-medium tracking-wide">
        <span className="truncate">{recipe.nativeName}</span>
        <span className="shrink-0 ml-2">{recipe.country}</span>
      </div>
    </div>
  );
};
