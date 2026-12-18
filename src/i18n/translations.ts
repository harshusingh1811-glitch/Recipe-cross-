import type { AppLanguage, Recipe } from '../types';

export interface LanguageOption {
  code: AppLanguage;
  label: string;
  shortLabel: string;
  speechLocale: string;
  nativeHint: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', shortLabel: 'EN', speechLocale: 'en-IN', nativeHint: 'English' },
  { code: 'hi', label: 'हिन्दी', shortLabel: 'हिं', speechLocale: 'hi-IN', nativeHint: 'Hindi' },
  {
    code: 'hinglish',
    label: 'Hinglish',
    shortLabel: 'HN',
    speechLocale: 'en-IN',
    nativeHint: 'Hindi + English',
  },
  { code: 'es', label: 'Español', shortLabel: 'ES', speechLocale: 'es-ES', nativeHint: 'Spanish' },
  { code: 'fr', label: 'Français', shortLabel: 'FR', speechLocale: 'fr-FR', nativeHint: 'French' },
];

export interface TranslationStrings {
  // Header & Navigation
  navHome: string;
  navRecipes: string;
  navSpecial: string;
  navKitchen: string;
  voiceChef: string;
  languageLabel: string;
  openMenuAria: string;
  openProfileAria: string;
  tabHome: string;
  tabRecipes: string;
  tabSpecial: string;
  tabPantry: string;
  tabVoice: string;

  // Hero & Home
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  askVoiceChef: string;
  cookWithPantry: string;
  exploreSpecials: string;
  showingAllCountries: string;
  filteredToCountry: string;
  pantryItemsSelected: string;
  selectPantryItems: string;
  yourSavedFavorites: string;
  savedFavoritesSub: string;
  viewAll: string;
  popularWorldwide: string;
  popularInCountry: string;
  tapRecipeHint: string;
  browseAllRecipes: string;
  readyUnder40: string;
  quickCountryPlates: string;
  fastEverydaySub: string;

  // Global Filter Bar & Library
  countryLabel: string;
  allCountries: string;
  dietAll: string;
  dietAllDishes: string;
  dietVeg: string;
  dietNonVeg: string;
  chefsPick: string;
  vegLabel: string;
  nonVegLabel: string;
  recipesTitle: string;
  recipesSubtitle: string;
  showingMatchedCount: string;
  searchPlaceholder: string;
  savedButton: string;
  noRecipesMatch: string;
  noRecipesHint: string;
  resetFilters: string;
  loadMoreRecipes: string;

  // Special Collection
  specialEyebrow: string;
  specialTitle: string;
  specialSubtitle: string;
  noSpecialMatch: string;
  showAllSpecials: string;
  loadMoreSpecials: string;

  // Recipe Card & Detail
  ingredientsCount: string;
  pantryMatchCount: string;
  minShort: string;
  back: string;
  like: string;
  liked: string;
  likedAchaLaga: string;
  markAsLiked: string;
  save: string;
  saved: string;
  worldSpecial: string;
  totalTime: string;
  difficulty: string;
  energy: string;
  ingredientsHeading: string;
  ingredientsSubtitle: string;
  copyList: string;
  copied: string;
  servings: string;
  inYourPantry: string;
  cookingMethod: string;
  stepsCount: string;
  timerSuffix: string;
  timerDone: string;
  chefTip: string;
  recipeFeedback: string;
  feedbackSubtitle: string;
  yourRating: string;
  feedbackPlaceholderUser: string;
  feedbackPlaceholderGuest: string;
  submitFeedback: string;
  signInAndSubmit: string;
  saving: string;
  feedbackSaved: string;
  feedbackMinChars: string;
  feedbackMaxChars: string;
  recentNotes: string;
  loadingFeedback: string;
  noFeedbackYet: string;

  // Pantry Drawer
  pantryTitle: string;
  pantrySubtitle: string;
  pantrySearchPlaceholder: string;
  clear: string;
  dishesYouCanMake: string;
  pantryEmptyHint: string;
  recipesMatchKitchen: string;
  readyRatio: string;
  missingPrefix: string;
  moreSuffix: string;
  everyIngredientReady: string;
  showMoreMatches: string;

  // Settings Drawer
  settingsTitle: string;
  settingsSubtitle: string;
  languageHeading: string;
  displayTheme: string;
  darkModeOn: string;
  lightModeOn: string;
  defaultDietFilter: string;
  whatYouLiked: string;
  noLikedYet: string;
  savedFavoritesHeading: string;
  noFavoritesYet: string;
  signedIn: string;
  syncedToCloud: string;
  signOut: string;
  signInToSync: string;

  // Profile Modal
  profileTitle: string;
  guestCook: string;
  homeChef: string;
  signInProfileHint: string;
  signInGoogle: string;
  savedStat: string;
  likedStat: string;
  pantryStat: string;
  favoritesTab: string;
  likedTab: string;
  noFavoritesProfileHint: string;
  noLikesProfileHint: string;

  // Voice Assistant Modal
  voiceTitle: string;
  voiceSubtitle: string;
  voiceListening: string;
  voiceThinking: string;
  voiceTapToSpeak: string;
  voiceInputPlaceholder: string;
  tryAsking: string;
  appliedFilter: string;
  recommendedRecipes: string;
  micBlocked: string;
  micUnsupported: string;
  samplePrompts: string[];
}

