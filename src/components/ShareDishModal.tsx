import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  LogIn,
  PlusCircle,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { ALL_COUNTRIES } from '../data/recipes';
import { resolveDishPhotoUrl } from '../data/dishPhotos';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  AppLanguage,
  DietaryType,
  Ingredient,
  Recipe,
  RecipeStep,
  RecipeSubmission,
  RecipeSubmissionStatus,
} from '../types';
import { DietIndicator } from './RecipeCard';

export const ADMIN_EMAIL = 'shivamsingh54544@gmail.com';

export function isAdminUser(user: User | null): boolean {
  return Boolean(
    user && user.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL,
  );
}

export function submissionToRecipe(sub: RecipeSubmission): Recipe {
  const ingredientLines = sub.ingredientsText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const ingredients: Ingredient[] = ingredientLines.map((line) => {
    const cleanKey = line
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .join('-');
    return {
      name: line,
      amount: 1,
      unit: '',
      pantryKey: cleanKey || 'pantry',
    };
  });

  const stepLines = sub.stepsText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const steps: RecipeStep[] = stepLines.map((instruction, index) => ({
    title: `Step ${index + 1}`,
    instruction,
  }));

  const safeImageUrl =
    sub.imageUrl && sub.imageUrl.startsWith('https://')
      ? sub.imageUrl
      : resolveDishPhotoUrl('curry', sub.diet);

  return {
    id: `community-${sub.id}`,
    title: sub.title,
    nativeName: sub.nativeName || `${sub.country} Community Recipe`,
    country: sub.country,
    region: sub.authorName ? `Shared by ${sub.authorName}` : 'Community Kitchen',
    diet: sub.diet,
    isSpecial: false,
    originStory: sub.description,
    description: sub.description,
    prepMinutes: Math.max(1, sub.prepMinutes),
    cookMinutes: Math.max(1, sub.cookMinutes),
    servings: Math.max(1, sub.servings),
    difficulty: sub.difficulty,
    calories: 380,
    imageUrl: safeImageUrl,
    artworkVariant: 'curry',
    accentTone: '#ea580c',
    ingredients: ingredients.length > 0 ? ingredients : [{ name: sub.ingredientsText, amount: 1, unit: '', pantryKey: 'pantry' }],
    steps: steps.length > 0 ? steps : [{ title: 'Method', instruction: sub.stepsText }],
    isCommunity: true,
    submittedBy: sub.authorName,
  };
}

function mapDocToSubmission(id: string, data: Record<string, unknown>): RecipeSubmission {
  const createdTs = (data.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? Date.now();
  const updatedTs = (data.updatedAt as { toMillis?: () => number } | undefined)?.toMillis?.() ?? createdTs;
  return {
    id,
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
    status:
      data.status === 'approved' || data.status === 'rejected' ? data.status : 'pending',
    reviewNote: String(data.reviewNote || ''),
    createdAtMs: createdTs,
    updatedAtMs: updatedTs,
  };
}

interface ShareDishModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  language: AppLanguage;
  onRequestSignIn: () => void;
  onPendingCountChange?: (count: number) => void;
  initialTab?: 'submit' | 'mine' | 'admin';
}

