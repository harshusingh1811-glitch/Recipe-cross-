import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  ChefHat,
  Home,
  Languages,
  Menu,
  Mic,
  PlusCircle,
  Search,
  User as UserIcon,
  X,
} from 'lucide-react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutUser,
  testConnection,
} from './firebase';
import { ALL_COUNTRIES, HERO_BANNER_IMAGE, RECIPE_BY_ID, RECIPES } from './data/recipes';
import {
  formatT,
  LANGUAGE_OPTIONS,
  TRANSLATIONS,
  translateCountry,
} from './i18n/translations';
import type { AppLanguage, DietaryFilter, Recipe, TabSection } from './types';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetailView } from './components/RecipeDetailView';
import { PantryDrawer } from './components/PantryDrawer';
import { SettingsDrawer } from './components/SettingsDrawer';
import { ProfileModal } from './components/ProfileModal';
import { GlobalFilterBar } from './components/GlobalFilterBar';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import {
  isAdminUser,
  ShareDishModal,
  submissionToRecipe,
} from './components/ShareDishModal';

const LOCAL_STORAGE_KEY = 'recipe_cross_prefs_v1';
const LEGACY_LOCAL_STORAGE_KEY = 'zayka_atlas_prefs_v1';

const VALID_LANGUAGES: AppLanguage[] = ['en', 'hi', 'hinglish', 'es', 'fr'];

function parseLanguage(val: unknown): AppLanguage {
  return typeof val === 'string' && VALID_LANGUAGES.includes(val as AppLanguage)
    ? (val as AppLanguage)
    : 'en';
}

interface LocalPrefs {
  darkMode: boolean;
  dietaryFilter: DietaryFilter;
  language: AppLanguage;
  favoriteRecipeIds: string[];
  likedRecipeIds: string[];
  pantryIngredients: string[];
}

function readLocalPrefs(): LocalPrefs {
  try {
    const raw =
      localStorage.getItem(LOCAL_STORAGE_KEY) || localStorage.getItem(LEGACY_LOCAL_STORAGE_KEY);
    if (!raw) {
      return {
        darkMode: false,
        dietaryFilter: 'all',
        language: 'en',
        favoriteRecipeIds: [],
        likedRecipeIds: [],
        pantryIngredients: [],
      };
    }
    const parsed = JSON.parse(raw);
    return {
      darkMode: Boolean(parsed.darkMode),
      dietaryFilter:
        parsed.dietaryFilter === 'veg' || parsed.dietaryFilter === 'non-veg'
          ? parsed.dietaryFilter
          : 'all',
      language: parseLanguage(parsed.language),
      favoriteRecipeIds: Array.isArray(parsed.favoriteRecipeIds)
        ? parsed.favoriteRecipeIds.slice(0, 100)
        : [],
      likedRecipeIds: Array.isArray(parsed.likedRecipeIds)
        ? parsed.likedRecipeIds.slice(0, 100)
        : [],
      pantryIngredients: Array.isArray(parsed.pantryIngredients)
        ? parsed.pantryIngredients.slice(0, 60)
        : [],
    };
  } catch {
    return {
      darkMode: false,
      dietaryFilter: 'all',
      language: 'en',
      favoriteRecipeIds: [],
      likedRecipeIds: [],
      pantryIngredients: [],
    };
  }
}