export const TRANSLATIONS: Record<AppLanguage, TranslationStrings> = {
  en: {
    navHome: 'Home',
    navRecipes: 'Recipes',
    navSpecial: 'Special',
    navKitchen: 'My Kitchen',
    voiceChef: 'Voice Chef',
    languageLabel: 'Language',
    openMenuAria: 'Open settings and liked recipes menu',
    openProfileAria: 'Open user profile',
    tabHome: 'Home',
    tabRecipes: 'Recipes',
    tabSpecial: 'Special',
    tabPantry: 'Pantry',
    tabVoice: 'Voice',

    heroBadge: '{total}+ Global Recipes · {countries} Countries',
    heroTitle: 'Cook World Favorites & Hidden Regional Dishes',
    heroSubtitle:
      'Browse {total}+ authentic Veg & Non-Veg recipes by country, match what is in your kitchen, and save every dish you love.',
    askVoiceChef: 'Ask Voice Chef',
    cookWithPantry: 'Cook With What I Have',
    exploreSpecials: 'Explore World Specials',
    showingAllCountries: 'Showing dishes across all {countries} countries',
    filteredToCountry: 'Filtered upfront to {country} cuisine',
    pantryItemsSelected: '{count} Pantry Items Selected',
    selectPantryItems: 'Select Your Pantry Ingredients',
    yourSavedFavorites: 'Your Saved Favorites',
    savedFavoritesSub: 'Quick access to recipes you bookmarked',
    viewAll: 'View all ({count})',
    popularWorldwide: 'Popular Around the World',
    popularInCountry: 'Popular in {country}',
    tapRecipeHint: 'Tap any recipe to view ingredients first, then step-by-step cooking',
    browseAllRecipes: 'Browse all recipes',
    readyUnder40: 'Ready in 40 Minutes or Less',
    quickCountryPlates: 'Quick {country} Plates (<= 40 min)',
    fastEverydaySub: 'Fast everyday cooking ready in under 40 minutes',

    countryLabel: 'Country:',
    allCountries: 'All Countries',
    dietAll: 'All',
    dietAllDishes: 'All Dishes',
    dietVeg: 'Pure Veg',
    dietNonVeg: 'Non-Veg',
    chefsPick: "Chef's Pick",
    vegLabel: 'Veg',
    nonVegLabel: 'Non-Veg',
    recipesTitle: 'Global Recipe Library',
    recipesSubtitle: 'Filter by country, Veg or Non-Veg, or your saved favorites',
    showingMatchedCount: 'Showing {shown} of {matched} matched ({total} total)',
    searchPlaceholder: 'Search dish, country, or ingredient...',
    savedButton: 'Saved ({count})',
    noRecipesMatch: 'No recipes match these filters',
    noRecipesHint: 'Try choosing All Countries or clearing your search filter.',
    resetFilters: 'Reset Filters',
    loadMoreRecipes: 'Load More Recipes ({remaining} remaining)',

    specialEyebrow: 'Special Collection · Different Names, #1 Taste Worldwide',
    specialTitle: 'Unique Regional Names Worth Tasting Once',
    specialSubtitle:
      'From Turkey’s “The Imam Fainted” aubergine to Georgia’s molten cheese boat and Bihar’s smoky Litti Chokha—extraordinary Veg & Non-Veg classics whose distinct names carry centuries of flavor.',
    noSpecialMatch: 'No Special dishes for this country & diet filter',
    showAllSpecials: 'Show All Specials',
    loadMoreSpecials: 'Load More Special Dishes ({remaining} remaining)',

    ingredientsCount: '{count} ingredients',
    pantryMatchCount: '{matched}/{total} pantry match',
    minShort: 'min',
    back: 'Back',
    like: 'Like',
    liked: 'Liked',
    likedAchaLaga: 'Acha Laga (Liked)',
    markAsLiked: 'Mark as Liked',
    save: 'Save',
    saved: 'Saved',
    worldSpecial: 'World Special',
    totalTime: 'Total Time',
    difficulty: 'Difficulty',
    energy: 'Energy',
    ingredientsHeading: 'Ingredients',
    ingredientsSubtitle: 'Gather everything first before heating the pan',
    copyList: 'Copy List',
    copied: 'Copied',
    servings: 'Servings',
    inYourPantry: 'In your pantry',
    cookingMethod: 'Cooking Method',
    stepsCount: '{count} steps',
    timerSuffix: 'min timer',
    timerDone: 'Done!',
    chefTip: 'Chef tip:',
    recipeFeedback: 'Recipe Feedback',
    feedbackSubtitle: 'Tried {title}? Share how it turned out or mark if you liked it.',
    yourRating: 'Your Rating:',
    feedbackPlaceholderUser: 'Write your tasting notes, spice adjustments, or feedback...',
    feedbackPlaceholderGuest: 'Sign in with Google to post your feedback and sync favorites...',
    submitFeedback: 'Submit Feedback',
    signInAndSubmit: 'Sign in & Submit',
    saving: 'Saving...',
    feedbackSaved: 'Thank you! Your feedback has been saved.',
    feedbackMinChars: 'Please write at least 2 characters of feedback.',
    feedbackMaxChars: 'Feedback must be 600 characters or less.',
    recentNotes: 'Recent Kitchen Notes ({count})',
    loadingFeedback: 'Loading feedback...',
    noFeedbackYet: 'No feedback yet. Be the first to review {title}.',

    pantryTitle: "What's in Your Kitchen?",
    pantrySubtitle: 'Select what you have to discover what you can cook right now',
    pantrySearchPlaceholder: 'Find tomatoes, paneer, rice, chicken...',
    clear: 'Clear ({count})',
    dishesYouCanMake: 'Dishes You Can Make',
    pantryEmptyHint: 'Tap ingredients above to see matching dishes',
    recipesMatchKitchen: '{count} recipes match your kitchen',
    readyRatio: '{matched}/{total} ready',
    missingPrefix: 'Missing:',
    moreSuffix: '+{count} more',
    everyIngredientReady: 'You have every ingredient needed',
    showMoreMatches: 'Show more matches ({remaining} remaining)',

    settingsTitle: 'Settings & Likes',
    settingsSubtitle: 'Language, theme, diet & dishes you liked',
    languageHeading: 'App Language',
    displayTheme: 'Display Theme',
    darkModeOn: 'Dark Mode On',
    lightModeOn: 'Light Mode On',
    defaultDietFilter: 'Default Diet Filter',
    whatYouLiked: 'What You Liked ({count})',
    noLikedYet: 'No liked recipes yet. Tap "Like" on any dish you enjoyed!',
    savedFavoritesHeading: 'Saved Favorites ({count})',
    noFavoritesYet: 'Bookmark recipes to keep them handy here.',
    signedIn: 'Signed In',
    syncedToCloud: 'Synced to cloud',
    signOut: 'Sign Out',
    signInToSync: 'Sign in with Google to Sync',

    profileTitle: 'Chef Profile',
    guestCook: 'Guest Cook',
    homeChef: 'Home Chef',
    signInProfileHint: 'Sign in to save favorites & feedback across devices',
    signInGoogle: 'Sign in with Google',
    savedStat: 'Saved',
    likedStat: 'Liked',
    pantryStat: 'Pantry Items',
    favoritesTab: 'Favorites ({count})',
    likedTab: 'Liked ({count})',
    noFavoritesProfileHint: 'Tap the bookmark icon on any recipe to save it here.',
    noLikesProfileHint: 'Tap Like on any recipe to build your favorites taste log.',

    voiceTitle: 'Voice Kitchen Assistant',
    voiceSubtitle: 'Speak in your preferred language to pick a dish',
    voiceListening: 'Listening now... speak your craving',
    voiceThinking: 'Finding the best dishes for you...',
    voiceTapToSpeak: 'Tap the mic and ask what to cook',
    voiceInputPlaceholder: 'Or type: e.g., Spicy veg Italian pasta...',
    tryAsking: 'Try asking:',
    appliedFilter: 'Applied filter',
    recommendedRecipes: 'Recommended Recipes',
    micBlocked: 'Microphone access was blocked. Allow mic permission or type below.',
    micUnsupported:
      'Voice microphone is not supported in this browser. Type your request below instead.',
    samplePrompts: [
      'Suggest a special Veg dish from Italy',
      'Kuch spicy Indian paneer banana hai',
      'Quick 20 minute chicken dinner from Japan',
      'Unique global dish with #1 flavor',
    ],
  },

  hi: {
    navHome: 'होम',
    navRecipes: 'रेसिपीज़',
    navSpecial: 'स्पेशल',
    navKitchen: 'मेरी रसोई',
    voiceChef: 'वॉइस शेफ़',
    languageLabel: 'भाषा',
    openMenuAria: 'सेटिंग्स और पसंद की गई रेसिपीज़ खोलें',
    openProfileAria: 'प्रोफ़ाइल खोलें',
    tabHome: 'होम',
    tabRecipes: 'रेसिपीज़',
    tabSpecial: 'स्पेशल',
    tabPantry: 'रसोई',
    tabVoice: 'वॉइस',

    heroBadge: '{total}+ ग्लोबल रेसिपीज़ · {countries} देश',
    heroTitle: 'दुनिया के नंबर 1 और अनोखे देसी-विदेशी स्वाद पकाएं',
    heroSubtitle:
      'देश के हिसाब से {total}+ असली वेज और नॉन-वेज रेसिपीज़ देखें, अपनी रसोई की चीज़ों से डिश चुनें और पसंदीदा रेसिपी सेव करें।',
    askVoiceChef: 'वॉइस शेफ़ से पूछें',
    cookWithPantry: 'रसोई की चीज़ों से बनाएं',
    exploreSpecials: 'वर्ल्ड स्पेशल देखें',
    showingAllCountries: 'सभी {countries} देशों की रेसिपीज़ दिख रही हैं',
    filteredToCountry: 'सीधे {country} के व्यंजन दिख रहे हैं',
    pantryItemsSelected: '{count} सामग्री चुनी गई',
    selectPantryItems: 'अपनी रसोई की सामग्री चुनें',
    yourSavedFavorites: 'आपकी सेव की गई रेसिपीज़',
    savedFavoritesSub: 'बुकमार्क की गई रेसिपीज़ तुरंत खोलें',
    viewAll: 'सभी देखें ({count})',
    popularWorldwide: 'दुनिया भर में लोकप्रिय',
    popularInCountry: '{country} की लोकप्रिय रेसिपीज़',
    tapRecipeHint: 'किसी भी रेसिपी पर क्लिक करें — पहले सामग्री दिखेगी, फिर बनाने की विधि',
    browseAllRecipes: 'सभी रेसिपीज़ देखें',
    readyUnder40: '40 मिनट या उससे कम में तैयार',
    quickCountryPlates: '{country} की झटपट रेसिपीज़ (<= 40 मिनट)',
    fastEverydaySub: 'रोज़मर्रा के लिए 40 मिनट से कम में तैयार स्वादिष्ट व्यंजन',

    countryLabel: 'देश चुनें:',
    allCountries: 'सभी देश',
    dietAll: 'सभी',
    dietAllDishes: 'सभी डिश',
    dietVeg: 'शुद्ध शाकाहारी',
    dietNonVeg: 'नॉन-वेज',
    chefsPick: 'शेफ़ की पसंद',
    vegLabel: 'वेज',
    nonVegLabel: 'नॉन-वेज',
    recipesTitle: 'विश्व रेसिपी लाइब्रेरी',
    recipesSubtitle: 'देश, वेज या नॉन-वेज, या अपनी सेव की गई डिश से फ़िल्टर करें',
    showingMatchedCount: 'कुल {total} में से {matched} मिलीं ({shown} दिख रही हैं)',
    searchPlaceholder: 'डिश, देश या सामग्री खोजें...',
    savedButton: 'सेव ({count})',
    noRecipesMatch: 'इस फ़िल्टर से कोई रेसिपी नहीं मिली',
    noRecipesHint: 'कृपया "सभी देश" चुनें या खोज शब्द बदलकर देखें।',
    resetFilters: 'फ़िल्टर रीसेट करें',
    loadMoreRecipes: 'और रेसिपीज़ देखें ({remaining} बाकी)',

    specialEyebrow: 'स्पेशल कलेक्शन · नाम अनोखे, स्वाद में नंबर वन',
    specialTitle: 'दुनिया के अनोखे नामों वाले खास व्यंजन',
    specialSubtitle:
      'तुर्की के इमाम बायलदी से लेकर जॉर्जिया की चीज़ बोट और बिहार के लिट्टी चोखा तक — ऐसे खास वेज और नॉन-वेज पकवान जिनका नाम अलग है पर स्वाद बेमिसाल।',
    noSpecialMatch: 'इस देश और डाइट के लिए कोई स्पेशल डिश नहीं मिली',
    showAllSpecials: 'सभी स्पेशल दिखाएं',
    loadMoreSpecials: 'और स्पेशल डिश देखें ({remaining} बाकी)',

    ingredientsCount: '{count} सामग्री',
    pantryMatchCount: '{matched}/{total} रसोई में मौजूद',
    minShort: 'मिनट',
    back: 'वापस',
    like: 'पसंद',
    liked: 'पसंद किया',
    likedAchaLaga: 'अच्छा लगा (Liked)',
    markAsLiked: 'अच्छा लगा चुनें',
    save: 'सेव करें',
    saved: 'सेव्ड',
    worldSpecial: 'वर्ल्ड स्पेशल',
    totalTime: 'कुल समय',
    difficulty: 'कठिनाई',
    energy: 'ऊर्जा',
    ingredientsHeading: 'सामग्री (Ingredients)',
    ingredientsSubtitle: 'पकाने से पहले सारी सामग्री इकट्ठी कर लें',
    copyList: 'लिस्ट कॉपी करें',
    copied: 'कॉपी हो गई',
    servings: 'लोग',
    inYourPantry: 'रसोई में है',
    cookingMethod: 'बनाने की विधि',
    stepsCount: '{count} चरण',
    timerSuffix: 'मिनट टाइमर',
    timerDone: 'हो गया!',
    chefTip: 'शेफ़ टिप:',
    recipeFeedback: 'रेसिपी फ़ीडबैक',
    feedbackSubtitle: '{title} बनाकर देखा? अपना अनुभव लिखें या पसंद के रूप में चुनें।',
    yourRating: 'आपकी रेटिंग:',
    feedbackPlaceholderUser: 'स्वाद कैसा लगा, मसाले या कोई सुझाव लिखें...',
    feedbackPlaceholderGuest: 'फ़ीडबैक लिखने और सेव सिंक करने के लिए Google से साइन इन करें...',
    submitFeedback: 'फ़ीडबैक भेजें',
    signInAndSubmit: 'साइन इन करें और भेजें',
    saving: 'सेव हो रहा है...',
    feedbackSaved: 'धन्यवाद! आपका फ़ीडबैक सेव हो गया है।',
    feedbackMinChars: 'कृपया कम से कम 2 अक्षर लिखें।',
    feedbackMaxChars: 'फ़ीडबैक 600 अक्षरों से कम होना चाहिए।',
    recentNotes: 'हाल के फ़ीडबैक ({count})',
    loadingFeedback: 'फ़ीडबैक लोड हो रहा है...',
    noFeedbackYet: 'अभी तक कोई फ़ीडबैक नहीं है। {title} का पहला रिव्यू लिखें।',

    pantryTitle: 'आपकी रसोई में क्या है?',
    pantrySubtitle: 'घर में मौजूद चीज़ें चुनें और जानें अभी क्या बन सकता है',
    pantrySearchPlaceholder: 'टमाटर, पनीर, चावल, चिकन खोजें...',
    clear: 'हटाएं ({count})',
    dishesYouCanMake: 'जो डिश आप बना सकते हैं',
    pantryEmptyHint: 'मैचिंग रेसिपी देखने के लिए ऊपर सामग्री चुनें',
    recipesMatchKitchen: 'आपकी सामग्री से {count} रेसिपीज़ मेल खाती हैं',
    readyRatio: '{matched}/{total} तैयार',
    missingPrefix: 'बाकी:',
    moreSuffix: '+{count} और',
    everyIngredientReady: 'सारी ज़रूरी सामग्री आपके पास है',
    showMoreMatches: 'और मैच देखें ({remaining} बाकी)',

    settingsTitle: 'सेटिंग्स और पसंद',
    settingsSubtitle: 'भाषा, डार्क मोड, डाइट और आपको क्या अच्छा लगा',
    languageHeading: 'ऐप की भाषा (Language)',
    displayTheme: 'डिस्प्ले थीम',
    darkModeOn: 'डार्क मोड चालू',
    lightModeOn: 'लाइट मोड चालू',
    defaultDietFilter: 'डिफ़ॉल्ट डाइट फ़िल्टर',
    whatYouLiked: 'आपको क्या अच्छा लगा ({count})',
    noLikedYet: 'अभी कोई रेसिपी लाइक नहीं की गई है। किसी डिश पर "पसंद" दबाएं!',
    savedFavoritesHeading: 'सेव की गई पसंदीदा ({count})',
    noFavoritesYet: 'आसान पहुंच के लिए रेसिपी बुकमार्क करें।',
    signedIn: 'साइन इन है',
    syncedToCloud: 'क्लाउड से सिंक',
    signOut: 'साइन आउट',
    signInToSync: 'सिंक के लिए Google से साइन इन करें',

    profileTitle: 'शेफ़ प्रोफ़ाइल',
    guestCook: 'अतिथि रसोइया',
    homeChef: 'होम शेफ़',
    signInProfileHint: 'सभी डिवाइस पर पसंदीदा और फ़ीडबैक सेव करने के लिए साइन इन करें',
    signInGoogle: 'Google से साइन इन करें',
    savedStat: 'सेव्ड',
    likedStat: 'पसंद',
    pantryStat: 'रसोई सामग्री',
    favoritesTab: 'पसंदीदा ({count})',
    likedTab: 'अच्छा लगा ({count})',
    noFavoritesProfileHint: 'रेसिपी सेव करने के लिए बुकमार्क आइकन पर टैप करें।',
    noLikesProfileHint: 'अपनी पसंद की लिस्ट बनाने के लिए रेसिपी पर लाइक दबाएं।',

    voiceTitle: 'वॉइस किचन असिस्टेंट',
    voiceSubtitle: 'अपनी भाषा में बोलकर डिश चुनने में मदद पाएं',
    voiceListening: 'सुन रहा हूँ... बताइए क्या बनाना है',
    voiceThinking: 'आपके लिए बेहतरीन रेसिपी ढूंढ रहा हूँ...',
    voiceTapToSpeak: 'माइक दबाएं और अपनी पसंद बोलें',
    voiceInputPlaceholder: 'या लिखें: जैसे, कुछ स्पाइसी पनीर बनाना है...',
    tryAsking: 'ये पूछकर देखें:',
    appliedFilter: 'फ़िल्टर लागू',
    recommendedRecipes: 'सुझाई गई रेसिपीज़',
    micBlocked: 'माइक की अनुमति बंद है। अनुमति दें या नीचे टाइप करें।',
    micUnsupported: 'इस ब्राउज़र में वॉइस माइक उपलब्ध नहीं है। कृपया नीचे टाइप करें।',
    samplePrompts: [
      'इटली की कोई स्पेशल वेज डिश बताओ',
      'कुछ स्पाइसी इंडियन पनीर बनाना है',
      'जापान से 20 मिनट में बनने वाला चिकन डिनर',
      'दुनिया की कोई नंबर वन अनोखी डिश दिखाओ',
    ],
  },

  hinglish: {
    navHome: 'Home',
    navRecipes: 'Recipes',
    navSpecial: 'Special',
    navKitchen: 'Meri Kitchen',
    voiceChef: 'Voice Chef',
    languageLabel: 'Language',
    openMenuAria: 'Settings aur liked recipes menu kholein',
    openProfileAria: 'User profile kholein',
    tabHome: 'Home',
    tabRecipes: 'Recipes',
    tabSpecial: 'Special',
    tabPantry: 'Kitchen',
    tabVoice: 'Voice',

    heroBadge: '{total}+ Global Recipes · {countries} Countries',
    heroTitle: 'Duniya Ke Number 1 Aur Unique Swad Ghar Par Banayein',
    heroSubtitle:
      'Country ke hisab se {total}+ asli Veg aur Non-Veg recipes dekhein, kitchen ke saman se dish chunein aur apni favorite recipes save karein.',
    askVoiceChef: 'Voice Chef Se Puchein',
    cookWithPantry: 'Ghar Ke Saman Se Banayein',
    exploreSpecials: 'World Specials Dekhein',
    showingAllCountries: 'Sabhi {countries} countries ki recipes dikh rahi hain',
    filteredToCountry: 'Abhi sirf {country} ki recipes filter hain',
    pantryItemsSelected: '{count} Kitchen Items Selected',
    selectPantryItems: 'Kitchen Ka Saman Chunein',
    yourSavedFavorites: 'Aapki Saved Favorites',
    savedFavoritesSub: 'Bookmark ki hui recipes turant dekhein',
    viewAll: 'Sab dekhein ({count})',
    popularWorldwide: 'Duniya Bhar Mein Popular',
    popularInCountry: '{country} Ki Popular Recipes',
    tapRecipeHint: 'Recipe par click karein — pehle ingredients dikhenge, fir banane ki vidhi',
    browseAllRecipes: 'Saari recipes dekhein',
    readyUnder40: '40 Minute Ya Usse Kam Mein Taiyar',
    quickCountryPlates: '{country} Ki Jhatpat Dishes (<= 40 min)',
    fastEverydaySub: 'Roz ke liye 40 minute ke andar taiyar swadisht khana',

    countryLabel: 'Country:',
    allCountries: 'All Countries',
    dietAll: 'Sabhi',
    dietAllDishes: 'All Dishes',
    dietVeg: 'Pure Veg',
    dietNonVeg: 'Non-Veg',
    chefsPick: "Chef's Pick",
    vegLabel: 'Veg',
    nonVegLabel: 'Non-Veg',
    recipesTitle: 'Global Recipe Library',
    recipesSubtitle: 'Country, Veg ya Non-Veg, ya apni saved favorites se filter karein',
    showingMatchedCount: 'Total {total} mein se {matched} match ({shown} dikh rahi hain)',
    searchPlaceholder: 'Dish, country, ya ingredient search karein...',
    savedButton: 'Saved ({count})',
    noRecipesMatch: 'Is filter se koi recipe nahi mili',
    noRecipesHint: 'All Countries chunein ya search filter clear karke dekhein.',
    resetFilters: 'Filters Reset Karein',
    loadMoreRecipes: 'Aur Recipes Dekhein ({remaining} baki)',

    specialEyebrow: 'Special Collection · Naam Alag, Swad Mein #1',
    specialTitle: 'Unique Regional Naam Wali Khas Dishes',
    specialSubtitle:
      'Turkey ki “Imam Bayildi” se lekar Georgia ki cheese boat aur Bihar ke Litti Chokha tak — aisi Veg & Non-Veg recipes jinka naam alag aur swad number one hai.',
    noSpecialMatch: 'Is country aur diet filter ke liye koi Special dish nahi mili',
    showAllSpecials: 'Sabhi Specials Dikhao',
    loadMoreSpecials: 'Aur Special Dishes Dekhein ({remaining} baki)',

    ingredientsCount: '{count} ingredients',
    pantryMatchCount: '{matched}/{total} kitchen mein hai',
    minShort: 'min',
    back: 'Back',
    like: 'Like',
    liked: 'Liked',
    likedAchaLaga: 'Acha Laga (Liked)',
    markAsLiked: 'Acha Laga Mark Karein',
    save: 'Save',
    saved: 'Saved',
    worldSpecial: 'World Special',
    totalTime: 'Total Time',
    difficulty: 'Difficulty',
    energy: 'Calories',
    ingredientsHeading: 'Ingredients (Samagri)',
    ingredientsSubtitle: 'Pakane se pehle saari samagri ready rakh lein',
    copyList: 'List Copy Karein',
    copied: 'Copy Ho Gayi',
    servings: 'Servings',
    inYourPantry: 'Aapki kitchen mein hai',
    cookingMethod: 'Banane Ki Vidhi',
    stepsCount: '{count} steps',
    timerSuffix: 'min timer',
    timerDone: 'Ho Gaya!',
    chefTip: 'Chef tip:',
    recipeFeedback: 'Recipe Feedback',
    feedbackSubtitle: '{title} try kiya? Batayein kaisa bana ya Like karein.',
    yourRating: 'Aapki Rating:',
    feedbackPlaceholderUser: 'Apna feedback ya taste notes likhein...',
    feedbackPlaceholderGuest: 'Feedback dene aur sync karne ke liye Google se sign in karein...',
    submitFeedback: 'Feedback Bhejein',
    signInAndSubmit: 'Sign in & Submit',
    saving: 'Save ho raha hai...',
    feedbackSaved: 'Shukriya! Aapka feedback save ho gaya hai.',
    feedbackMinChars: 'Kam se kam 2 letters likhein.',
    feedbackMaxChars: 'Feedback 600 characters se kam hona chahiye.',
    recentNotes: 'Logo Ke Feedback ({count})',
    loadingFeedback: 'Feedback load ho raha hai...',
    noFeedbackYet: 'Abhi koi feedback nahi hai. {title} par pehla review dein.',

    pantryTitle: 'Aapki Kitchen Mein Kya Hai?',
    pantrySubtitle: 'Jo jo chiz ghar mein hai select karein aur dekhein kya ban sakta hai',
    pantrySearchPlaceholder: 'Tamatar, paneer, chawal, chicken dhundhein...',
    clear: 'Clear ({count})',
    dishesYouCanMake: 'Ye Dishes Ban Sakti Hain',
    pantryEmptyHint: 'Matching dishes dekhne ke liye upar saman select karein',
    recipesMatchKitchen: 'Aapki kitchen se {count} recipes match hoti hain',
    readyRatio: '{matched}/{total} ready',
    missingPrefix: 'Chahiye:',
    moreSuffix: '+{count} aur',
    everyIngredientReady: 'Saari zaroori chizein aapke paas hain',
    showMoreMatches: 'Aur matches dekhein ({remaining} baki)',

    settingsTitle: 'Settings & Acha Laga',
    settingsSubtitle: 'Language, dark mode, diet aur jo aapko acha laga',
    languageHeading: 'App Language (Bhasha)',
    displayTheme: 'Display Theme',
    darkModeOn: 'Dark Mode On',
    lightModeOn: 'Light Mode On',
    defaultDietFilter: 'Default Diet Filter',
    whatYouLiked: 'Jo Aapko Acha Laga ({count})',
    noLikedYet: 'Abhi koi recipe like nahi hui. Kisi dish par "Like" tap karein!',
    savedFavoritesHeading: 'Saved Favorites ({count})',
    noFavoritesYet: 'Recipes bookmark karein taaki yahan turant mil sakein.',
    signedIn: 'Signed In',
    syncedToCloud: 'Cloud se synced',
    signOut: 'Sign Out',
    signInToSync: 'Sync karne ke liye Google se Sign in karein',

    profileTitle: 'Chef Profile',
    guestCook: 'Guest Cook',
    homeChef: 'Home Chef',
    signInProfileHint: 'Favorites aur feedback sync rakhne ke liye Google se sign in karein',
    signInGoogle: 'Google se Sign in karein',
    savedStat: 'Saved',
    likedStat: 'Acha Laga',
    pantryStat: 'Kitchen Items',
    favoritesTab: 'Favorites ({count})',
    likedTab: 'Acha Laga ({count})',
    noFavoritesProfileHint: 'Save karne ke liye kisi bhi recipe par bookmark tap karein.',
    noLikesProfileHint: 'Apni pasand log karne ke liye recipe par Like tap karein.',

    voiceTitle: 'Voice Kitchen Assistant',
    voiceSubtitle: 'Apni bhasha mein bolkar recipe choose karne mein madad lein',
    voiceListening: 'Sun raha hoon... boliye kya khana hai',
    voiceThinking: 'Best recipes dhundh raha hoon...',
    voiceTapToSpeak: 'Mic dabakar apni pasand bolein',
    voiceInputPlaceholder: 'Ya type karein: jaise, kuch spicy paneer banana hai...',
    tryAsking: 'Ye bolkar try karein:',
    appliedFilter: 'Filter laga diya',
    recommendedRecipes: 'Recommended Recipes',
    micBlocked: 'Mic permission blocked hai. Permission dein ya niche type karein.',
    micUnsupported: 'Is browser mein mic support nahi hai. Niche type karke puchein.',
    samplePrompts: [
      'Italy ki koi special Veg dish suggest karo',
      'Kuch spicy Indian paneer banana hai',
      'Japan se 20 minute mein chicken dinner',
      'Duniya ki koi number one unique dish dikhao',
    ],
  },

  es: {
    navHome: 'Inicio',
    navRecipes: 'Recetas',
    navSpecial: 'Especiales',
    navKitchen: 'Mi Cocina',
    voiceChef: 'Voz Chef',
    languageLabel: 'Idioma',
    openMenuAria: 'Abrir menú de ajustes y favoritos',
    openProfileAria: 'Abrir perfil de usuario',
    tabHome: 'Inicio',
    tabRecipes: 'Recetas',
    tabSpecial: 'Especiales',
    tabPantry: 'Despensa',
    tabVoice: 'Voz',

    heroBadge: '{total}+ Recetas Globales · {countries} Países',
    heroTitle: 'Cocina Favoritos del Mundo y Platos Regionales Únicos',
    heroSubtitle:
      'Explora {total}+ recetas auténticas Veg y No-Veg por país, combina lo que tienes en tu cocina y guarda tus platos favoritos.',
    askVoiceChef: 'Preguntar al Chef de Voz',
    cookWithPantry: 'Cocinar Con Lo Que Tengo',
    exploreSpecials: 'Explorar Especiales',
    showingAllCountries: 'Mostrando platos de los {countries} países',
    filteredToCountry: 'Filtrado a la cocina de {country}',
    pantryItemsSelected: '{count} Ingredientes Seleccionados',
    selectPantryItems: 'Elige Ingredientes de tu Despensa',
    yourSavedFavorites: 'Tus Favoritos Guardados',
    savedFavoritesSub: 'Acceso rápido a las recetas que marcaste',
    viewAll: 'Ver todo ({count})',
    popularWorldwide: 'Populares en el Mundo',
    popularInCountry: 'Populares en {country}',
    tapRecipeHint: 'Toca una receta para ver primero los ingredientes y luego los pasos',
    browseAllRecipes: 'Ver todas las recetas',
    readyUnder40: 'Listo en 40 Minutos o Menos',
    quickCountryPlates: 'Platos Rápidos de {country} (<= 40 min)',
    fastEverydaySub: 'Cocina diaria rápida en menos de 40 minutos',

    countryLabel: 'País:',
    allCountries: 'Todos los Países',
    dietAll: 'Todo',
    dietAllDishes: 'Todos',
    dietVeg: 'Vegetariano',
    dietNonVeg: 'Con Carne',
    chefsPick: 'Al Azar',
    vegLabel: 'Veg',
    nonVegLabel: 'No-Veg',
    recipesTitle: 'Biblioteca Global de Recetas',
    recipesSubtitle: 'Filtra por país, dieta o tus favoritos guardados',
    showingMatchedCount: 'Mostrando {shown} de {matched} ({total} en total)',
    searchPlaceholder: 'Buscar plato, país o ingrediente...',
    savedButton: 'Guardados ({count})',
    noRecipesMatch: 'No hay recetas con estos filtros',
    noRecipesHint: 'Prueba elegir Todos los Países o limpiar tu búsqueda.',
    resetFilters: 'Restablecer Filtros',
    loadMoreRecipes: 'Cargar Más Recetas ({remaining} restantes)',

    specialEyebrow: 'Colección Especial · Nombres Únicos, Sabor #1',
    specialTitle: 'Nombres Regionales Únicos que Debes Probar',
    specialSubtitle:
      'Desde la berenjena “El Imán se Desmayó” de Turquía hasta el barco de queso de Georgia y el Litti Chokha de Bihar: clásicos extraordinarios.',
    noSpecialMatch: 'No hay platos especiales para este país y dieta',
    showAllSpecials: 'Ver Todos los Especiales',
    loadMoreSpecials: 'Cargar Más Especiales ({remaining} restantes)',

    ingredientsCount: '{count} ingredientes',
    pantryMatchCount: '{matched}/{total} en despensa',
    minShort: 'min',
    back: 'Volver',
    like: 'Me gusta',
    liked: 'Te gusta',
    likedAchaLaga: 'Me Encantó (Liked)',
    markAsLiked: 'Marcar Me Gusta',
    save: 'Guardar',
    saved: 'Guardado',
    worldSpecial: 'Especial Mundial',
    totalTime: 'Tiempo Total',
    difficulty: 'Dificultad',
    energy: 'Calorías',
    ingredientsHeading: 'Ingredientes',
    ingredientsSubtitle: 'Reúne todo primero antes de encender el fuego',
    copyList: 'Copiar Lista',
    copied: 'Copiado',
    servings: 'Porciones',
    inYourPantry: 'En tu despensa',
    cookingMethod: 'Preparación',
    stepsCount: '{count} pasos',
    timerSuffix: 'min timer',
    timerDone: '¡Listo!',
    chefTip: 'Consejo del chef:',
    recipeFeedback: 'Opiniones de la Receta',
    feedbackSubtitle: '¿Probaste {title}? Comparte tu experiencia o dale me gusta.',
    yourRating: 'Tu Calificación:',
    feedbackPlaceholderUser: 'Escribe tus notas de sabor o ajustes de especias...',
    feedbackPlaceholderGuest: 'Inicia sesión con Google para publicar tu opinión...',
    submitFeedback: 'Enviar Opinión',
    signInAndSubmit: 'Iniciar sesión y Enviar',
    saving: 'Guardando...',
    feedbackSaved: '¡Gracias! Tu opinión ha sido guardada.',
    feedbackMinChars: 'Escribe al menos 2 caracteres.',
    feedbackMaxChars: 'Máximo 600 caracteres.',
    recentNotes: 'Notas Recientes ({count})',
    loadingFeedback: 'Cargando opiniones...',
    noFeedbackYet: 'Aún no hay opiniones. Sé el primero en reseñar {title}.',

    pantryTitle: '¿Qué hay en tu Cocina?',
    pantrySubtitle: 'Selecciona lo que tienes para descubrir qué puedes cocinar ahora',
    pantrySearchPlaceholder: 'Buscar tomate, paneer, arroz, pollo...',
    clear: 'Limpiar ({count})',
    dishesYouCanMake: 'Platos que Puedes Preparar',
    pantryEmptyHint: 'Toca ingredientes arriba para ver recetas compatibles',
    recipesMatchKitchen: '{count} recetas coinciden con tu cocina',
    readyRatio: '{matched}/{total} listo',
    missingPrefix: 'Falta:',
    moreSuffix: '+{count} más',
    everyIngredientReady: 'Tienes todos los ingredientes necesarios',
    showMoreMatches: 'Mostrar más ({remaining} restantes)',

    settingsTitle: 'Ajustes y Favoritos',
    settingsSubtitle: 'Idioma, tema, dieta y platos que te gustaron',
    languageHeading: 'Idioma de la App',
    displayTheme: 'Tema Visual',
    darkModeOn: 'Modo Oscuro Activo',
    lightModeOn: 'Modo Claro Activo',
    defaultDietFilter: 'Filtro de Dieta Predeterminado',
    whatYouLiked: 'Lo que te Gustó ({count})',
    noLikedYet: 'Aún no diste me gusta a ninguna receta.',
    savedFavoritesHeading: 'Favoritos Guardados ({count})',
    noFavoritesYet: 'Guarda recetas para tenerlas a mano aquí.',
    signedIn: 'Conectado',
    syncedToCloud: 'Sincronizado en la nube',
    signOut: 'Cerrar Sesión',
    signInToSync: 'Inicia sesión con Google para sincronizar',

    profileTitle: 'Perfil de Chef',
    guestCook: 'Cocinero Invitado',
    homeChef: 'Chef en Casa',
    signInProfileHint: 'Inicia sesión para guardar favoritos y reseñas entre dispositivos',
    signInGoogle: 'Iniciar sesión con Google',
    savedStat: 'Guardados',
    likedStat: 'Me gusta',
    pantryStat: 'Despensa',
    favoritesTab: 'Favoritos ({count})',
    likedTab: 'Me gusta ({count})',
    noFavoritesProfileHint: 'Toca el marcador en cualquier receta para guardarla aquí.',
    noLikesProfileHint: 'Toca Me gusta en cualquier receta para registrar tus gustos.',

    voiceTitle: 'Asistente de Cocina por Voz',
    voiceSubtitle: 'Habla en tu idioma para elegir qué cocinar',
    voiceListening: 'Escuchando... di qué se te antoja',
    voiceThinking: 'Buscando los mejores platos para ti...',
    voiceTapToSpeak: 'Toca el micrófono y pregunta qué cocinar',
    voiceInputPlaceholder: 'O escribe: ej., pasta italiana vegetariana picante...',
    tryAsking: 'Prueba preguntar:',
    appliedFilter: 'Filtro aplicado',
    recommendedRecipes: 'Recetas Recomendadas',
    micBlocked: 'Permiso de micrófono bloqueado. Habilítalo o escribe abajo.',
    micUnsupported: 'El micrófono no es compatible en este navegador. Escribe abajo.',
    samplePrompts: [
      'Sugiere un plato vegetariano especial de Italia',
      'Algo picante con paneer de la India',
      'Cena rápida de pollo de Japón en 20 minutos',
      'Un plato único mundial con sabor número uno',
    ],
  },

  fr: {
    navHome: 'Accueil',
    navRecipes: 'Recettes',
    navSpecial: 'Spécialités',
    navKitchen: 'Ma Cuisine',
    voiceChef: 'Chef Vocal',
    languageLabel: 'Langue',
    openMenuAria: 'Ouvrir les paramètres et plats aimés',
    openProfileAria: 'Ouvrir le profil',
    tabHome: 'Accueil',
    tabRecipes: 'Recettes',
    tabSpecial: 'Spécialités',
    tabPantry: 'Garde-manger',
    tabVoice: 'Voix',

    heroBadge: '{total}+ Recettes Mondiales · {countries} Pays',
    heroTitle: 'Cuisinez les Classiques du Monde & Trésors Régionaux',
    heroSubtitle:
      'Parcourez {total}+ recettes végétariennes et non-végétariennes par pays, utilisez vos ingrédients et enregistrez vos coups de cœur.',
    askVoiceChef: 'Demander au Chef Vocal',
    cookWithPantry: 'Cuisiner Avec Mon Placard',
    exploreSpecials: 'Explorer les Spécialités',
    showingAllCountries: 'Recettes de tous les {countries} pays',
    filteredToCountry: 'Filtré sur la cuisine : {country}',
    pantryItemsSelected: '{count} Ingrédients Choisis',
    selectPantryItems: 'Choisir Vos Ingrédients',
    yourSavedFavorites: 'Vos Recettes Enregistrées',
    savedFavoritesSub: 'Accès rapide à vos favoris',
    viewAll: 'Tout voir ({count})',
    popularWorldwide: 'Populaires dans le Monde',
    popularInCountry: 'Populaires : {country}',
    tapRecipeHint: 'Touchez une recette : ingrédients d’abord, puis préparation étape par étape',
    browseAllRecipes: 'Voir toutes les recettes',
    readyUnder40: 'Prêt en 40 Minutes ou Moins',
    quickCountryPlates: 'Plats Rapides ({country}, <= 40 min)',
    fastEverydaySub: 'Cuisine du quotidien prête en moins de 40 minutes',

    countryLabel: 'Pays :',
    allCountries: 'Tous les Pays',
    dietAll: 'Tout',
    dietAllDishes: 'Tous les Plats',
    dietVeg: 'Végétarien',
    dietNonVeg: 'Non-Vég',
    chefsPick: 'Au Hasard',
    vegLabel: 'Vég',
    nonVegLabel: 'Non-Vég',
    recipesTitle: 'Bibliothèque Mondiale de Recettes',
    recipesSubtitle: 'Filtrez par pays, régime ou vos favoris enregistrés',
    showingMatchedCount: '{shown} sur {matched} trouvées ({total} au total)',
    searchPlaceholder: 'Chercher un plat, pays ou ingrédient...',
    savedButton: 'Sauvés ({count})',
    noRecipesMatch: 'Aucune recette ne correspond à ces filtres',
    noRecipesHint: 'Essayez « Tous les Pays » ou effacez votre recherche.',
    resetFilters: 'Réinitialiser',
    loadMoreRecipes: 'Charger Plus ({remaining} restantes)',

    specialEyebrow: 'Collection Spéciale · Noms Uniques, Goût #1',
    specialTitle: 'Noms Régionaux Uniques à Goûter Absolument',
    specialSubtitle:
      'De l’aubergine « L’Imam s’est évanoui » en Turquie au bateau au fromage de Géorgie et au Litti Chokha du Bihar.',
    noSpecialMatch: 'Aucune spécialité pour ce pays et ce régime',
    showAllSpecials: 'Voir Toutes les Spécialités',
    loadMoreSpecials: 'Charger Plus ({remaining} restantes)',

    ingredientsCount: '{count} ingrédients',
    pantryMatchCount: '{matched}/{total} en cuisine',
    minShort: 'min',
    back: 'Retour',
    like: "J'aime",
    liked: 'Aimé',
    likedAchaLaga: 'Coup de Cœur',
    markAsLiked: 'Aimer cette recette',
    save: 'Sauver',
    saved: 'Sauvé',
    worldSpecial: 'Spécialité Mondiale',
    totalTime: 'Temps Total',
    difficulty: 'Difficulté',
    energy: 'Calories',
    ingredientsHeading: 'Ingrédients',
    ingredientsSubtitle: 'Rassemblez tout avant de chauffer la poêle',
    copyList: 'Copier la Liste',
    copied: 'Copié',
    servings: 'Portions',
    inYourPantry: 'Dans votre placard',
    cookingMethod: 'Préparation',
    stepsCount: '{count} étapes',
    timerSuffix: 'min chrono',
    timerDone: 'Terminé !',
    chefTip: 'Astuce du chef :',
    recipeFeedback: 'Avis sur la Recette',
    feedbackSubtitle: 'Vous avez essayé {title} ? Partagez votre avis.',
    yourRating: 'Votre Note :',
    feedbackPlaceholderUser: 'Notez vos impressions ou ajustements d’épices...',
    feedbackPlaceholderGuest: 'Connectez-vous avec Google pour publier votre avis...',
    submitFeedback: 'Envoyer l’Avis',
    signInAndSubmit: 'Se connecter & Envoyer',
    saving: 'Enregistrement...',
    feedbackSaved: 'Merci ! Votre avis a été enregistré.',
    feedbackMinChars: 'Veuillez écrire au moins 2 caractères.',
    feedbackMaxChars: 'Maximum 600 caractères.',
    recentNotes: 'Notes Récentes ({count})',
    loadingFeedback: 'Chargement des avis...',
    noFeedbackYet: 'Aucun avis pour le moment sur {title}.',

    pantryTitle: 'Dans Votre Cuisine',
    pantrySubtitle: 'Sélectionnez ce que vous avez pour voir quoi cuisiner',
    pantrySearchPlaceholder: 'Tomates, paneer, riz, poulet...',
    clear: 'Effacer ({count})',
    dishesYouCanMake: 'Plats Possibles',
    pantryEmptyHint: 'Touchez des ingrédients ci-dessus pour voir les recettes',
    recipesMatchKitchen: '{count} recettes correspondent',
    readyRatio: '{matched}/{total} prêt',
    missingPrefix: 'Manque :',
    moreSuffix: '+{count} de plus',
    everyIngredientReady: 'Vous avez tous les ingrédients nécessaires',
    showMoreMatches: 'Afficher plus ({remaining} restantes)',

    settingsTitle: 'Paramètres & Coups de Cœur',
    settingsSubtitle: 'Langue, thème, régime et plats aimés',
    languageHeading: 'Langue de l’Application',
    displayTheme: 'Thème d’Affichage',
    darkModeOn: 'Mode Sombre Activé',
    lightModeOn: 'Mode Clair Activé',
    defaultDietFilter: 'Régime par Défaut',
    whatYouLiked: 'Ce que Vous Avez Aimé ({count})',
    noLikedYet: 'Aucune recette aimée pour le moment.',
    savedFavoritesHeading: 'Favoris Enregistrés ({count})',
    noFavoritesYet: 'Enregistrez des recettes pour les retrouver ici.',
    signedIn: 'Connecté',
    syncedToCloud: 'Synchronisé dans le cloud',
    signOut: 'Déconnexion',
    signInToSync: 'Se connecter avec Google',

    profileTitle: 'Profil Chef',
    guestCook: 'Cuisinier Invité',
    homeChef: 'Chef Maison',
    signInProfileHint: 'Connectez-vous pour synchroniser vos favoris et avis',
    signInGoogle: 'Se connecter avec Google',
    savedStat: 'Sauvés',
    likedStat: 'Aimés',
    pantryStat: 'Placard',
    favoritesTab: 'Favoris ({count})',
    likedTab: 'Aimés ({count})',
    noFavoritesProfileHint: 'Touchez le signet sur une recette pour la sauver.',
    noLikesProfileHint: 'Touchez J’aime pour garder une trace de vos coups de cœur.',

    voiceTitle: 'Assistant Culinaire Vocal',
    voiceSubtitle: 'Parlez dans votre langue pour choisir un plat',
    voiceListening: 'Écoute en cours... dites votre envie',
    voiceThinking: 'Recherche des meilleurs plats...',
    voiceTapToSpeak: 'Appuyez sur le micro pour demander',
    voiceInputPlaceholder: 'Ou écrivez : ex., pâtes italiennes végétariennes...',
    tryAsking: 'Exemples à essayer :',
    appliedFilter: 'Filtre appliqué',
    recommendedRecipes: 'Recettes Recommandées',
    micBlocked: 'Accès au micro bloqué. Autorisez-le ou écrivez ci-dessous.',
    micUnsupported: 'Microphone non pris en charge ici. Écrivez ci-dessous.',
    samplePrompts: [
      'Suggère un plat végétarien spécial d’Italie',
      'Quelque chose d’épicé avec du paneer indien',
      'Dîner rapide au poulet du Japon en 20 min',
      'Un plat mondial unique au goût numéro un',
    ],
  },
};

