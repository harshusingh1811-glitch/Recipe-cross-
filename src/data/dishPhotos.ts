import type { DietaryType, Recipe } from '../types';

export const DISH_PHOTOS = {
  heroFeast: '/src/assets/images/hero_global_feast_1797565757747.jpg',
  aubergine: '/src/assets/images/special_imam_bayildi_1797565758616.jpg',
  bread: '/src/assets/images/special_khachapuri_1797565757713.jpg',
  khaoSoi: '/src/assets/images/special_khao_soi_1797565758197.jpg',
  vegCurry: '/src/assets/images/recipe_paneer_makhani_1797565757968.jpg',
  meatCurry: '/src/assets/images/recipe_rendang_beef_1797565757947.jpg',
  pasta: '/src/assets/images/dish_artisan_pasta_1797566786534.jpg',
  tacos: '/src/assets/images/dish_crispy_tacos_1797566786690.jpg',
  rice: '/src/assets/images/dish_biryani_rice_1797566787819.jpg',
  soup: '/src/assets/images/dish_herb_soup_1797566787923.jpg',
  grill: '/src/assets/images/dish_grilled_skewers_1797566787170.jpg',
  dumplingsDip: '/src/assets/images/dish_dumplings_dip_1797566788763.jpg',
} as const;

export function resolveDishPhotoUrl(
  variant: Recipe['artworkVariant'],
  diet: DietaryType,
): string {
  switch (variant) {
    case 'pasta':
      return DISH_PHOTOS.pasta;
    case 'tacos':
      return DISH_PHOTOS.tacos;
    case 'rice':
      return DISH_PHOTOS.rice;
    case 'noodles':
      return diet === 'non-veg' ? DISH_PHOTOS.khaoSoi : DISH_PHOTOS.soup;
    case 'soup':
      return DISH_PHOTOS.soup;
    case 'aubergine':
      return DISH_PHOTOS.aubergine;
    case 'bread':
      return DISH_PHOTOS.bread;
    case 'roast':
      return DISH_PHOTOS.grill;
    case 'dumpling':
    case 'dip':
      return DISH_PHOTOS.dumplingsDip;
    case 'tagine':
    case 'curry':
    default:
      return diet === 'veg' ? DISH_PHOTOS.vegCurry : DISH_PHOTOS.meatCurry;
  }
}