export default function App() {
  const initialPrefs = useMemo(() => readLocalPrefs(), []);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [activeTab, setActiveTab] = useState<TabSection>('home');
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);

  const [darkMode, setDarkMode] = useState<boolean>(initialPrefs.darkMode);
  const [dietaryFilter, setDietaryFilter] = useState<DietaryFilter>(initialPrefs.dietaryFilter);
  const [language, setLanguage] = useState<AppLanguage>(initialPrefs.language);
  const [favoriteRecipeIds, setFavoriteRecipeIds] = useState<string[]>(
    initialPrefs.favoriteRecipeIds,
  );
  const [likedRecipeIds, setLikedRecipeIds] = useState<string[]>(initialPrefs.likedRecipeIds);
  const [pantryIngredients, setPantryIngredients] = useState<string[]>(
    initialPrefs.pantryIngredients,
  );

  // Recipe section filters & pagination
  const [selectedCountry, setSelectedCountry] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [homeLimit, setHomeLimit] = useState<number>(24);
  const [recipesLimit, setRecipesLimit] = useState<number>(24);
  const [specialLimit, setSpecialLimit] = useState<number>(24);
  const homeLoadMoreRef = useRef<HTMLDivElement | null>(null);

  // Drawers & Modals
  const [pantryOpen, setPantryOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareInitialTab, setShareInitialTab] = useState<'submit' | 'mine' | 'admin'>('submit');
  const [communityRecipes, setCommunityRecipes] = useState<Recipe[]>([]);
  const [pendingSubmissionsCount, setPendingSubmissionsCount] = useState(0);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const isAdmin = isAdminUser(user);

  const t = TRANSLATIONS[language];

  // Sync Tailwind .dark class & html lang attribute
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.lang = language === 'hinglish' ? 'en' : language;
  }, [language]);

  // Persist locally so guest actions survive reloads
  useEffect(() => {
    try {
      const payload: LocalPrefs = {
        darkMode,
        dietaryFilter,
        language,
        favoriteRecipeIds,
        likedRecipeIds,
        pantryIngredients,
      };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [darkMode, dietaryFilter, language, favoriteRecipeIds, likedRecipeIds, pantryIngredients]);

  // Test Firestore connection once on boot
  useEffect(() => {
    testConnection();
  }, []);

  // Load approved community recipes live from Firestore
  useEffect(() => {
    const q = query(
      collection(db, 'recipeSubmissions'),
      where('status', '==', 'approved'),
      limit(100),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const mapped: Recipe[] = snap.docs.map((docSnap) => {
          const data = docSnap.data() as Record<string, unknown>;
          const createdTs =
            (data.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? Date.now();
          const updatedTs =
            (data.updatedAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? createdTs;
          return submissionToRecipe({
            id: docSnap.id,
            title: String(data.title || ''),
            nativeName: String(data.nativeName || ''),
            country: String(data.country || 'India'),
            diet: data.diet === 'non-veg' ? 'non-veg' : 'veg',
            prepMinutes: Number(data.prepMinutes || 15),
            cookMinutes: Number(data.cookMinutes || 25),
            servings: Number(data.servings || 4),
            difficulty:
              data.difficulty === 'Medium' || data.difficulty === 'Chef' ? data.difficulty : 'Easy',
            description: String(data.description || ''),
            ingredientsText: String(data.ingredientsText || ''),
            stepsText: String(data.stepsText || ''),
            imageUrl: String(data.imageUrl || ''),
            authorUid: String(data.authorUid || ''),
            authorName: String(data.authorName || 'Home Cook'),
            status: 'approved',
            reviewNote: String(data.reviewNote || ''),
            createdAtMs: createdTs,
            updatedAtMs: updatedTs,
          });
        });
        setCommunityRecipes(mapped);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'recipeSubmissions');
      },
    );
    return unsub;
  }, []);

  // Persist user profile to Firestore adhering strictly to UserProfile blueprint
  const syncProfileToCloud = useCallback(
    async (
      targetUser: User,
      nextState: {
        darkMode: boolean;
        dietaryFilter: DietaryFilter;
        language: AppLanguage;
        favoriteRecipeIds: string[];
        likedRecipeIds: string[];
        pantryIngredients: string[];
      },
    ) => {
      const docPath = `users/${targetUser.uid}`;
      try {
        await setDoc(
          doc(db, 'users', targetUser.uid),
          {
            uid: targetUser.uid,
            displayName: (targetUser.displayName || 'Home Chef').slice(0, 100),
            email: (targetUser.email || '').slice(0, 150),
            photoURL: (targetUser.photoURL || '').slice(0, 500),
            darkMode: nextState.darkMode,
            dietaryFilter: nextState.dietaryFilter,
            language: nextState.language,
            favoriteRecipeIds: nextState.favoriteRecipeIds.slice(0, 100),
            likedRecipeIds: nextState.likedRecipeIds.slice(0, 100),
            pantryIngredients: nextState.pantryIngredients.slice(0, 60),
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, docPath);
      }
    },
    [],
  );

  // Firebase Auth listener & initial cloud hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (nextUser) {
        const docPath = `users/${nextUser.uid}`;
        try {
          const snap = await getDoc(doc(db, 'users', nextUser.uid));
          if (snap.exists()) {
            const data = snap.data();
            const mergedFavs = Array.from(
              new Set([...(data.favoriteRecipeIds || []), ...favoriteRecipeIds]),
            ).slice(0, 100);
            const mergedLikes = Array.from(
              new Set([...(data.likedRecipeIds || []), ...likedRecipeIds]),
            ).slice(0, 100);
            const mergedPantry = Array.from(
              new Set([...(data.pantryIngredients || []), ...pantryIngredients]),
            ).slice(0, 60);

            const cloudDark =
              typeof data.darkMode === 'boolean' ? data.darkMode : darkMode;
            const cloudDiet: DietaryFilter =
              data.dietaryFilter === 'veg' ||
              data.dietaryFilter === 'non-veg' ||
              data.dietaryFilter === 'all'
                ? data.dietaryFilter
                : dietaryFilter;
            const cloudLanguage = data.language ? parseLanguage(data.language) : language;

            setDarkMode(cloudDark);
            setDietaryFilter(cloudDiet);
            setLanguage(cloudLanguage);
            setFavoriteRecipeIds(mergedFavs);
            setLikedRecipeIds(mergedLikes);
            setPantryIngredients(mergedPantry);

            if (
              mergedFavs.length !== (data.favoriteRecipeIds || []).length ||
              mergedLikes.length !== (data.likedRecipeIds || []).length ||
              mergedPantry.length !== (data.pantryIngredients || []).length ||
              !data.language
            ) {
              await syncProfileToCloud(nextUser, {
                darkMode: cloudDark,
                dietaryFilter: cloudDiet,
                language: cloudLanguage,
                favoriteRecipeIds: mergedFavs,
                likedRecipeIds: mergedLikes,
                pantryIngredients: mergedPantry,
              });
            }
          } else {
            await syncProfileToCloud(nextUser, {
              darkMode,
              dietaryFilter,
              language,
              favoriteRecipeIds,
              likedRecipeIds,
              pantryIngredients,
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.GET, docPath);
        }
      }
    });

    return unsubscribe;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSignIn = async () => {
    setAuthNotice(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to sign in right now.';
      setAuthNotice(msg);
    }
  };

  const handleSignOut = async () => {
    await signOutUser();
  };

  const updateAndSync = (
    patch: Partial<{
      darkMode: boolean;
      dietaryFilter: DietaryFilter;
      language: AppLanguage;
      favoriteRecipeIds: string[];
      likedRecipeIds: string[];
      pantryIngredients: string[];
    }>,
  ) => {
    const nextState = {
      darkMode: patch.darkMode ?? darkMode,
      dietaryFilter: patch.dietaryFilter ?? dietaryFilter,
      language: patch.language ?? language,
      favoriteRecipeIds: patch.favoriteRecipeIds ?? favoriteRecipeIds,
      likedRecipeIds: patch.likedRecipeIds ?? likedRecipeIds,
      pantryIngredients: patch.pantryIngredients ?? pantryIngredients,
    };

    if (patch.darkMode !== undefined) setDarkMode(patch.darkMode);
    if (patch.dietaryFilter !== undefined) setDietaryFilter(patch.dietaryFilter);
    if (patch.language !== undefined) setLanguage(patch.language);
    if (patch.favoriteRecipeIds !== undefined) setFavoriteRecipeIds(patch.favoriteRecipeIds);
    if (patch.likedRecipeIds !== undefined) setLikedRecipeIds(patch.likedRecipeIds);
    if (patch.pantryIngredients !== undefined) setPantryIngredients(patch.pantryIngredients);

    if (user && authReady) {
      void syncProfileToCloud(user, nextState);
    }
  };

  const handleToggleFavorite = (recipeId: string) => {
    const exists = favoriteRecipeIds.includes(recipeId);
    const next = exists
      ? favoriteRecipeIds.filter((id) => id !== recipeId)
      : [...favoriteRecipeIds, recipeId].slice(0, 100);
    updateAndSync({ favoriteRecipeIds: next });
  };

  const handleToggleLike = (recipeId: string) => {
    const exists = likedRecipeIds.includes(recipeId);
    const next = exists
      ? likedRecipeIds.filter((id) => id !== recipeId)
      : [...likedRecipeIds, recipeId].slice(0, 100);
    updateAndSync({ likedRecipeIds: next });
  };

  const handleTogglePantryItem = (key: string) => {
    const exists = pantryIngredients.includes(key);
    const next = exists
      ? pantryIngredients.filter((item) => item !== key)
      : [...pantryIngredients, key].slice(0, 60);
    updateAndSync({ pantryIngredients: next });
  };

  const handleClearPantry = () => {
    updateAndSync({ pantryIngredients: [] });
  };

  const pantrySet = useMemo(() => new Set(pantryIngredients), [pantryIngredients]);

  const getPantryMatchCount = useCallback(
    (recipe: Recipe) =>
      pantrySet.size === 0
        ? undefined
        : recipe.ingredients.filter((i) => pantrySet.has(i.pantryKey)).length,
    [pantrySet],
  );

  const allRecipes = useMemo(
    () => [...communityRecipes, ...RECIPES],
    [communityRecipes],
  );

  const allRecipeMap = useMemo(() => {
    const map = new Map<string, Recipe>(RECIPE_BY_ID);
    for (const r of communityRecipes) {
      map.set(r.id, r);
    }
    return map;
  }, [communityRecipes]);

  // Filtered lists for each section
  const filteredRecipes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allRecipes.filter((recipe) => {
      if (dietaryFilter !== 'all' && recipe.diet !== dietaryFilter) return false;
      if (selectedCountry !== 'All' && recipe.country !== selectedCountry) return false;
      if (favoritesOnly && !favoriteRecipeIds.includes(recipe.id)) return false;
      if (q) {
        const hay = `${recipe.title} ${recipe.nativeName} ${recipe.country} ${recipe.description} ${recipe.ingredients
          .map((i) => i.name)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allRecipes, dietaryFilter, selectedCountry, favoritesOnly, searchQuery, favoriteRecipeIds]);

  const specialRecipes = useMemo(() => {
    return allRecipes.filter((recipe) => {
      if (!recipe.isSpecial) return false;
      if (dietaryFilter !== 'all' && recipe.diet !== dietaryFilter) return false;
      if (selectedCountry !== 'All' && recipe.country !== selectedCountry) return false;
      return true;
    });
  }, [allRecipes, dietaryFilter, selectedCountry]);

  const homeFilteredPool = useMemo(() => {
    return allRecipes.filter((r) => {
      if (dietaryFilter !== 'all' && r.diet !== dietaryFilter) return false;
      if (selectedCountry !== 'All' && r.country !== selectedCountry) return false;
      return true;
    });
  }, [allRecipes, dietaryFilter, selectedCountry]);

  const homeFeaturedRecipes = useMemo(() => {
    return homeFilteredPool.slice(0, 6);
  }, [homeFilteredPool]);

  const homeQuickRecipes = useMemo(() => {
    const featuredIds = new Set(homeFeaturedRecipes.map((r) => r.id));
    return homeFilteredPool
      .filter((r) => !featuredIds.has(r.id) && r.prepMinutes + r.cookMinutes <= 40)
      .slice(0, 3);
  }, [homeFilteredPool, homeFeaturedRecipes]);

  const homeMoreRecipes = useMemo(() => {
    const shownIds = new Set([
      ...homeFeaturedRecipes.map((r) => r.id),
      ...homeQuickRecipes.map((r) => r.id),
    ]);
    return homeFilteredPool.filter((r) => !shownIds.has(r.id));
  }, [homeFilteredPool, homeFeaturedRecipes, homeQuickRecipes]);

  // Reset pagination when filters change
  useEffect(() => {
    setHomeLimit(24);
    setRecipesLimit(24);
    setSpecialLimit(24);
  }, [dietaryFilter, selectedCountry, favoritesOnly, searchQuery]);

  // Smoothly auto-load more recipes as user scrolls down on Home
  useEffect(() => {
    if (activeTab !== 'home' || selectedRecipe) return;
    if (homeMoreRecipes.length <= homeLimit) return;
    const node = homeLoadMoreRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHomeLimit((n) => n + 24);
        }
      },
      { rootMargin: '400px 0px' },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [activeTab, selectedRecipe, homeMoreRecipes.length, homeLimit]);

  const savedFavoriteRecipes = useMemo(
    () =>
      favoriteRecipeIds
        .map((id) => allRecipeMap.get(id))
        .filter((r): r is Recipe => Boolean(r)),
    [favoriteRecipeIds, allRecipeMap],
  );

  const openShareDish = (tab: 'submit' | 'mine' | 'admin' = 'submit') => {
    setShareInitialTab(tab);
    setShareOpen(true);
  };

  const navigateTab = (tab: TabSection) => {
    setSelectedRecipe(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSurpriseMe = () => {
    const pool = allRecipes.filter((r) => {
      if (activeTab === 'special' && !r.isSpecial) return false;
      if (dietaryFilter !== 'all' && r.diet !== dietaryFilter) return false;
      if (selectedCountry !== 'All' && r.country !== selectedCountry) return false;
      return true;
    });
    const candidates = pool.length > 0 ? pool : allRecipes;
    const picked = candidates[Math.floor(Math.random() * candidates.length)];
    if (picked) {
      setSelectedRecipe(picked);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col">
      {/* Top Bar Contract: 3 zones, compact 52px height on mobile */}
      <header className="sticky top-0 z-30 h-14 bg-white/90 dark:bg-zinc-900/90 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-2 md:gap-8">
          {/* Zone 1: Hamburger Settings Menu + Single-line Wordmark */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label={t.openMenuAria}
              className="relative min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <Menu className="w-5 h-5" />
              {isAdmin && pendingSubmissionsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {pendingSubmissionsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigateTab('home')}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <img
                src="/src/assets/images/recipe_cross_logo_1797653328610.jpg"
                alt="Recipe Cross logo"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-cover shrink-0"
              />
              <span className="font-display text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                Recipe Cross
              </span>
            </button>
          </div>

          {/* Zone 2: Clean Desktop Navigation Links */}
          <nav
            aria-label="Primary sections"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {(
              [
                { id: 'home', label: t.navHome },
                { id: 'recipes', label: t.navRecipes },
                { id: 'special', label: t.navSpecial },
              ] as { id: TabSection; label: string }[]
            ).map((item) => {
              const active = !selectedRecipe && activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    active
                      ? 'border-orange-600 text-zinc-900 dark:text-zinc-50 font-semibold'
                      : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setPantryOpen(true)}
              className="py-1 text-zinc-600 dark:text-zinc-400 hover:text-orange-600 dark:hover:text-orange-400 transition-colors whitespace-nowrap shrink-0"
            >
              {t.navKitchen} ({pantryIngredients.length})
            </button>
            <button
              type="button"
              onClick={() => openShareDish(isAdmin && pendingSubmissionsCount > 0 ? 'admin' : 'submit')}
              className="py-1 text-orange-600 dark:text-orange-400 hover:text-orange-700 font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Share Dish</span>
              {isAdmin && pendingSubmissionsCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                  {pendingSubmissionsCount}
                </span>
              )}
            </button>
          </nav>

          {/* Zone 3: Language Switcher + Voice Chef + User Profile Icon */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="relative flex items-center">
              <Languages className="w-4 h-4 text-zinc-500 dark:text-zinc-400 absolute left-2.5 pointer-events-none" />
              <label htmlFor="header-language-select" className="sr-only">
                {t.languageLabel}
              </label>
              <select
                id="header-language-select"
                value={language}
                onChange={(e) => updateAndSync({ language: parseLanguage(e.target.value) })}
                aria-label={t.languageLabel}
                className="min-h-[44px] pl-8 pr-2 sm:pr-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-orange-600 max-w-[92px] sm:max-w-none"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => setVoiceOpen(true)}
              aria-label={t.voiceTitle}
              className="min-h-[44px] px-3 sm:px-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
            >
              <Mic className="w-4 h-4" />
              <span className="hidden sm:inline">{t.voiceChef}</span>
            </button>

            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              aria-label={t.openProfileAria}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 hover:border-orange-500 transition-colors overflow-hidden"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || t.profileTitle}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover"
                />
              ) : (
                <UserIcon className="w-4 h-4 text-zinc-700 dark:text-zinc-200" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-12">
        {authNotice && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3">
            <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 px-4 py-2.5 text-xs text-red-700 dark:text-red-300 flex items-center justify-between">
              <span>{authNotice}</span>
              <button
                type="button"
                onClick={() => setAuthNotice(null)}
                aria-label="Dismiss message"
                className="p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {selectedRecipe ? (
          <RecipeDetailView
            recipe={selectedRecipe}
            language={language}
            user={user}
            pantryIngredients={pantryIngredients}
            isFavorite={favoriteRecipeIds.includes(selectedRecipe.id)}
            isLiked={likedRecipeIds.includes(selectedRecipe.id)}
            onBack={() => setSelectedRecipe(null)}
            onToggleFavorite={handleToggleFavorite}
            onToggleLike={handleToggleLike}
            onRequestSignIn={handleSignIn}
          />
        ) : activeTab === 'home' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-10">
            {/* Hero Feature Banner */}
            <section className="relative rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800 min-h-[340px] sm:min-h-[400px] flex items-end">
              <img
                src={HERO_BANNER_IMAGE}
                alt="Global culinary spread with saffron rice, flatbread, and roasted aubergine"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />

              <div className="relative z-10 p-6 sm:p-10 max-w-2xl space-y-4">
                <p className="text-xs font-medium text-orange-300 tracking-wide">
                  {formatT(t.heroBadge, {
                    total: allRecipes.length.toLocaleString(),
                    countries: ALL_COUNTRIES.length,
                  })}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-semibold text-white leading-tight text-balance">
                  {t.heroTitle}
                </h1>
                <p className="text-sm sm:text-base text-zinc-200 leading-relaxed max-w-xl">
                  {formatT(t.heroSubtitle, { total: allRecipes.length.toLocaleString() })}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setVoiceOpen(true)}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Mic className="w-4 h-4" />
                    <span>{t.askVoiceChef}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPantryOpen(true)}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white border border-white/25 text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
                  >
                    <ChefHat className="w-4 h-4" />
                    <span>{t.cookWithPantry}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTab('special')}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    {t.exploreSpecials}
                  </button>
                  <button
                    type="button"
                    onClick={() => openShareDish('submit')}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Share Dish</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Upfront Country & Diet Filter Bar + Pantry Shortcut */}
            <div className="space-y-3">
              <GlobalFilterBar
                language={language}
                selectedCountry={selectedCountry}
                onSelectCountry={setSelectedCountry}
                dietaryFilter={dietaryFilter}
                onChangeDietaryFilter={(mode) => updateAndSync({ dietaryFilter: mode })}
                onSurpriseMe={handleSurpriseMe}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  {selectedCountry === 'All'
                    ? formatT(t.showingAllCountries, { countries: ALL_COUNTRIES.length })
                    : formatT(t.filteredToCountry, {
                        country: translateCountry(selectedCountry, language),
                      })}
                </p>
                <button
                  type="button"
                  onClick={() => setPantryOpen(true)}
                  className="min-h-[44px] px-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs font-medium text-zinc-800 dark:text-zinc-200 hover:border-orange-500 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0"
                >
                  <ChefHat className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                  <span>
                    {pantryIngredients.length > 0
                      ? formatT(t.pantryItemsSelected, { count: pantryIngredients.length })
                      : t.selectPantryItems}
                  </span>
                </button>
              </div>
            </div>

            {/* Saved Favorites Strip (if any) */}
            {savedFavoriteRecipes.length > 0 && (
              <section className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                      {t.yourSavedFavorites}
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {t.savedFavoritesSub}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFavoritesOnly(true);
                      navigateTab('recipes');
                    }}
                    className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    {formatT(t.viewAll, { count: savedFavoriteRecipes.length })}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {savedFavoriteRecipes.slice(0, 3).map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      language={language}
                      isFavorite={true}
                      isLiked={likedRecipeIds.includes(recipe.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onSelect={setSelectedRecipe}
                      pantryMatchCount={getPantryMatchCount(recipe)}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Featured Global Plates */}
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                    {selectedCountry === 'All'
                      ? t.popularWorldwide
                      : formatT(t.popularInCountry, {
                          country: translateCountry(selectedCountry, language),
                        })}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {t.tapRecipeHint}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTab('recipes')}
                  className="text-xs font-semibold text-orange-600 dark:text-orange-400 hover:underline whitespace-nowrap shrink-0"
                >
                  {t.browseAllRecipes}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {homeFeaturedRecipes.map((recipe) => (
                  <RecipeCard
                    key={recipe.id}
                    recipe={recipe}
                    language={language}
                    isFavorite={favoriteRecipeIds.includes(recipe.id)}
                    isLiked={likedRecipeIds.includes(recipe.id)}
                    onToggleFavorite={handleToggleFavorite}
                    onSelect={setSelectedRecipe}
                    pantryMatchCount={getPantryMatchCount(recipe)}
                  />
                ))}
              </div>
            </section>

            {/* Quick Meals */}
            {homeQuickRecipes.length > 0 && (
              <section className="space-y-4">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                    {selectedCountry === 'All'
                      ? t.readyUnder40
                      : formatT(t.quickCountryPlates, {
                          country: translateCountry(selectedCountry, language),
                        })}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {t.fastEverydaySub}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {homeQuickRecipes.map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      language={language}
                      isFavorite={favoriteRecipeIds.includes(recipe.id)}
                      isLiked={likedRecipeIds.includes(recipe.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onSelect={setSelectedRecipe}
                      pantryMatchCount={getPantryMatchCount(recipe)}
                    />
                  ))}
                </div>
              </section>
            )}
            {/* All Recipes Stream on Home */}
            {homeMoreRecipes.length > 0 && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                      {t.recipesTitle}
                    </h2>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {t.recipesSubtitle}
                    </p>
                  </div>
                  <span className="font-mono-nums text-xs text-zinc-500 dark:text-zinc-400">
                    {formatT(t.showingMatchedCount, {
                      shown: Math.min(
                        homeFeaturedRecipes.length + homeQuickRecipes.length + homeLimit,
                        homeFilteredPool.length,
                      ).toLocaleString(),
                      matched: homeFilteredPool.length.toLocaleString(),
                      total: allRecipes.length.toLocaleString(),
                    })}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {homeMoreRecipes.slice(0, homeLimit).map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      language={language}
                      isFavorite={favoriteRecipeIds.includes(recipe.id)}
                      isLiked={likedRecipeIds.includes(recipe.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onSelect={setSelectedRecipe}
                      pantryMatchCount={getPantryMatchCount(recipe)}
                    />
                  ))}
                </div>

                {homeMoreRecipes.length > homeLimit && (
                  <div ref={homeLoadMoreRef} className="flex flex-col items-center gap-2 pt-3">
                    <button
                      type="button"
                      onClick={() => setHomeLimit((n) => n + 24)}
                      className="min-h-[48px] px-7 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-orange-600 text-sm font-medium text-zinc-900 dark:text-zinc-100 transition-colors"
                    >
                      {formatT(t.loadMoreRecipes, {
                        remaining: homeMoreRecipes.length - homeLimit,
                      })}
                    </button>
                  </div>
                )}
              </section>
            )}
          </div>
        ) : activeTab === 'recipes' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-semibold text-zinc-900 dark:text-zinc-50">
                  {t.recipesTitle}
                </h1>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  {t.recipesSubtitle}
                </p>
              </div>
              <span className="font-mono-nums text-xs text-zinc-500 dark:text-zinc-400">
                {formatT(t.showingMatchedCount, {
                  shown: Math.min(recipesLimit, filteredRecipes.length).toLocaleString(),
                  matched: filteredRecipes.length.toLocaleString(),
                  total: allRecipes.length.toLocaleString(),
                })}
              </span>
            </div>

            {/* Upfront Country & Diet Filter + Search & Saved Favorites */}
            <GlobalFilterBar
              language={language}
              selectedCountry={selectedCountry}
              onSelectCountry={setSelectedCountry}
              dietaryFilter={dietaryFilter}
              onChangeDietaryFilter={(mode) => updateAndSync({ dietaryFilter: mode })}
              onSurpriseMe={handleSurpriseMe}
            />

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </div>

              <button
                type="button"
                onClick={() => setFavoritesOnly((prev) => !prev)}
                className={`min-h-[44px] px-4 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  favoritesOnly
                    ? 'bg-orange-600 border-orange-600 text-white'
                    : 'border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 hover:border-orange-500'
                }`}
              >
                {formatT(t.savedButton, { count: favoriteRecipeIds.length })}
              </button>

              <button
                type="button"
                onClick={() => openShareDish('submit')}
                className="min-h-[44px] px-4 rounded-xl border border-orange-300 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:border-orange-500 transition-colors whitespace-nowrap shrink-0"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Share Dish</span>
              </button>
            </div>

            {filteredRecipes.length === 0 ? (
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
                <p className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.noRecipesMatch}
                </p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  {t.noRecipesHint}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => openShareDish('submit')}
                    className="min-h-[44px] px-5 rounded-xl bg-orange-600 text-white text-sm font-medium hover:bg-orange-700 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <PlusCircle className="w-4 h-4" />
                    <span>Share This Dish</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCountry('All');
                      setSearchQuery('');
                      setFavoritesOnly(false);
                      updateAndSync({ dietaryFilter: 'all' });
                    }}
                    className="min-h-[44px] px-5 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-100 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    {t.resetFilters}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredRecipes.slice(0, recipesLimit).map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      language={language}
                      isFavorite={favoriteRecipeIds.includes(recipe.id)}
                      isLiked={likedRecipeIds.includes(recipe.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onSelect={setSelectedRecipe}
                      pantryMatchCount={getPantryMatchCount(recipe)}
                    />
                  ))}
                </div>

                {filteredRecipes.length > recipesLimit && (
                  <div className="flex flex-col items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setRecipesLimit((n) => n + 24)}
                      className="min-h-[48px] px-7 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-orange-600 text-sm font-medium text-zinc-900 dark:text-zinc-100 transition-colors"
                    >
                      {formatT(t.loadMoreRecipes, {
                        remaining: filteredRecipes.length - recipesLimit,
                      })}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* SECTION 3: SPECIAL — UNIQUE NAMES, #1 TASTE WORLDWIDE */
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
            <div className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-2.5 max-w-2xl">
                <p className="text-xs font-semibold text-orange-600 dark:text-orange-400">
                  {t.specialEyebrow}
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-50 leading-tight text-balance">
                  {t.specialTitle}
                </h1>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
                  {t.specialSubtitle}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setVoiceOpen(true)}
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
              >
                <Mic className="w-4 h-4" />
                <span>{t.askVoiceChef}</span>
              </button>
            </div>

            {/* Upfront Country & Diet Filter on Special Section */}
            <GlobalFilterBar
              language={language}
              selectedCountry={selectedCountry}
              onSelectCountry={setSelectedCountry}
              dietaryFilter={dietaryFilter}
              onChangeDietaryFilter={(mode) => updateAndSync({ dietaryFilter: mode })}
              onSurpriseMe={handleSurpriseMe}
            />

            {specialRecipes.length === 0 ? (
              <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
                <p className="font-display text-lg font-semibold">
                  {t.noSpecialMatch}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCountry('All');
                    updateAndSync({ dietaryFilter: 'all' });
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-orange-600 text-white text-sm font-medium hover:bg-orange-700"
                >
                  {t.showAllSpecials}
                </button>
              </div>
            ) : (
              <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {specialRecipes.slice(0, specialLimit).map((recipe) => (
                    <RecipeCard
                      key={recipe.id}
                      recipe={recipe}
                      language={language}
                      isFavorite={favoriteRecipeIds.includes(recipe.id)}
                      isLiked={likedRecipeIds.includes(recipe.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onSelect={setSelectedRecipe}
                      showSpecialStory={true}
                      pantryMatchCount={getPantryMatchCount(recipe)}
                    />
                  ))}
                </div>

                {specialRecipes.length > specialLimit && (
                  <div className="flex flex-col items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setSpecialLimit((n) => n + 24)}
                      className="min-h-[48px] px-7 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:border-orange-600 text-sm font-medium text-zinc-900 dark:text-zinc-100 transition-colors"
                    >
                      {formatT(t.loadMoreSpecials, {
                        remaining: specialRecipes.length - specialLimit,
                      })}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb-Zone Navigation (58px tall -> total sticky <= 14%) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[58px] bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-zinc-200 dark:border-zinc-800 grid grid-cols-5 items-center"
      >
        <button
          type="button"
          onClick={() => navigateTab('home')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
            !selectedRecipe && activeTab === 'home'
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[11px] font-medium">{t.tabHome}</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTab('recipes')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
            !selectedRecipe && activeTab === 'recipes'
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[11px] font-medium">{t.tabRecipes}</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTab('special')}
          className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
            !selectedRecipe && activeTab === 'special'
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <Award className="w-5 h-5" />
          <span className="text-[11px] font-medium">{t.tabSpecial}</span>
        </button>

        <button
          type="button"
          onClick={() => setPantryOpen(true)}
          className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
            pantryOpen
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <ChefHat className="w-5 h-5" />
          <span className="text-[11px] font-medium">
            {t.tabPantry}
            {pantryIngredients.length > 0 ? ` (${pantryIngredients.length})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setVoiceOpen(true)}
          className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
            voiceOpen
              ? 'text-orange-600 dark:text-orange-400'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <Mic className="w-5 h-5" />
          <span className="text-[11px] font-medium">{t.tabVoice}</span>
        </button>
      </nav>

      {/* Drawers & Modals */}
      <PantryDrawer
        isOpen={pantryOpen}
        onClose={() => setPantryOpen(false)}
        language={language}
        selectedPantry={pantryIngredients}
        onTogglePantryItem={handleTogglePantryItem}
        onClearPantry={handleClearPantry}
        onSelectRecipe={(recipe) => setSelectedRecipe(recipe)}
      />

      <SettingsDrawer
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        language={language}
        onChangeLanguage={(lang) => updateAndSync({ language: lang })}
        darkMode={darkMode}
        onToggleDarkMode={() => updateAndSync({ darkMode: !darkMode })}
        dietaryFilter={dietaryFilter}
        onChangeDietaryFilter={(filter) => updateAndSync({ dietaryFilter: filter })}
        likedRecipeIds={likedRecipeIds}
        favoriteRecipeIds={favoriteRecipeIds}
        user={user}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSelectRecipe={(recipe) => setSelectedRecipe(recipe)}
        onOpenShareDish={openShareDish}
        isAdmin={isAdmin}
        pendingSubmissionsCount={pendingSubmissionsCount}
      />

      <ProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        language={language}
        user={user}
        favoriteRecipeIds={favoriteRecipeIds}
        likedRecipeIds={likedRecipeIds}
        pantryCount={pantryIngredients.length}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onSelectRecipe={(recipe) => setSelectedRecipe(recipe)}
      />

      <VoiceAssistantModal
        isOpen={voiceOpen}
        onClose={() => setVoiceOpen(false)}
        language={language}
        onChangeLanguage={(lang) => updateAndSync({ language: lang })}
        currentCountry={selectedCountry}
        currentDiet={dietaryFilter}
        pantryIngredients={pantryIngredients}
        onApplyFilters={({ country, diet, tab }) => {
          if (country !== undefined) setSelectedCountry(country);
          if (diet !== undefined) updateAndSync({ dietaryFilter: diet });
          if (tab !== undefined) navigateTab(tab);
        }}
        onSelectRecipe={(recipe) => setSelectedRecipe(recipe)}
      />

      <ShareDishModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        user={user}
        language={language}
        onRequestSignIn={handleSignIn}
        onPendingCountChange={setPendingSubmissionsCount}
        initialTab={shareInitialTab}
      />
    </div>
  );
}