const COUNTRY_NAMES: Partial<Record<AppLanguage, Record<string, string>>> = {
  hi: {
    Argentina: 'अर्जेंटीना',
    Brazil: 'ब्राज़ील',
    China: 'चीन',
    Egypt: 'मिस्र',
    Ethiopia: 'इथियोपिया',
    France: 'फ़्रांस',
    Georgia: 'जॉर्जिया',
    Germany: 'जर्मनी',
    Greece: 'ग्रीस',
    India: 'भारत',
    Indonesia: 'इंडोनेशिया',
    Iran: 'ईरान',
    Italy: 'इटली',
    Japan: 'जापान',
    Korea: 'कोरिया',
    Lebanon: 'लेबनान',
    Malaysia: 'मलेशिया',
    Mexico: 'मेक्सिको',
    Morocco: 'मोरक्को',
    Nepal: 'नेपाल',
    Pakistan: 'पाकिस्तान',
    Peru: 'पेरू',
    Poland: 'पोलैंड',
    Spain: 'स्पेन',
    'Sri Lanka': 'श्रीलंका',
    Thailand: 'थाईलैंड',
    Turkey: 'तुर्की',
    'United Kingdom': 'यूके',
    'United States': 'अमेरिका',
    Vietnam: 'वियतनाम',
  },
  es: {
    Argentina: 'Argentina',
    Brazil: 'Brasil',
    China: 'China',
    Egypt: 'Egipto',
    Ethiopia: 'Etiopía',
    France: 'Francia',
    Georgia: 'Georgia',
    Germany: 'Alemania',
    Greece: 'Grecia',
    India: 'India',
    Indonesia: 'Indonesia',
    Iran: 'Irán',
    Italy: 'Italia',
    Japan: 'Japón',
    Korea: 'Corea',
    Lebanon: 'Líbano',
    Malaysia: 'Malasia',
    Mexico: 'México',
    Morocco: 'Marruecos',
    Nepal: 'Nepal',
    Pakistan: 'Pakistán',
    Peru: 'Perú',
    Poland: 'Polonia',
    Spain: 'España',
    'Sri Lanka': 'Sri Lanka',
    Thailand: 'Tailandia',
    Turkey: 'Turquía',
    'United Kingdom': 'Reino Unido',
    'United States': 'Estados Unidos',
    Vietnam: 'Vietnam',
  },
  fr: {
    Argentina: 'Argentine',
    Brazil: 'Brésil',
    China: 'Chine',
    Egypt: 'Égypte',
    Ethiopia: 'Éthiopie',
    France: 'France',
    Georgia: 'Géorgie',
    Germany: 'Allemagne',
    Greece: 'Grèce',
    India: 'Inde',
    Indonesia: 'Indonésie',
    Iran: 'Iran',
    Italy: 'Italie',
    Japan: 'Japon',
    Korea: 'Corée',
    Lebanon: 'Liban',
    Malaysia: 'Malaisie',
    Mexico: 'Mexique',
    Morocco: 'Maroc',
    Nepal: 'Népal',
    Pakistan: 'Pakistan',
    Peru: 'Pérou',
    Poland: 'Pologne',
    Spain: 'Espagne',
    'Sri Lanka': 'Sri Lanka',
    Thailand: 'Thaïlande',
    Turkey: 'Turquie',
    'United Kingdom': 'Royaume-Uni',
    'United States': 'États-Unis',
    Vietnam: 'Vietnam',
  },
};

const DIFFICULTY_LABELS: Record<AppLanguage, Record<Recipe['difficulty'], string>> = {
  en: { Easy: 'Easy', Medium: 'Medium', Chef: 'Chef' },
  hi: { Easy: 'आसान', Medium: 'मध्यम', Chef: 'शेफ़' },
  hinglish: { Easy: 'Asaan', Medium: 'Medium', Chef: 'Chef' },
  es: { Easy: 'Fácil', Medium: 'Media', Chef: 'Chef' },
  fr: { Easy: 'Facile', Medium: 'Moyen', Chef: 'Chef' },
};

export function formatT(template: string, vars: Record<string, string | number>): string {
  return Object.entries(vars).reduce(
    (acc, [key, value]) => acc.replaceAll(`{${key}}`, String(value)),
    template,
  );
}

export function translateCountry(country: string, language: AppLanguage): string {
  if (country === 'All') return TRANSLATIONS[language].allCountries;
  return COUNTRY_NAMES[language]?.[country] ?? country;
}

export function translateDifficulty(
  difficulty: Recipe['difficulty'],
  language: AppLanguage,
): string {
  return DIFFICULTY_LABELS[language]?.[difficulty] ?? difficulty;
}
