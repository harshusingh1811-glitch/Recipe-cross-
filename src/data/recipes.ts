import type { Recipe } from '../types';
import { DISH_PHOTOS, resolveDishPhotoUrl } from './dishPhotos';
import { getResearchedDishPhoto } from './dishPhotosByName';
import { buildGlobalCatalog } from './globalCatalog';

export const HERO_BANNER_IMAGE = DISH_PHOTOS.heroFeast;

export interface PantryCategory {
  category: string;
  items: { key: string; label: string }[];
}

export const PANTRY_CATEGORIES: PantryCategory[] = [
  {
    category: 'Vegetables & Fresh Produce',
    items: [
      { key: 'tomato', label: 'Tomatoes' },
      { key: 'onion', label: 'Onions' },
      { key: 'garlic', label: 'Garlic' },
      { key: 'potato', label: 'Potatoes' },
      { key: 'eggplant', label: 'Eggplant (Brinjal)' },
      { key: 'spinach', label: 'Spinach' },
      { key: 'bell-pepper', label: 'Bell Peppers' },
      { key: 'mushroom', label: 'Mushrooms' },
      { key: 'zucchini', label: 'Zucchini' },
      { key: 'lemon', label: 'Lemon / Lime' },
    ],
  },
  {
    category: 'Proteins & Dairy',
    items: [
      { key: 'paneer', label: 'Paneer' },
      { key: 'cheese', label: 'Cheese (Mozzarella / Pecorino)' },
      { key: 'butter', label: 'Butter / Ghee' },
      { key: 'cream', label: 'Heavy Cream / Yogurt' },
      { key: 'chickpeas', label: 'Chickpeas / Lentils' },
      { key: 'tofu', label: 'Tofu' },
      { key: 'chicken', label: 'Chicken' },
      { key: 'beef', label: 'Beef / Lamb' },
      { key: 'fish', label: 'Fish / Seafood' },
      { key: 'egg', label: 'Eggs' },
    ],
  },
  {
    category: 'Grains, Noodles & Breads',
    items: [
      { key: 'rice', label: 'Basmati / Jasmine Rice' },
      { key: 'pasta', label: 'Spaghetti / Pasta' },
      { key: 'noodles', label: 'Egg / Rice Noodles' },
      { key: 'flour', label: 'Wheat Flour / Maida' },
      { key: 'bread', label: 'Flatbread / Pita' },
      { key: 'rice-cakes', label: 'Rice Cakes (Tteok)' },
    ],
  },
  {
    category: 'Pantry & Aromatics',
    items: [
      { key: 'coconut-milk', label: 'Coconut Milk' },
      { key: 'olive-oil', label: 'Olive Oil' },
      { key: 'soy-sauce', label: 'Soy Sauce' },
      { key: 'cashews', label: 'Cashews / Walnuts' },
      { key: 'chili', label: 'Chili / Gochujang' },
      { key: 'warm-spices', label: 'Garam Masala / Cumin' },
    ],
  },
];

