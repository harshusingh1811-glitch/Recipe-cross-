export type TabSection = 'home' | 'recipes' | 'special';
export type DietaryType = 'veg' | 'non-veg';
export type DietaryFilter = 'all' | 'veg' | 'non-veg';
export type AppLanguage = 'en' | 'hi' | 'hinglish' | 'es' | 'fr';

export interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  pantryKey: string;
  note?: string;
}

export interface RecipeStep {
  title: string;
  instruction: string;
  tip?: string;
  durationMinutes?: number;
}

export interface Recipe {
  id: string;
  title: string;
  nativeName: string;
  country: string;
  region: string;
  diet: DietaryType;
  isSpecial: boolean;
  specialTagline?: string;
  originStory: string;
  description: string;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Chef';
  calories: number;
  imageUrl?: string;
  artworkVariant:
    | 'curry'
    | 'noodles'
    | 'bread'
    | 'aubergine'
    | 'rice'
    | 'pasta'
    | 'tacos'
    | 'soup'
    | 'tagine'
    | 'dip'
    | 'dumpling'
    | 'roast';
  accentTone: string;
  ingredients: Ingredient[];
  steps: RecipeStep[];
  isCommunity?: boolean;
  submittedBy?: string;
}

export type RecipeSubmissionStatus = 'pending' | 'approved' | 'rejected';

export interface RecipeSubmission {
  id: string;
  title: string;
  nativeName: string;
  country: string;
  diet: DietaryType;
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Chef';
  description: string;
  ingredientsText: string;
  stepsText: string;
  imageUrl: string;
  authorUid: string;
  authorName: string;
  status: RecipeSubmissionStatus;
  reviewNote: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface RecipeFeedbackItem {
  id: string;
  recipeId: string;
  authorUid: string;
  authorName: string;
  rating: number;
  liked: boolean;
  comment: string;
  createdAtMs: number;
}

export interface UserProfileState {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  darkMode: boolean;
  dietaryFilter: DietaryFilter;
  favoriteRecipeIds: string[];
  likedRecipeIds: string[];
  pantryIngredients: string[];
}