export const ShareDishModal: React.FC<ShareDishModalProps> = ({
  isOpen,
  onClose,
  user,
  onRequestSignIn,
  onPendingCountChange,
  initialTab = 'submit',
}) => {
  const admin = isAdminUser(user);
  const [tab, setTab] = useState<'submit' | 'mine' | 'admin'>(initialTab);

  // Submission form state
  const [title, setTitle] = useState('');
  const [nativeName, setNativeName] = useState('');
  const [country, setCountry] = useState('India');
  const [customCountry, setCustomCountry] = useState('');
  const [diet, setDiet] = useState<DietaryType>('veg');
  const [prepMinutes, setPrepMinutes] = useState('15');
  const [cookMinutes, setCookMinutes] = useState('25');
  const [servings, setServings] = useState('4');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Chef'>('Easy');
  const [description, setDescription] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [stepsText, setStepsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Lists
  const [mySubmissions, setMySubmissions] = useState<RecipeSubmission[]>([]);
  const [allSubmissions, setAllSubmissions] = useState<RecipeSubmission[]>([]);
  const [adminFilter, setAdminFilter] = useState<RecipeSubmissionStatus | 'all'>('pending');
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab === 'admin' && !admin ? 'submit' : initialTab);
      setFormError(null);
      setFormSuccess(null);
    }
  }, [isOpen, initialTab, admin]);

  // Listen to signed-in user's own submissions
  useEffect(() => {
    if (!user || !isOpen) {
      setMySubmissions([]);
      return;
    }
    const q = query(
      collection(db, 'recipeSubmissions'),
      where('authorUid', '==', user.uid),
      limit(50),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => mapDocToSubmission(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setMySubmissions(list);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'recipeSubmissions');
      },
    );
    return unsub;
  }, [user, isOpen]);

  // Listen to ALL submissions for admin review & live badge count
  useEffect(() => {
    if (!admin) {
      setAllSubmissions([]);
      onPendingCountChange?.(0);
      return;
    }
    const q = query(collection(db, 'recipeSubmissions'), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs
          .map((d) => mapDocToSubmission(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => b.createdAtMs - a.createdAtMs);
        setAllSubmissions(list);
        const pendingCount = list.filter((item) => item.status === 'pending').length;
        onPendingCountChange?.(pendingCount);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'recipeSubmissions');
      },
    );
    return unsub;
  }, [admin, onPendingCountChange]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!user) {
      onRequestSignIn();
      return;
    }

    const cleanTitle = title.trim();
    const cleanNative = nativeName.trim();
    const finalCountry = (country === '__other__' ? customCountry : country).trim();
    const cleanDesc = description.trim();
    const cleanIng = ingredientsText.trim();
    const cleanSteps = stepsText.trim();
    const cleanImg = imageUrl.trim();
    const prep = Math.round(Number(prepMinutes));
    const cook = Math.round(Number(cookMinutes));
    const serv = Math.round(Number(servings));

    if (cleanTitle.length < 2 || cleanTitle.length > 100) {
      setFormError('Dish name must be between 2 and 100 characters.');
      return;
    }
    if (finalCountry.length < 2 || finalCountry.length > 60) {
      setFormError('Please enter a valid country name (2–60 characters).');
      return;
    }
    if (cleanDesc.length < 10 || cleanDesc.length > 500) {
      setFormError('Description must be between 10 and 500 characters.');
      return;
    }
    if (cleanIng.length < 5 || cleanIng.length > 2000) {
      setFormError('Please list ingredients (at least 5 characters, one per line).');
      return;
    }
    if (cleanSteps.length < 10 || cleanSteps.length > 4000) {
      setFormError('Please add cooking steps (at least 10 characters, one per line).');
      return;
    }
    if (cleanImg && (!cleanImg.startsWith('https://') || cleanImg.length > 600)) {
      setFormError('Photo link must start with https:// (or leave it empty).');
      return;
    }
    if (Number.isNaN(prep) || prep < 1 || prep > 300) {
      setFormError('Prep time must be between 1 and 300 minutes.');
      return;
    }
    if (Number.isNaN(cook) || cook < 1 || cook > 600) {
      setFormError('Cook time must be between 1 and 600 minutes.');
      return;
    }
    if (Number.isNaN(serv) || serv < 1 || serv > 20) {
      setFormError('Servings must be between 1 and 20.');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'recipeSubmissions'), {
        title: cleanTitle,
        nativeName: cleanNative.slice(0, 100),
        country: finalCountry,
        diet,
        prepMinutes: prep,
        cookMinutes: cook,
        servings: serv,
        difficulty,
        description: cleanDesc,
        ingredientsText: cleanIng,
        stepsText: cleanSteps,
        imageUrl: cleanImg,
        authorUid: user.uid,
        authorName: (user.displayName || user.email?.split('@')[0] || 'Home Cook').slice(0, 80),
        status: 'pending',
        reviewNote: '',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setTitle('');
      setNativeName('');
      setCustomCountry('');
      setDescription('');
      setIngredientsText('');
      setStepsText('');
      setImageUrl('');
      setFormSuccess('Dish shared! Admin review karne ke baad isse app mein live add kar diya jayega.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'recipeSubmissions');
      setFormError('Unable to submit right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleModerate = async (item: RecipeSubmission, nextStatus: RecipeSubmissionStatus) => {
    if (!admin) return;
    setBusyId(item.id);
    try {
      const note = (reviewNotes[item.id] ?? item.reviewNote ?? '').trim().slice(0, 300);
      await updateDoc(doc(db, 'recipeSubmissions', item.id), {
        status: nextStatus,
        reviewNote: note,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `recipeSubmissions/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (item: RecipeSubmission) => {
    setBusyId(item.id);
    try {
      await deleteDoc(doc(db, 'recipeSubmissions', item.id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `recipeSubmissions/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = allSubmissions.filter((s) => s.status === 'pending').length;
  const visibleAdminItems = allSubmissions.filter((s) =>
    adminFilter === 'all' ? true : s.status === adminFilter,
  );

  const renderStatusBadge = (status: RecipeSubmissionStatus) => {
    if (status === 'approved') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
          <CheckCircle2 className="w-3 h-3" />
          Approved & Live
        </span>
      );
    }
    if (status === 'rejected') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300">
          <XCircle className="w-3 h-3" />
          Rejected
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
        <Clock className="w-3 h-3" />
        Pending Review
      </span>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button
        type="button"
        aria-label="Close share dish dialog"
        onClick={onClose}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="share-dish-title"
        className="relative z-10 w-full sm:max-w-2xl max-h-[92vh] bg-white dark:bg-zinc-900 rounded-t-3xl sm:rounded-3xl border border-zinc-200 dark:border-zinc-800 flex flex-col overflow-hidden shadow-2xl"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-3">
          <div>
            <h2
              id="share-dish-title"
              className="font-display text-lg font-semibold text-zinc-900 dark:text-zinc-50 flex items-center gap-2"
            >
              <PlusCircle className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <span>Share a Missing Dish</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Apni dish bhejein — review &amp; approve hone par woh sabhi users ke liye add ho jayegi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex items-center gap-2 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setTab('submit')}
            className={`pb-3 px-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              tab === 'submit'
                ? 'border-orange-600 text-orange-600 dark:text-orange-400'
                : 'border-transparent text-zinc-500 dark:text-zinc-400'
            }`}
          >
            Share Dish
          </button>
          <button
            type="button"
            onClick={() => setTab('mine')}
            className={`pb-3 px-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
              tab === 'mine'
                ? 'border-orange-600 text-orange-600 dark:text-orange-400'
                : 'border-transparent text-zinc-500 dark:text-zinc-400'
            }`}
          >
            My Submissions ({mySubmissions.length})
          </button>
          {admin && (
            <button
              type="button"
              onClick={() => setTab('admin')}
              className={`pb-3 px-2 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
                tab === 'admin'
                  ? 'border-orange-600 text-orange-600 dark:text-orange-400'
                  : 'border-transparent text-zinc-500 dark:text-zinc-400'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Review</span>
              {pendingCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                  {pendingCount}
                </span>
              )}
            </button>
          )}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {!user && tab !== 'admin' ? (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-6 text-center space-y-3">
              <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                Dish share karne ya status dekhne ke liye Google se Sign In karein.
              </p>
              <button
                type="button"
                onClick={onRequestSignIn}
                className="min-h-[44px] px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium inline-flex items-center gap-2"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In with Google</span>
              </button>
            </div>
          ) : tab === 'submit' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {formSuccess && (
                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/50 px-4 py-3 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  {formSuccess}
                </div>
              )}
              {formError && (
                <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-4 py-3 text-xs font-medium text-rose-700 dark:text-rose-300">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Dish Name *
                  </span>
                  <input
                    required
                    maxLength={100}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Dal Baati Churma"
                    className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Local / Native Name (optional)
                  </span>
                  <input
                    maxLength={100}
                    value={nativeName}
                    onChange={(e) => setNativeName(e.target.value)}
                    placeholder="e.g. दाल बाटी चूरमा"
                    className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Country *
                  </span>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
                  >
                    {ALL_COUNTRIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="__other__">Other country...</option>
                  </select>
                </label>

                {country === '__other__' ? (
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                      Enter Country *
                    </span>
                    <input
                      required
                      maxLength={60}
                      value={customCountry}
                      onChange={(e) => setCustomCountry(e.target.value)}
                      placeholder="e.g. Portugal"
                      className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
                    />
                  </label>
                ) : (
                  <div className="space-y-1">
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">
                      Type *
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      {(['veg', 'non-veg'] as DietaryType[]).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setDiet(opt)}
                          className={`h-11 rounded-xl border text-xs font-semibold transition-colors ${
                            diet === opt
                              ? opt === 'veg'
                                ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                : 'border-rose-600 bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                              : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-300'
                          }`}
                        >
                          {opt === 'veg' ? 'Veg' : 'Non-Veg'}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {country === '__other__' && (
                <div className="grid grid-cols-2 gap-2">
                  {(['veg', 'non-veg'] as DietaryType[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setDiet(opt)}
                      className={`h-10 rounded-xl border text-xs font-semibold ${
                        diet === opt
                          ? opt === 'veg'
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'border-rose-600 bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                          : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-600 dark:text-zinc-300'
                      }`}
                    >
                      {opt === 'veg' ? 'Veg' : 'Non-Veg'}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Prep (min)
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={300}
                    value={prepMinutes}
                    onChange={(e) => setPrepMinutes(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Cook (min)
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={600}
                    value={cookMinutes}
                    onChange={(e) => setCookMinutes(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Servings
                  </span>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={servings}
                    onChange={(e) => setServings(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                    Difficulty
                  </span>
                  <select
                    value={difficulty}
                    onChange={(e) =>
                      setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Chef')
                    }
                    className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm"
                  >
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Chef">Chef</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Short Description *
                </span>
                <textarea
                  required
                  rows={2}
                  maxLength={500}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Is dish ki khasiyat aur taste ke baare mein likhein..."
                  className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Ingredients (ek line mein ek) *
                </span>
                <textarea
                  required
                  rows={4}
                  maxLength={2000}
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder={'2 cups whole wheat flour\n1 cup yellow dal\n4 tbsp ghee\n1 tsp cumin seeds'}
                  className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Recipe Steps (ek line mein ek step) *
                </span>
                <textarea
                  required
                  rows={4}
                  maxLength={4000}
                  value={stepsText}
                  onChange={(e) => setStepsText(e.target.value)}
                  placeholder={'Boil dal with turmeric and salt until soft.\nPrepare cumin-garlic ghee tadka.\nBake dough balls and dip in warm ghee.'}
                  className="w-full p-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  Dish Photo Link (optional, https://)
                </span>
                <input
                  type="url"
                  maxLength={600}
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/dish.jpg"
                  className="w-full h-11 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-sm focus:outline-none focus:ring-2 focus:ring-orange-600"
                />
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] rounded-xl bg-orange-600 hover:bg-orange-700 disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {submitting ? 'Submitting...' : 'Send Dish for Review'}
              </button>
            </form>
          ) : tab === 'mine' ? (
            <div className="space-y-3">
              {mySubmissions.length === 0 ? (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-8">
                  Aapne abhi tak koi dish share nahi ki hai.
                </p>
              ) : (
                mySubmissions.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display font-semibold text-zinc-900 dark:text-zinc-100">
                          {item.title}
                        </h3>
                        <div className="flex items-center gap-2 text-xs text-zinc-500 mt-0.5">
                          <DietIndicator diet={item.diet} />
                          <span>·</span>
                          <span>{item.country}</span>
                        </div>
                      </div>
                      {renderStatusBadge(item.status)}
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-300">{item.description}</p>
                    {item.reviewNote && (
                      <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 rounded-lg px-3 py-2">
                        Admin note: {item.reviewNote}
                      </p>
                    )}
                    {item.status !== 'approved' && (
                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleDelete(item)}
                          className="text-xs font-medium text-rose-600 dark:text-rose-400 inline-flex items-center gap-1 hover:underline"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </article>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(['pending', 'approved', 'rejected', 'all'] as const).map((statusKey) => (
                  <button
                    key={statusKey}
                    type="button"
                    onClick={() => setAdminFilter(statusKey)}
                    className={`min-h-[36px] px-3 rounded-xl border text-xs font-semibold capitalize ${
                      adminFilter === statusKey
                        ? 'bg-orange-600 border-orange-600 text-white'
                        : 'border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 text-zinc-700 dark:text-zinc-300'
                    }`}
                  >
                    {statusKey}
                  </button>
                ))}
              </div>

              {visibleAdminItems.length === 0 ? (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-8">
                  Is filter mein koi dish submission nahi hai.
                </p>
              ) : (
                visibleAdminItems.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-semibold text-zinc-900 dark:text-zinc-100">
                          {item.title}
                        </h3>
                        <p className="text-xs text-zinc-500">
                          {item.country} · {item.diet === 'veg' ? 'Veg' : 'Non-Veg'} · By{' '}
                          {item.authorName}
                        </p>
                      </div>
                      {renderStatusBadge(item.status)}
                    </div>

                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-40 object-cover rounded-xl border border-zinc-200 dark:border-zinc-800"
                      />
                    )}

                    <p className="text-xs text-zinc-700 dark:text-zinc-300">{item.description}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div className="rounded-xl bg-white dark:bg-zinc-900 p-3 border border-zinc-200 dark:border-zinc-800">
                        <p className="font-semibold mb-1">Ingredients</p>
                        <pre className="whitespace-pre-wrap font-sans text-zinc-600 dark:text-zinc-300">
                          {item.ingredientsText}
                        </pre>
                      </div>
                      <div className="rounded-xl bg-white dark:bg-zinc-900 p-3 border border-zinc-200 dark:border-zinc-800">
                        <p className="font-semibold mb-1">Steps</p>
                        <pre className="whitespace-pre-wrap font-sans text-zinc-600 dark:text-zinc-300">
                          {item.stepsText}
                        </pre>
                      </div>
                    </div>

                    <input
                      type="text"
                      maxLength={300}
                      value={reviewNotes[item.id] ?? item.reviewNote}
                      onChange={(e) =>
                        setReviewNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder="Optional note for user (e.g. Great recipe, added!)"
                      className="w-full h-10 px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs"
                    />

                    <div className="flex flex-wrap items-center gap-2">
                      {item.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleModerate(item, 'approved')}
                          className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Approve &amp; Add to App
                        </button>
                      )}
                      {item.status !== 'rejected' && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleModerate(item, 'rejected')}
                          className="min-h-[40px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => handleDelete(item)}
                        className="min-h-[40px] px-3 rounded-xl border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs font-medium inline-flex items-center gap-1.5 ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