export const FLAGSHIP_RECIPES: Recipe[] = [
  {
    id: 'imam-bayildi',
    title: 'Imam Bayildi',
    nativeName: 'İmam Bayıldı ("The Imam Fainted")',
    country: 'Turkey',
    region: 'Anatolia',
    diet: 'veg',
    isSpecial: true,
    specialTagline: 'Silky olive-oil roasted aubergine stuffed with caramelized onions & blistered tomatoes',
    originStory:
      'Legend in Istanbul says an Ottoman imam fainted with sheer delight—or at the cost of the finest olive oil—when his wife served this melt-in-the-mouth pure vegetarian dish.',
    description:
      'Halved eggplants scored and slow-braised in extra-virgin olive oil with sweet caramelized onions, garlic, sweet paprika, and jewel-like tomatoes.',
    prepMinutes: 15,
    cookMinutes: 45,
    servings: 4,
    difficulty: 'Easy',
    calories: 310,
    imageUrl: '/src/assets/images/special_imam_bayildi_1797565758616.jpg',
    artworkVariant: 'aubergine',
    accentTone: '#B45309',
    ingredients: [
      { name: 'Medium purple eggplants', amount: 4, unit: 'whole', pantryKey: 'eggplant', note: 'halved lengthwise' },
      { name: 'Yellow onions, thinly sliced', amount: 3, unit: 'large', pantryKey: 'onion' },
      { name: 'Ripe tomatoes, diced', amount: 4, unit: 'medium', pantryKey: 'tomato' },
      { name: 'Garlic cloves, slivered', amount: 6, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Extra-virgin olive oil', amount: 90, unit: 'ml', pantryKey: 'olive-oil' },
      { name: 'Cumin & mild paprika', amount: 2, unit: 'tsp', pantryKey: 'warm-spices' },
      { name: 'Fresh lemon juice', amount: 1, unit: 'tbsp', pantryKey: 'lemon' },
    ],
    steps: [
      {
        title: 'Score & Roast the Aubergine Shells',
        instruction:
          'Halve the eggplants lengthwise and score the white flesh in a diamond grid without piercing the skin. Brush generously with olive oil and roast cut-side up at 200°C for 20 minutes until golden and tender.',
        durationMinutes: 20,
      },
      {
        title: 'Slow-Caramelize the Aromatic Filling',
        instruction:
          'Warm remaining olive oil in a wide skillet over medium-low heat. Cook sliced onions with a pinch of salt for 14 minutes until deeply sweet and translucent, then stir in garlic, cumin, and tomatoes.',
        tip: 'Patience with the onions builds the signature sweetness without needing extra sugar.',
        durationMinutes: 16,
      },
      {
        title: 'Stuff & Bake to Glaze',
        instruction:
          'Nestle the roasted eggplant halves into a baking dish, press the centers lightly to create boats, and heap the onion-tomato confit inside. Bake 15 minutes more, finish with lemon juice, and serve warm or at room temperature.',
        durationMinutes: 15,
      },
    ],
  },
  {
    id: 'khao-soi',
    title: 'Chiang Mai Khao Soi',
    nativeName: 'ข้าวซอย (Northern Curry Noodles)',
    country: 'Thailand',
    region: 'Chiang Mai',
    diet: 'non-veg',
    isSpecial: true,
    specialTagline: 'Velvety coconut-turmeric curry broth crowned with crunchy golden fried noodles',
    originStory:
      'Born along historic Yunnanese-Thai spice trade routes, Khao Soi pairs soft boiled egg noodles and crisp fried noodle nests in one unforgettable bowl.',
    description:
      'Braised chicken drumsticks simmered in fragrant red-curry coconut broth, poured over tender egg noodles and finished with crispy noodles, lime, and shallots.',
    prepMinutes: 20,
    cookMinutes: 35,
    servings: 4,
    difficulty: 'Medium',
    calories: 560,
    imageUrl: '/src/assets/images/special_khao_soi_1797565758197.jpg',
    artworkVariant: 'noodles',
    accentTone: '#C2410C',
    ingredients: [
      { name: 'Bone-in chicken thighs', amount: 600, unit: 'g', pantryKey: 'chicken' },
      { name: 'Fresh wheat egg noodles', amount: 350, unit: 'g', pantryKey: 'noodles', note: 'reserve 1/4 for crisping' },
      { name: 'Full-fat coconut milk', amount: 400, unit: 'ml', pantryKey: 'coconut-milk' },
      { name: 'Shallots or red onions', amount: 3, unit: 'medium', pantryKey: 'onion' },
      { name: 'Garlic & ginger paste', amount: 2, unit: 'tbsp', pantryKey: 'garlic' },
      { name: 'Curry powder, turmeric & chili', amount: 2, unit: 'tbsp', pantryKey: 'warm-spices' },
      { name: 'Soy sauce', amount: 1.5, unit: 'tbsp', pantryKey: 'soy-sauce' },
      { name: 'Fresh lime wedges', amount: 2, unit: 'whole', pantryKey: 'lemon' },
    ],
    steps: [
      {
        title: 'Bloom the Curry Base',
        instruction:
          'Spoon the thick cream from the top of the coconut milk into a heavy pot over medium heat. Stir in curry spices, garlic, and chili paste until aromatic oil separates.',
        durationMinutes: 5,
      },
      {
        title: 'Simmer Chicken in Coconut Broth',
        instruction:
          'Sear chicken pieces in the spiced coconut cream for 3 minutes, pour in remaining coconut milk, 300 ml water, and soy sauce. Simmer gently for 25 minutes until chicken is fork-tender.',
        durationMinutes: 25,
      },
      {
        title: 'Crisp & Boil Noodles',
        instruction:
          'Shallow-fry a handful of egg noodles in hot oil for 45 seconds until puffed and crisp; drain on paper towels. Boil the remaining noodles until springy.',
        tip: 'Keep the crispy noodles dry until the very second of serving so they stay crunchy.',
        durationMinutes: 5,
      },
      {
        title: 'Assemble the Bowl',
        instruction:
          'Divide boiled noodles into warm bowls, ladle hot coconut broth and chicken over top, and pile crispy fried noodles in the center with raw shallots and fresh lime.',
      },
    ],
  },
  {
    id: 'adjaruli-khachapuri',
    title: 'Adjaruli Khachapuri',
    nativeName: 'აჭარული ხაჭაპური (Cheese Boat)',
    country: 'Georgia',
    region: 'Batumi Coast',
    diet: 'non-veg',
    isSpecial: true,
    specialTagline: 'Hand-shaped crusty bread canoe overflowing with bubbling molten cheese and golden yolk',
    originStory:
      'Shaped by Black Sea sailors in Adjara to mirror their wooden fishing boats, diners tear off the crisp pointed ends to swirl through molten butter, cheese, and yolk.',
    description:
      'Pillowy yeast-leavened dough twisted into an open boat, baked until blistered and stuffed with stretched mozzarella-feta cheese and a rich sunny yolk.',
    prepMinutes: 25,
    cookMinutes: 20,
    servings: 2,
    difficulty: 'Medium',
    calories: 640,
    imageUrl: '/src/assets/images/special_khachapuri_1797565757713.jpg',
    artworkVariant: 'bread',
    accentTone: '#D97706',
    ingredients: [
      { name: 'All-purpose bread flour', amount: 300, unit: 'g', pantryKey: 'flour' },
      { name: 'Mozzarella & feta cheese blend', amount: 280, unit: 'g', pantryKey: 'cheese' },
      { name: 'Unsalted butter', amount: 40, unit: 'g', pantryKey: 'butter' },
      { name: 'Fresh egg yolks', amount: 2, unit: 'whole', pantryKey: 'egg' },
      { name: 'Warm milk or yogurt', amount: 160, unit: 'ml', pantryKey: 'cream' },
      { name: 'Garlic herb butter finish', amount: 1, unit: 'tsp', pantryKey: 'garlic' },
    ],
    steps: [
      {
        title: 'Knead & Proof Soft Dough',
        instruction:
          'Mix flour, warm milk/yogurt, pinch of yeast, and salt into a supple dough. Rest 45 minutes in a warm bowl until doubled, then divide into two ovals.',
        durationMinutes: 15,
      },
      {
        title: 'Shape the Sailor Boat',
        instruction:
          'Roll each dough piece into an oval, fold the long edges inward with a sprinkle of cheese inside the rim, and pinch both ends tightly into sharp boat points.',
        durationMinutes: 6,
      },
      {
        title: 'Bake with Molten Cheese',
        instruction:
          'Fill the center cavity generously with grated cheese blend and bake on a preheated tray at 230°C for 14 minutes until golden brown and bubbling.',
        durationMinutes: 14,
      },
      {
        title: 'Swirl Butter & Yolk',
        instruction:
          'Pull from the oven, make a shallow well in the hot cheese, slip in an egg yolk and a pat of butter, and serve immediately for tearing and dipping.',
      },
    ],
  },
  {
    id: 'daging-rendang',
    title: 'Minang Daging Rendang',
    nativeName: 'Rendang Daging (Caramelized Coconut Beef)',
    country: 'Indonesia',
    region: 'West Sumatra',
    diet: 'non-veg',
    isSpecial: true,
    specialTagline: 'Slow-reduced coconut milk and toasted spice paste caramelized into dark tender beef',
    originStory:
      'Repeatedly crowned one of the world’s greatest dishes, Minangkabau cooks slow-simmer beef until coconut milk breaks into fragrant toasted spiced oil.',
    description:
      'Deeply savory beef cubes braised in coconut milk, lemongrass, galangal, garlic, and chilies until nearly dry, rich, and intensely aromatic.',
    prepMinutes: 20,
    cookMinutes: 90,
    servings: 4,
    difficulty: 'Chef',
    calories: 590,
    imageUrl: '/src/assets/images/recipe_rendang_beef_1797565757947.jpg',
    artworkVariant: 'curry',
    accentTone: '#9A3412',
    ingredients: [
      { name: 'Beef chuck cubes', amount: 700, unit: 'g', pantryKey: 'beef' },
      { name: 'Thick coconut milk', amount: 600, unit: 'ml', pantryKey: 'coconut-milk' },
      { name: 'Shallots & red onions', amount: 4, unit: 'medium', pantryKey: 'onion' },
      { name: 'Garlic cloves', amount: 5, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Red chilies', amount: 4, unit: 'whole', pantryKey: 'chili' },
      { name: 'Coriander, turmeric & cumin', amount: 2, unit: 'tbsp', pantryKey: 'warm-spices' },
      { name: 'Steamed jasmine rice', amount: 300, unit: 'g', pantryKey: 'rice', note: 'for serving' },
    ],
    steps: [
      {
        title: 'Blend the Spice Rempah',
        instruction:
          'Grind onions, garlic, chilies, coriander, turmeric, and a splash of water into a velvety crimson paste.',
        durationMinutes: 8,
      },
      {
        title: 'Braise in Coconut Milk',
        instruction:
          'Combine beef, spice paste, and coconut milk in a wide heavy Dutch oven. Bring to a lively simmer, then lower heat and cook uncovered for 60 minutes, stirring occasionally.',
        durationMinutes: 60,
      },
      {
        title: 'Caramelize to Deep Mahogany',
        instruction:
          'Once sauce thickens and oil separates, stir continuously over gentle heat for 20 minutes until the coconut solids toast dark brown and coat every piece of beef.',
        tip: 'Do not rush the final reduction—that toasted coconut crust is what makes Rendang unforgettable.',
        durationMinutes: 20,
      },
    ],
  },
  {
    id: 'paneer-makhani',
    title: 'Charred Paneer Makhani',
    nativeName: 'पनीर मखनी (Velvet Butter Paneer)',
    country: 'India',
    region: 'Old Delhi',
    diet: 'veg',
    isSpecial: false,
    originStory:
      'Born in 1950s Delhi kitchens, slow-simmered vine tomatoes, soaked cashews, and smoky tandoor-kissed paneer create pure vegetarian comfort.',
    description:
      'Pan-charred cottage cheese cubes folded into a silky spiced tomato-cashew-butter gravy scented with crushed dried fenugreek leaves.',
    prepMinutes: 15,
    cookMinutes: 25,
    servings: 4,
    difficulty: 'Easy',
    calories: 440,
    imageUrl: '/src/assets/images/recipe_paneer_makhani_1797565757968.jpg',
    artworkVariant: 'curry',
    accentTone: '#EA580C',
    ingredients: [
      { name: 'Fresh paneer cubes', amount: 350, unit: 'g', pantryKey: 'paneer' },
      { name: 'Ripe red tomatoes, chopped', amount: 5, unit: 'large', pantryKey: 'tomato' },
      { name: 'Raw cashews, soaked', amount: 50, unit: 'g', pantryKey: 'cashews' },
      { name: 'Salted butter', amount: 45, unit: 'g', pantryKey: 'butter' },
      { name: 'Garlic & ginger', amount: 4, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Heavy cream', amount: 60, unit: 'ml', pantryKey: 'cream' },
      { name: 'Garam masala & Kashmiri chili', amount: 2, unit: 'tsp', pantryKey: 'warm-spices' },
      { name: 'Onions, sliced', amount: 1, unit: 'medium', pantryKey: 'onion' },
    ],
    steps: [
      {
        title: 'Simmer Tomato & Cashew Base',
        instruction:
          'Sauté onions, garlic, tomatoes, and soaked cashews in 1 tbsp butter with Kashmiri chili until tomatoes collapse completely. Cool slightly and blend until satin-smooth, then strain.',
        durationMinutes: 14,
      },
      {
        title: 'Char the Paneer Cubes',
        instruction:
          'Sear paneer cubes in a hot cast-iron skillet with a dot of butter for 2 minutes per side until edges blister golden.',
        durationMinutes: 4,
      },
      {
        title: 'Finish with Butter & Cream',
        instruction:
          'Simmer strained gravy with remaining butter and garam masala for 6 minutes. Fold in charred paneer, swirl in fresh cream, and serve with warm flatbread or rice.',
        durationMinutes: 7,
      },
    ],
  },
  {
    id: 'litti-chokha',
    title: 'Smoked Litti Chokha',
    nativeName: 'लिट्टी चोखा (Roasted Sattu Spheres & Mash)',
    country: 'India',
    region: 'Bihar & Purvanchal',
    diet: 'veg',
    isSpecial: true,
    specialTagline: 'Rustic whole-wheat spheres stuffed with spiced roasted gram flour & smoky charred aubergine mash',
    originStory:
      'An ancient travelers’ super-meal from eastern India—its humble name hides layers of smoky roasted eggplant, mustard-garlic zing, and nutty ghee-dipped dough.',
    description:
      'Crisp baked whole-wheat dough balls packed with spiced roasted chickpea flour, served alongside fire-charred eggplant, tomato, and potato mash.',
    prepMinutes: 25,
    cookMinutes: 30,
    servings: 4,
    difficulty: 'Medium',
    calories: 420,
    artworkVariant: 'roast',
    accentTone: '#B45309',
    ingredients: [
      { name: 'Whole wheat flour', amount: 300, unit: 'g', pantryKey: 'flour' },
      { name: 'Roasted chickpea flour (sattu)', amount: 150, unit: 'g', pantryKey: 'chickpeas' },
      { name: 'Large globe eggplant', amount: 1, unit: 'whole', pantryKey: 'eggplant' },
      { name: 'Boiled potatoes', amount: 2, unit: 'medium', pantryKey: 'potato' },
      { name: 'Ripe tomatoes', amount: 2, unit: 'medium', pantryKey: 'tomato' },
      { name: 'Garlic cloves & green chili', amount: 6, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Finely chopped red onion', amount: 1, unit: 'medium', pantryKey: 'onion' },
      { name: 'Pure ghee or butter', amount: 50, unit: 'g', pantryKey: 'butter' },
      { name: 'Fresh lemon juice', amount: 2, unit: 'tbsp', pantryKey: 'lemon' },
    ],
    steps: [
      {
        title: 'Char the Eggplant & Tomatoes',
        instruction:
          'Roast the whole eggplant and tomatoes directly over an open flame or under a hot broiler until skins blacken and flesh turns smoky and soft. Peel and mash with boiled potatoes, raw onion, garlic, and lemon.',
        durationMinutes: 15,
      },
      {
        title: 'Mix Spiced Sattu Filling',
        instruction:
          'Toss roasted chickpea flour with minced garlic, onion, chili, lemon juice, and 1 tbsp warm oil until crumbly and tangy.',
        durationMinutes: 5,
      },
      {
        title: 'Stuff & Bake the Littis',
        instruction:
          'Knead stiff wheat dough, enclose generous spoonfuls of sattu filling into neat spheres, and bake at 200°C for 25 minutes turning halfway until cracked and golden. Dip in melted ghee before serving.',
        durationMinutes: 25,
      },
    ],
  },
  {
    id: 'cacio-e-pepe',
    title: 'Roman Cacio e Pepe',
    nativeName: 'Cacio e Pepe ("Cheese & Black Pepper")',
    country: 'Italy',
    region: 'Rome',
    diet: 'veg',
    isSpecial: true,
    specialTagline: 'Just toasted black peppercorns, aged cheese, and starchy pasta water emulsified into velvet',
    originStory:
      'Roman shepherds carried only dried pasta, aged pecorino, and peppercorns—yet through precise heat physics, three humble ingredients turn into glossy silk.',
    description:
      'Al dente tonnarelli or spaghetti coated in a glossy, lump-free emulsion of cracked black pepper and finely grated aged sheep’s cheese.',
    prepMinutes: 5,
    cookMinutes: 15,
    servings: 2,
    difficulty: 'Medium',
    calories: 510,
    artworkVariant: 'pasta',
    accentTone: '#CA8A04',
    ingredients: [
      { name: 'Spaghetti or tonnarelli pasta', amount: 220, unit: 'g', pantryKey: 'pasta' },
      { name: 'Finely grated Pecorino or aged cheese', amount: 120, unit: 'g', pantryKey: 'cheese' },
      { name: 'Freshly cracked black pepper', amount: 2, unit: 'tbsp', pantryKey: 'warm-spices' },
      { name: 'Unsalted butter (optional stabilizer)', amount: 15, unit: 'g', pantryKey: 'butter' },
    ],
    steps: [
      {
        title: 'Toast Pepper & Boil Pasta',
        instruction:
          'Boil pasta in lightly salted water (less water concentrates starch). Meanwhile, dry-toast freshly cracked black pepper in a wide skillet for 60 seconds until fragrant.',
        durationMinutes: 8,
      },
      {
        title: 'Make a Cheese Paste',
        instruction:
          'In a heatproof bowl, whisk finely grated cheese with a ladle of warm—not boiling—pasta water until it forms a smooth, thick cream.',
        tip: 'Never dump cheese into a scorching hot pan or it will clump.',
        durationMinutes: 3,
      },
      {
        title: 'Toss & Emulsify Off Heat',
        instruction:
          'Transfer al dente pasta into the pepper skillet with a splash of pasta water. Remove pan from heat, pour in the cheese paste, and toss vigorously until glossy and clinging to every strand.',
        durationMinutes: 4,
      },
    ],
  },
  {
    id: 'bibimbap-veg',
    title: 'Dolsot Vegetable Bibimbap',
    nativeName: '돌솥 비빔밥 ("Mixed Hot-Stone Rice")',
    country: 'Korea',
    region: 'Jeonju',
    diet: 'veg',
    isSpecial: true,
    specialTagline: 'Crisp scorched rice bottom layered with seasoned vegetables, seared tofu & sweet-spicy gochujang',
    originStory:
      'Literally meaning "mixed rice", Jeonju’s royal comfort bowl balances five vibrant colors and textures in one sizzling stone bowl.',
    description:
      'Steamed short-grain rice topped with sesame-wilted spinach, caramelized mushrooms, crisp bell peppers, pan-seared tofu, and gochujang glaze.',
    prepMinutes: 20,
    cookMinutes: 18,
    servings: 2,
    difficulty: 'Easy',
    calories: 460,
    artworkVariant: 'rice',
    accentTone: '#DC2626',
    ingredients: [
      { name: 'Steamed rice', amount: 300, unit: 'g', pantryKey: 'rice' },
      { name: 'Firm tofu slabs', amount: 200, unit: 'g', pantryKey: 'tofu' },
      { name: 'Fresh spinach leaves', amount: 150, unit: 'g', pantryKey: 'spinach' },
      { name: 'Sliced shiitake or button mushrooms', amount: 150, unit: 'g', pantryKey: 'mushroom' },
      { name: 'Julienne bell peppers', amount: 1, unit: 'large', pantryKey: 'bell-pepper' },
      { name: 'Gochujang chili paste', amount: 2, unit: 'tbsp', pantryKey: 'chili' },
      { name: 'Soy sauce & garlic', amount: 2, unit: 'tbsp', pantryKey: 'soy-sauce' },
    ],
    steps: [
      {
        title: 'Sauté Each Topping Separately',
        instruction:
          'Blanch spinach and toss with garlic and soy sauce. Sear sliced mushrooms and bell peppers quickly over high heat, then pan-brown tofu cubes until crisp.',
        durationMinutes: 10,
      },
      {
        title: 'Crisp the Rice Crust',
        instruction:
          'Brush a heavy cast-iron pan or stoneware bowl with oil, press cooked rice into the base, and heat 4 minutes until the bottom crackles golden.',
        durationMinutes: 5,
      },
      {
        title: 'Arrange & Mix Tableside',
        instruction:
          'Arrange spinach, mushrooms, peppers, and tofu neatly like spokes over the hot rice, spoon sweet-spicy gochujang in the center, and toss thoroughly before eating.',
      },
    ],
  },
  {
    id: 'muhammara-pita',
    title: 'Aleppo Muhammara & Warm Pita',
    nativeName: 'محمرة ("Blushed" Roasted Pepper Walnut Dip)',
    country: 'Lebanon',
    region: 'Levant',
    diet: 'veg',
    isSpecial: true,
    specialTagline: 'Smoky charred red peppers crushed with toasted walnuts, pomegranate tang & olive oil',
    originStory:
      'Named after the Arabic word for "reddened", Muhammara delivers a startlingly rich, sweet-smoky umami purely from roasted peppers and walnuts.',
    description:
      'Charred sweet red bell peppers blended with toasted walnuts, garlic, cumin, lemon, and olive oil, served with blistered warm pita.',
    prepMinutes: 15,
    cookMinutes: 20,
    servings: 4,
    difficulty: 'Easy',
    calories: 290,
    artworkVariant: 'dip',
    accentTone: '#B91C1C',
    ingredients: [
      { name: 'Red bell peppers', amount: 4, unit: 'large', pantryKey: 'bell-pepper' },
      { name: 'Toasted walnuts or cashews', amount: 80, unit: 'g', pantryKey: 'cashews' },
      { name: 'Garlic cloves', amount: 2, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Extra-virgin olive oil', amount: 60, unit: 'ml', pantryKey: 'olive-oil' },
      { name: 'Lemon juice', amount: 2, unit: 'tbsp', pantryKey: 'lemon' },
      { name: 'Cumin & chili flakes', amount: 1.5, unit: 'tsp', pantryKey: 'warm-spices' },
      { name: 'Warm flatbread / pita', amount: 4, unit: 'pieces', pantryKey: 'bread' },
    ],
    steps: [
      {
        title: 'Roast & Peel Bell Peppers',
        instruction:
          'Roast whole red bell peppers at 230°C until skins blister black, steam in a covered bowl for 10 minutes, then peel off skins and discard seeds.',
        durationMinutes: 20,
      },
      {
        title: 'Pulse with Toasted Nuts',
        instruction:
          'Blend peeled peppers, toasted walnuts, garlic, cumin, chili, and lemon juice while drizzling in olive oil until textured yet creamy.',
        durationMinutes: 5,
      },
      {
        title: 'Swirl & Serve with Warm Bread',
        instruction:
          'Spread across a shallow plate, make decorative swirls with the back of a spoon, finish with olive oil, and scoop with warm charred pita.',
      },
    ],
  },
  {
    id: 'tteokbokki',
    title: 'Gungjung & Spicy Tteokbokki',
    nativeName: '떡볶이 (Chewy Simmered Rice Cakes)',
    country: 'Korea',
    region: 'Seoul',
    diet: 'veg',
    isSpecial: false,
    originStory:
      'Seoul’s ultimate late-night street snack pairs delightfully bouncy cylinder rice cakes with a glossy chili-garlic glaze.',
    description:
      'Pillowy rice cakes simmered in a rich sweet-spicy chili and soy glaze with charred onions, bell peppers, and sesame.',
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 2,
    difficulty: 'Easy',
    calories: 380,
    artworkVariant: 'dumpling',
    accentTone: '#E11D48',
    ingredients: [
      { name: 'Korean cylinder rice cakes', amount: 300, unit: 'g', pantryKey: 'rice-cakes' },
      { name: 'Gochujang chili paste', amount: 2.5, unit: 'tbsp', pantryKey: 'chili' },
      { name: 'Soy sauce', amount: 1.5, unit: 'tbsp', pantryKey: 'soy-sauce' },
      { name: 'Onions, sliced', amount: 1, unit: 'medium', pantryKey: 'onion' },
      { name: 'Minced garlic', amount: 3, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Bell pepper strips', amount: 1, unit: 'small', pantryKey: 'bell-pepper' },
    ],
    steps: [
      {
        title: 'Build the Glossy Broth',
        instruction:
          'Whisk gochujang, soy sauce, garlic, and 350 ml water in a wide skillet and bring to a gentle boil.',
        durationMinutes: 4,
      },
      {
        title: 'Simmer Rice Cakes Until Plump',
        instruction:
          'Add soaked rice cakes, sliced onions, and bell peppers. Simmer 10 minutes, stirring frequently until the starch thickens the sauce into a lacquer.',
        durationMinutes: 10,
      },
    ],
  },
  {
    id: 'pozole-rojo',
    title: 'Jalisco Pozole Rojo',
    nativeName: 'Pozole Rojo (Festive Chili-Hominy Stew)',
    country: 'Mexico',
    region: 'Jalisco',
    diet: 'non-veg',
    isSpecial: true,
    specialTagline: 'Deeply aromatic guajillo-garlic broth braised with tender chicken & topped with crisp radish',
    originStory:
      'Reserved for joyful Mexican celebrations, Pozole balances warm toasted chili depth with bright, crunchy raw toppings added at the table.',
    description:
      'Shredded braised chicken in a bright crimson dried-chili and tomato broth, finished with crisp onions, lime, and warm flatbread.',
    prepMinutes: 20,
    cookMinutes: 40,
    servings: 4,
    difficulty: 'Medium',
    calories: 430,
    artworkVariant: 'soup',
    accentTone: '#DC2626',
    ingredients: [
      { name: 'Chicken breast or thighs', amount: 550, unit: 'g', pantryKey: 'chicken' },
      { name: 'Ripe tomatoes, roasted', amount: 3, unit: 'medium', pantryKey: 'tomato' },
      { name: 'Dried or red chilies', amount: 3, unit: 'whole', pantryKey: 'chili' },
      { name: 'White onion, halved', amount: 1, unit: 'large', pantryKey: 'onion' },
      { name: 'Garlic cloves', amount: 5, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Cumin & oregano', amount: 1.5, unit: 'tsp', pantryKey: 'warm-spices' },
      { name: 'Fresh lime wedges', amount: 2, unit: 'whole', pantryKey: 'lemon' },
    ],
    steps: [
      {
        title: 'Simmer Chicken & Aromatics',
        instruction:
          'Poach chicken with half the onion, 2 garlic cloves, and salt in 1 liter water for 25 minutes. Remove chicken and shred finely.',
        durationMinutes: 25,
      },
      {
        title: 'Blend the Crimson Chili Sauce',
        instruction:
          'Blend rehydrated chilies, roasted tomatoes, remaining garlic, and cumin until silky, then strain directly into the warm chicken broth.',
        durationMinutes: 8,
      },
      {
        title: 'Simmer & Garnish',
        instruction:
          'Return shredded chicken to the crimson broth for 10 minutes. Serve piping hot with diced raw onion and fresh lime.',
        durationMinutes: 10,
      },
    ],
  },
  {
    id: 'ratatouille-tian',
    title: 'Provençal Tian Ratatouille',
    nativeName: 'Tian Provençal (Baked Summer Spiral)',
    country: 'France',
    region: 'Provence',
    diet: 'veg',
    isSpecial: false,
    originStory:
      'Named after the shallow earthenware gratin dish, this Provençal classic roasts paper-thin slices of summer vegetables over sweet herb-tomato sauce.',
    description:
      'Layered ribbons of eggplant, zucchini, and tomatoes baked over fragrant garlic-tomato coulis with olive oil and thyme.',
    prepMinutes: 25,
    cookMinutes: 45,
    servings: 4,
    difficulty: 'Medium',
    calories: 240,
    artworkVariant: 'aubergine',
    accentTone: '#15803D',
    ingredients: [
      { name: 'Slender eggplant, thinly sliced', amount: 1, unit: 'medium', pantryKey: 'eggplant' },
      { name: 'Green zucchini, thinly sliced', amount: 2, unit: 'medium', pantryKey: 'zucchini' },
      { name: 'Ripe plum tomatoes', amount: 4, unit: 'medium', pantryKey: 'tomato' },
      { name: 'Yellow onion, diced', amount: 1, unit: 'medium', pantryKey: 'onion' },
      { name: 'Garlic cloves', amount: 4, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Extra-virgin olive oil', amount: 45, unit: 'ml', pantryKey: 'olive-oil' },
    ],
    steps: [
      {
        title: 'Simmer the Tomato Coulis',
        instruction:
          'Sauté diced onion and garlic in olive oil until sweet, add half the chopped tomatoes, and simmer 10 minutes into a thick sauce. Spread across a baking dish.',
        durationMinutes: 12,
      },
      {
        title: 'Shingle & Roast Vegetables',
        instruction:
          'Arrange alternating thin rounds of eggplant, zucchini, and tomato upright in a tight spiral. Drizzle with olive oil, cover with parchment, and bake 30 minutes at 190°C, then uncover 15 minutes to caramelize.',
        durationMinutes: 45,
      },
    ],
  },
  {
    id: 'chickpea-tagine',
    title: 'Marrakech Chickpea & Potato Tagine',
    nativeName: 'طاجين بالحمص (Spiced Clay-Pot Stew)',
    country: 'Morocco',
    region: 'Marrakech',
    diet: 'veg',
    isSpecial: false,
    originStory:
      'Slow-cooked in conical clay pots across Morocco so steam drips back into the stew, producing rich, zero-waste flavor without excess water.',
    description:
      'Tender potatoes, protein-rich chickpeas, tomatoes, and spinach braised gently in warm cumin, cinnamon, and preserved lemon.',
    prepMinutes: 15,
    cookMinutes: 30,
    servings: 4,
    difficulty: 'Easy',
    calories: 360,
    artworkVariant: 'tagine',
    accentTone: '#D97706',
    ingredients: [
      { name: 'Cooked chickpeas', amount: 400, unit: 'g', pantryKey: 'chickpeas' },
      { name: 'Waxy potatoes, cubed', amount: 3, unit: 'medium', pantryKey: 'potato' },
      { name: 'Diced tomatoes', amount: 3, unit: 'medium', pantryKey: 'tomato' },
      { name: 'Onions, chopped', amount: 1, unit: 'large', pantryKey: 'onion' },
      { name: 'Garlic cloves', amount: 3, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Fresh spinach', amount: 100, unit: 'g', pantryKey: 'spinach' },
      { name: 'Cumin, turmeric & cinnamon', amount: 2, unit: 'tsp', pantryKey: 'warm-spices' },
      { name: 'Olive oil & lemon juice', amount: 3, unit: 'tbsp', pantryKey: 'olive-oil' },
    ],
    steps: [
      {
        title: 'Soften Onions & Bloom Spices',
        instruction:
          'Sauté onions and garlic in olive oil for 6 minutes, then stir in cumin, turmeric, and cinnamon until fragrant.',
        durationMinutes: 7,
      },
      {
        title: 'Braise Potatoes & Chickpeas',
        instruction:
          'Add potatoes, chickpeas, tomatoes, and 250 ml water. Cover tightly and simmer 20 minutes until potatoes are tender, then fold in spinach and lemon juice.',
        durationMinutes: 22,
      },
    ],
  },
  {
    id: 'shoyu-chicken-ramen',
    title: 'Tokyo Shoyu Chicken Ramen',
    nativeName: '醤油ラーメン (Soy Broth Noodles)',
    country: 'Japan',
    region: 'Tokyo',
    diet: 'non-veg',
    isSpecial: false,
    originStory:
      'Tokyo’s classic clear soy-tare noodle soup pairs roasted garlic aromatics with tender seared chicken and springy noodles.',
    description:
      'Aromatic soy-garlic broth poured over springy wheat noodles with glazed seared chicken, sautéed mushrooms, and spinach.',
    prepMinutes: 15,
    cookMinutes: 25,
    servings: 2,
    difficulty: 'Easy',
    calories: 520,
    artworkVariant: 'noodles',
    accentTone: '#B45309',
    ingredients: [
      { name: 'Ramen noodles', amount: 220, unit: 'g', pantryKey: 'noodles' },
      { name: 'Chicken thighs, boneless', amount: 300, unit: 'g', pantryKey: 'chicken' },
      { name: 'Soy sauce', amount: 3, unit: 'tbsp', pantryKey: 'soy-sauce' },
      { name: 'Garlic cloves, smashed', amount: 4, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Sliced mushrooms', amount: 120, unit: 'g', pantryKey: 'mushroom' },
      { name: 'Fresh spinach', amount: 80, unit: 'g', pantryKey: 'spinach' },
      { name: 'Soft-boiled eggs', amount: 2, unit: 'whole', pantryKey: 'egg' },
    ],
    steps: [
      {
        title: 'Sear Chicken & Simmer Tare Broth',
        instruction:
          'Pan-sear chicken skin-side down until crisp; slice. In the same pot, sauté garlic and mushrooms, add soy sauce and 750 ml water/stock, and simmer 15 minutes.',
        durationMinutes: 18,
      },
      {
        title: 'Boil Noodles & Assemble',
        instruction:
          'Cook ramen noodles for 3 minutes, place in warm bowls, ladle hot shoyu broth over, and top with sliced chicken, spinach, and halved eggs.',
        durationMinutes: 5,
      },
    ],
  },
  {
    id: 'bouillabaisse-express',
    title: 'Marseille Saffron Fish Soup',
    nativeName: 'Bouillabaisse (Provençal Fisherman’s Stew)',
    country: 'France',
    region: 'Marseille',
    diet: 'non-veg',
    isSpecial: true,
    specialTagline: 'Rustic Mediterranean coastal fish stew scented with garlic, charred tomatoes & lemon',
    originStory:
      'Once cooked by Marseille fishermen over driftwood using the day’s catch, this golden tomato-garlic broth tastes like the Mediterranean coast.',
    description:
      'Firm white fish fillets poached gently in a rich tomato, potato, garlic, and olive-oil coastal broth served with crisp garlic bread.',
    prepMinutes: 15,
    cookMinutes: 25,
    servings: 4,
    difficulty: 'Medium',
    calories: 390,
    artworkVariant: 'soup',
    accentTone: '#0369A1',
    ingredients: [
      { name: 'Firm white fish fillets', amount: 500, unit: 'g', pantryKey: 'fish' },
      { name: 'Ripe tomatoes, crushed', amount: 4, unit: 'medium', pantryKey: 'tomato' },
      { name: 'Thinly sliced potatoes', amount: 2, unit: 'medium', pantryKey: 'potato' },
      { name: 'Onions & garlic', amount: 1, unit: 'large', pantryKey: 'onion' },
      { name: 'Olive oil', amount: 45, unit: 'ml', pantryKey: 'olive-oil' },
      { name: 'Warm crusty bread', amount: 4, unit: 'slices', pantryKey: 'bread' },
      { name: 'Fresh lemon zest & juice', amount: 1, unit: 'whole', pantryKey: 'lemon' },
    ],
    steps: [
      {
        title: 'Build the Coastal Broth',
        instruction:
          'Cook onion and garlic in olive oil, add crushed tomatoes, sliced potatoes, and 800 ml water. Simmer 15 minutes until potatoes turn tender.',
        durationMinutes: 18,
      },
      {
        title: 'Poach Fish Gently',
        instruction:
          'Nestle fish chunks into the simmering broth for 5 minutes until flaky. Finish with fresh lemon juice and serve with toasted garlic bread.',
        durationMinutes: 6,
      },
    ],
  },
  {
    id: 'street-garlic-noodles',
    title: 'Wok-Charred Chili Garlic Noodles',
    nativeName: 'Street-Style Hakka Garlic Noodles',
    country: 'India',
    region: 'Mumbai & Kolkata',
    diet: 'veg',
    isSpecial: false,
    originStory:
      'Indo-Chinese street carts perfected high-heat wok tossing—crispy browned garlic, soy caramelization, and crunchy bell peppers in 15 minutes.',
    description:
      'Springy noodles wok-tossed over roaring heat with golden garlic, crisp bell peppers, onions, soy sauce, and fiery red chili.',
    prepMinutes: 10,
    cookMinutes: 10,
    servings: 2,
    difficulty: 'Easy',
    calories: 410,
    artworkVariant: 'noodles',
    accentTone: '#D94E28',
    ingredients: [
      { name: 'Boiled wheat noodles', amount: 250, unit: 'g', pantryKey: 'noodles' },
      { name: 'Finely minced garlic', amount: 6, unit: 'cloves', pantryKey: 'garlic' },
      { name: 'Sliced bell peppers', amount: 1, unit: 'large', pantryKey: 'bell-pepper' },
      { name: 'Thinly sliced onion', amount: 1, unit: 'medium', pantryKey: 'onion' },
      { name: 'Soy sauce', amount: 2, unit: 'tbsp', pantryKey: 'soy-sauce' },
      { name: 'Red chili paste or flakes', amount: 1, unit: 'tbsp', pantryKey: 'chili' },
    ],
    steps: [
      {
        title: 'Flash-Fry Garlic & Peppers',
        instruction:
          'Heat oil in a wide wok until smoking. Toss minced garlic for 15 seconds until golden, then add sliced onions and bell peppers for 90 seconds keeping them crisp.',
        durationMinutes: 3,
      },
      {
        title: 'Toss Noodles in High-Heat Glaze',
        instruction:
          'Add drained noodles, soy sauce, and chili paste. Toss vigorously over high heat for 3 minutes until lightly charred and smoky.',
        durationMinutes: 4,
      },
    ],
  },
];

const flagshipWithImages: Recipe[] = FLAGSHIP_RECIPES.map((r) => ({
  ...r,
  imageUrl:
    r.imageUrl ??
    getResearchedDishPhoto(r.country, r.nativeName) ??
    resolveDishPhotoUrl(r.artworkVariant, r.diet),
}));

function interleaveCatalogRecipes(catalog: Recipe[]): Recipe[] {
  // Group recipes by their unique core dish key so variations of the same dish never cluster together
  const dishBuckets = new Map<string, Recipe[]>();
  for (const recipe of catalog) {
    const key = `${recipe.country}||${recipe.nativeName}`;
    const list = dishBuckets.get(key);
    if (list) {
      list.push(recipe);
    } else {
      dishBuckets.set(key, [recipe]);
    }
  }

  // Group dish keys by country and round-robin pick one dish per country per wave
  const countryDishes = new Map<string, string[]>();
  for (const key of dishBuckets.keys()) {
    const country = key.split('||')[0];
    const list = countryDishes.get(country);
    if (list) {
      list.push(key);
    } else {
      countryDishes.set(country, [key]);
    }
  }

  const orderedDishKeys: string[] = [];
  const countries = Array.from(countryDishes.keys());
  let dishRound = 0;
  let addedInRound = true;
  while (addedInRound) {
    addedInRound = false;
    for (const country of countries) {
      const list = countryDishes.get(country)!;
      if (dishRound < list.length) {
        orderedDishKeys.push(list[dishRound]);
        addedInRound = true;
      }
    }
    dishRound += 1;
  }

  // Emit wave by wave: 1st variation of every distinct dish, then 2nd variation, etc.
  const interleaved: Recipe[] = [];
  let maxBucketLen = 0;
  for (const list of dishBuckets.values()) {
    if (list.length > maxBucketLen) maxBucketLen = list.length;
  }

  for (let wave = 0; wave < maxBucketLen; wave += 1) {
    for (const key of orderedDishKeys) {
      const list = dishBuckets.get(key)!;
      if (wave < list.length) {
        interleaved.push(list[wave]);
      }
    }
  }

  return interleaved;
}

const flagshipIds = new Set(flagshipWithImages.map((r) => r.id));

export const RECIPES: Recipe[] = [
  ...flagshipWithImages,
  ...interleaveCatalogRecipes(buildGlobalCatalog(flagshipIds)),
];

export const RECIPE_BY_ID = new Map<string, Recipe>(
  RECIPES.map((recipe) => [recipe.id, recipe]),
);

export const ALL_COUNTRIES = Array.from(new Set(RECIPES.map((r) => r.country))).sort();
