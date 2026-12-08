import { PrismaClient, type MealType } from '@prisma/client';
import { getWeekDates, getWeekStart } from 'shared';
import { hashPassword } from '../src/lib/password.js';

const prisma = new PrismaClient();

const DEMO_EMAIL = 'demo@miam.local';
const DEMO_PASSWORD = 'miam1234';

const TAGS = [
  { name: 'Maison', colorKey: 'maison' },
  { name: 'Sain', colorKey: 'sain' },
  { name: 'Rapide', colorKey: 'rapide' },
  { name: 'Végét.', colorKey: 'vegetarien' },
  { name: 'Festif', colorKey: 'festif' },
] as const;

type Ingredient = { name: string; quantity: number; unit: string };

type RecipeSeed = {
  name: string;
  emoji: string;
  mealType: MealType;
  tags: string[];
  prepMinutes: number;
  cookMinutes: number;
  servings: number;
  ingredients: Ingredient[];
  steps: string[];
};

const RECIPES: RecipeSeed[] = [
  {
    name: 'Croissants & café',
    emoji: '🥐',
    mealType: 'BREAKFAST',
    tags: ['Maison'],
    prepMinutes: 5,
    cookMinutes: 15,
    servings: 2,
    ingredients: [
      { name: 'Croissants', quantity: 4, unit: 'pièce' },
      { name: 'Café moulu', quantity: 20, unit: 'g' },
      { name: 'Beurre', quantity: 10, unit: 'g' },
    ],
    steps: [
      'Préchauffer le four à 180°C.',
      'Réchauffer les croissants 5 minutes.',
      'Préparer le café et servir chaud.',
    ],
  },
  {
    name: 'Pancakes aux myrtilles',
    emoji: '🧇',
    mealType: 'BREAKFAST',
    tags: ['Maison'],
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 2,
    ingredients: [
      { name: 'Farine', quantity: 200, unit: 'g' },
      { name: 'Lait', quantity: 250, unit: 'ml' },
      { name: 'Œufs', quantity: 2, unit: 'pièce' },
      { name: 'Myrtilles', quantity: 100, unit: 'g' },
      { name: 'Sucre', quantity: 30, unit: 'g' },
    ],
    steps: [
      'Mélanger farine, lait, œufs et sucre.',
      'Incorporer les myrtilles.',
      'Cuire à la poêle 2 minutes de chaque côté.',
    ],
  },
  {
    name: 'Granola & yaourt',
    emoji: '🥣',
    mealType: 'BREAKFAST',
    tags: ['Sain'],
    prepMinutes: 5,
    cookMinutes: 0,
    servings: 1,
    ingredients: [
      { name: 'Granola', quantity: 80, unit: 'g' },
      { name: 'Yaourt nature', quantity: 200, unit: 'g' },
      { name: 'Miel', quantity: 1, unit: 'cuillère à soupe' },
      { name: 'Myrtilles', quantity: 50, unit: 'g' },
    ],
    steps: [
      'Verser le yaourt dans un bol.',
      'Ajouter le granola et les myrtilles.',
      'Arroser de miel.',
    ],
  },
  {
    name: 'Œufs brouillés',
    emoji: '🍳',
    mealType: 'BREAKFAST',
    tags: ['Rapide'],
    prepMinutes: 2,
    cookMinutes: 5,
    servings: 1,
    ingredients: [
      { name: 'Œufs', quantity: 3, unit: 'pièce' },
      { name: 'Beurre', quantity: 10, unit: 'g' },
      { name: 'Sel', quantity: 1, unit: 'pincée' },
      { name: 'Poivre', quantity: 1, unit: 'pincée' },
    ],
    steps: [
      'Battre les œufs avec sel et poivre.',
      'Cuire à feu doux dans le beurre en remuant.',
      'Servir immédiatement.',
    ],
  },
  {
    name: 'Crêpes du weekend',
    emoji: '🥞',
    mealType: 'BREAKFAST',
    tags: ['Maison'],
    prepMinutes: 10,
    cookMinutes: 20,
    servings: 4,
    ingredients: [
      { name: 'Farine', quantity: 250, unit: 'g' },
      { name: 'Lait', quantity: 500, unit: 'ml' },
      { name: 'Œufs', quantity: 3, unit: 'pièce' },
      { name: 'Beurre', quantity: 30, unit: 'g' },
      { name: 'Sucre', quantity: 20, unit: 'g' },
    ],
    steps: [
      "Mélanger tous les ingrédients jusqu'à obtenir une pâte lisse.",
      'Laisser reposer 30 minutes.',
      'Cuire chaque crêpe 1 à 2 minutes de chaque côté.',
    ],
  },
  {
    name: 'Salade Caesar',
    emoji: '🥗',
    mealType: 'LUNCH',
    tags: ['Sain'],
    prepMinutes: 15,
    cookMinutes: 0,
    servings: 2,
    ingredients: [
      { name: 'Laitue romaine', quantity: 1, unit: 'pièce' },
      { name: 'Poulet grillé', quantity: 200, unit: 'g' },
      { name: 'Parmesan', quantity: 30, unit: 'g' },
      { name: 'Croûtons', quantity: 50, unit: 'g' },
      { name: 'Sauce Caesar', quantity: 3, unit: 'cuillère à soupe' },
    ],
    steps: [
      'Laver et couper la laitue.',
      'Ajouter le poulet grillé émincé.',
      'Parsemer de parmesan et de croûtons, napper de sauce.',
    ],
  },
  {
    name: 'Tacos poulet-avocat',
    emoji: '🌮',
    mealType: 'LUNCH',
    tags: ['Rapide'],
    prepMinutes: 10,
    cookMinutes: 10,
    servings: 2,
    ingredients: [
      { name: 'Tortillas', quantity: 4, unit: 'pièce' },
      { name: 'Poulet', quantity: 300, unit: 'g' },
      { name: 'Avocat', quantity: 1, unit: 'pièce' },
      { name: 'Tomates', quantity: 2, unit: 'pièce' },
      { name: 'Oignon', quantity: 1, unit: 'pièce' },
    ],
    steps: [
      'Faire revenir le poulet émincé.',
      "Couper l'avocat, les tomates et l'oignon.",
      'Garnir les tortillas et servir.',
    ],
  },
  {
    name: 'Ramen végétarien',
    emoji: '🍜',
    mealType: 'LUNCH',
    tags: ['Végét.'],
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 2,
    ingredients: [
      { name: 'Nouilles ramen', quantity: 200, unit: 'g' },
      { name: 'Bouillon de légumes', quantity: 750, unit: 'ml' },
      { name: 'Champignons', quantity: 100, unit: 'g' },
      { name: 'Œufs', quantity: 2, unit: 'pièce' },
      { name: 'Oignon vert', quantity: 2, unit: 'pièce' },
    ],
    steps: [
      'Cuire les nouilles selon le paquet.',
      'Faire chauffer le bouillon avec les champignons.',
      "Assembler avec un œuf mollet et l'oignon vert.",
    ],
  },
  {
    name: 'Pizza margherita',
    emoji: '🍕',
    mealType: 'LUNCH',
    tags: ['Végét.'],
    prepMinutes: 15,
    cookMinutes: 12,
    servings: 2,
    ingredients: [
      { name: 'Pâte à pizza', quantity: 1, unit: 'pièce' },
      { name: 'Sauce tomate', quantity: 150, unit: 'ml' },
      { name: 'Mozzarella', quantity: 150, unit: 'g' },
      { name: 'Basilic', quantity: 10, unit: 'g' },
      { name: "Huile d'olive", quantity: 1, unit: 'cuillère à soupe' },
    ],
    steps: [
      'Étaler la pâte et napper de sauce tomate.',
      'Ajouter la mozzarella.',
      'Cuire 12 minutes à 220°C puis ajouter le basilic.',
    ],
  },
  {
    name: 'Bento japonais',
    emoji: '🍱',
    mealType: 'LUNCH',
    tags: ['Maison'],
    prepMinutes: 15,
    cookMinutes: 20,
    servings: 2,
    ingredients: [
      { name: 'Riz', quantity: 200, unit: 'g' },
      { name: 'Saumon', quantity: 150, unit: 'g' },
      { name: 'Edamame', quantity: 80, unit: 'g' },
      { name: 'Carotte', quantity: 1, unit: 'pièce' },
      { name: 'Sauce soja', quantity: 2, unit: 'cuillère à soupe' },
    ],
    steps: [
      'Cuire le riz.',
      'Cuire le saumon à la poêle.',
      "Répartir riz, saumon, edamame et carotte dans la boîte.",
    ],
  },
  {
    name: 'Falafels maison',
    emoji: '🧆',
    mealType: 'LUNCH',
    tags: ['Maison', 'Végét.'],
    prepMinutes: 20,
    cookMinutes: 20,
    servings: 3,
    ingredients: [
      { name: 'Pois chiches', quantity: 300, unit: 'g' },
      { name: 'Ail', quantity: 2, unit: 'gousse' },
      { name: 'Persil', quantity: 20, unit: 'g' },
      { name: 'Cumin', quantity: 1, unit: 'cuillère à café' },
      { name: 'Oignon', quantity: 1, unit: 'pièce' },
    ],
    steps: [
      'Mixer tous les ingrédients ensemble.',
      'Former des boulettes.',
      'Cuire à la poêle ou au four 20 minutes.',
    ],
  },
  {
    name: 'Salade niçoise',
    emoji: '🥗',
    mealType: 'LUNCH',
    tags: ['Sain'],
    prepMinutes: 15,
    cookMinutes: 10,
    servings: 2,
    ingredients: [
      { name: 'Thon', quantity: 150, unit: 'g' },
      { name: 'Œufs', quantity: 2, unit: 'pièce' },
      { name: 'Haricots verts', quantity: 150, unit: 'g' },
      { name: 'Tomates', quantity: 2, unit: 'pièce' },
      { name: 'Olives noires', quantity: 40, unit: 'g' },
    ],
    steps: [
      'Cuire les œufs et les haricots verts.',
      'Couper les tomates.',
      'Assembler tous les ingrédients dans un saladier.',
    ],
  },
  {
    name: 'Pâtes carbonara',
    emoji: '🍝',
    mealType: 'DINNER',
    tags: ['Maison', 'Rapide'],
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 3,
    ingredients: [
      { name: 'Pâtes', quantity: 300, unit: 'g' },
      { name: 'Lardons', quantity: 150, unit: 'g' },
      { name: 'Œufs', quantity: 2, unit: 'pièce' },
      { name: 'Parmesan', quantity: 50, unit: 'g' },
      { name: 'Poivre', quantity: 1, unit: 'pincée' },
    ],
    steps: [
      'Cuire les pâtes al dente.',
      'Faire revenir les lardons.',
      'Mélanger hors du feu avec œufs battus et parmesan.',
    ],
  },
  {
    name: 'Couscous royal',
    emoji: '🥘',
    mealType: 'DINNER',
    tags: ['Maison'],
    prepMinutes: 20,
    cookMinutes: 60,
    servings: 4,
    ingredients: [
      { name: 'Semoule', quantity: 250, unit: 'g' },
      { name: 'Agneau', quantity: 300, unit: 'g' },
      { name: 'Merguez', quantity: 4, unit: 'pièce' },
      { name: 'Carotte', quantity: 2, unit: 'pièce' },
      { name: 'Pois chiches', quantity: 200, unit: 'g' },
    ],
    steps: [
      'Cuire la semoule à la vapeur.',
      'Mijoter la viande avec les légumes 1 heure.',
      'Servir la semoule avec la viande et le bouillon.',
    ],
  },
  {
    name: 'Saumon teriyaki',
    emoji: '🐟',
    mealType: 'DINNER',
    tags: ['Sain'],
    prepMinutes: 10,
    cookMinutes: 15,
    servings: 2,
    ingredients: [
      { name: 'Saumon', quantity: 2, unit: 'pièce' },
      { name: 'Sauce soja', quantity: 3, unit: 'cuillère à soupe' },
      { name: 'Miel', quantity: 1, unit: 'cuillère à soupe' },
      { name: 'Riz', quantity: 200, unit: 'g' },
      { name: 'Brocoli', quantity: 200, unit: 'g' },
    ],
    steps: [
      'Mariner le saumon dans la sauce soja et le miel.',
      'Cuire le saumon à la poêle.',
      'Servir avec riz et brocoli vapeur.',
    ],
  },
  {
    name: 'Côte de bœuf & frites',
    emoji: '🥩',
    mealType: 'DINNER',
    tags: ['Festif'],
    prepMinutes: 10,
    cookMinutes: 30,
    servings: 3,
    ingredients: [
      { name: 'Côte de bœuf', quantity: 800, unit: 'g' },
      { name: 'Pommes de terre', quantity: 600, unit: 'g' },
      { name: "Huile d'olive", quantity: 2, unit: 'cuillère à soupe' },
      { name: 'Ail', quantity: 3, unit: 'gousse' },
      { name: 'Beurre', quantity: 30, unit: 'g' },
    ],
    steps: [
      'Sortir la viande à température ambiante.',
      'Cuire les frites au four.',
      'Saisir la côte de bœuf puis laisser reposer avant de trancher.',
    ],
  },
  {
    name: 'Pot-au-feu dominical',
    emoji: '🍲',
    mealType: 'DINNER',
    tags: ['Maison'],
    prepMinutes: 20,
    cookMinutes: 120,
    servings: 4,
    ingredients: [
      { name: 'Bœuf à braiser', quantity: 600, unit: 'g' },
      { name: 'Carotte', quantity: 3, unit: 'pièce' },
      { name: 'Poireau', quantity: 2, unit: 'pièce' },
      { name: 'Pomme de terre', quantity: 4, unit: 'pièce' },
      { name: 'Oignon', quantity: 1, unit: 'pièce' },
    ],
    steps: [
      "Mettre la viande à mijoter dans l'eau avec l'oignon.",
      'Ajouter les légumes après 1 heure.',
      'Laisser cuire encore 1 heure et servir.',
    ],
  },
  {
    name: 'Curry de lentilles',
    emoji: '🍛',
    mealType: 'DINNER',
    tags: ['Végét.'],
    prepMinutes: 10,
    cookMinutes: 25,
    servings: 3,
    ingredients: [
      { name: 'Lentilles corail', quantity: 250, unit: 'g' },
      { name: 'Lait de coco', quantity: 400, unit: 'ml' },
      { name: 'Tomates', quantity: 2, unit: 'pièce' },
      { name: 'Curry', quantity: 1, unit: 'cuillère à soupe' },
      { name: 'Oignon', quantity: 1, unit: 'pièce' },
    ],
    steps: [
      "Faire revenir l'oignon.",
      'Ajouter les lentilles, tomates et lait de coco.',
      'Mijoter 20 minutes avec le curry.',
    ],
  },
  {
    name: 'Poulet rôti dominical',
    emoji: '🍗',
    mealType: 'DINNER',
    tags: ['Festif'],
    prepMinutes: 15,
    cookMinutes: 90,
    servings: 4,
    ingredients: [
      { name: 'Poulet entier', quantity: 1, unit: 'pièce' },
      { name: 'Pomme de terre', quantity: 600, unit: 'g' },
      { name: 'Ail', quantity: 1, unit: 'tête' },
      { name: 'Thym', quantity: 2, unit: 'branche' },
      { name: "Huile d'olive", quantity: 2, unit: 'cuillère à soupe' },
    ],
    steps: [
      'Préchauffer le four à 200°C.',
      "Badigeonner le poulet d'huile d'olive et assaisonner.",
      'Rôtir 1h30 avec les pommes de terre autour.',
    ],
  },
  {
    name: "Pomme & beurre d'amande",
    emoji: '🍎',
    mealType: 'SNACK',
    tags: ['Sain', 'Rapide'],
    prepMinutes: 3,
    cookMinutes: 0,
    servings: 1,
    ingredients: [
      { name: 'Pomme', quantity: 1, unit: 'pièce' },
      { name: "Beurre d'amande", quantity: 1, unit: 'cuillère à soupe' },
    ],
    steps: ['Couper la pomme en tranches.', "Servir avec le beurre d'amande."],
  },
  {
    name: 'Smoothie bowl',
    emoji: '🫐',
    mealType: 'SNACK',
    tags: ['Sain'],
    prepMinutes: 5,
    cookMinutes: 0,
    servings: 1,
    ingredients: [
      { name: 'Myrtilles', quantity: 100, unit: 'g' },
      { name: 'Banane', quantity: 1, unit: 'pièce' },
      { name: "Lait d'amande", quantity: 100, unit: 'ml' },
      { name: 'Granola', quantity: 30, unit: 'g' },
    ],
    steps: [
      'Mixer les myrtilles, la banane et le lait d’amande.',
      'Verser dans un bol.',
      'Parsemer de granola.',
    ],
  },
];

async function main() {
  // Seul le compte de démo est réinitialisé (cascade sur ses données) : les comptes créés
  // via l'inscription ne sont jamais touchés par le seed.
  console.log('Réinitialisation du compte de démo…');
  await prisma.user.deleteMany({ where: { email: DEMO_EMAIL } });
  const user = await prisma.user.create({
    data: {
      email: DEMO_EMAIL,
      passwordHash: await hashPassword(DEMO_PASSWORD),
      displayName: 'Camille',
      avatarEmoji: '🌿',
      avatarColor: 'sage',
      householdType: 'DUO',
      householdSize: 2,
    },
  });

  console.log('Création des tags…');
  const tagByName = new Map<string, string>();
  for (const tag of TAGS) {
    const created = await prisma.tag.create({ data: { ...tag, userId: user.id } });
    tagByName.set(tag.name, created.id);
  }

  console.log('Création des recettes…');
  const recipeByName = new Map<string, string>();
  for (const recipe of RECIPES) {
    const created = await prisma.recipe.create({
      data: {
        userId: user.id,
        name: recipe.name,
        emoji: recipe.emoji,
        mealType: recipe.mealType,
        prepMinutes: recipe.prepMinutes,
        cookMinutes: recipe.cookMinutes,
        servings: recipe.servings,
        ingredients: {
          create: recipe.ingredients.map((ingredient, index) => ({
            ...ingredient,
            order: index,
          })),
        },
        steps: {
          create: recipe.steps.map((text, index) => ({ text, order: index })),
        },
        tags: {
          create: recipe.tags.map((tagName) => ({
            tag: { connect: { id: tagByName.get(tagName) } },
          })),
        },
      },
    });
    recipeByName.set(recipe.name, created.id);
  }

  console.log('Génération du planning de la semaine en cours…');
  const [mon, tue, wed, thu, fri, sat, sun] = getWeekDates(getWeekStart());

  type PlannedSeed = { date: string; mealType: MealType; recipe: string; multiplier?: number };

  const PLANNING: PlannedSeed[] = [
    { date: mon, mealType: 'BREAKFAST', recipe: 'Œufs brouillés' },
    { date: mon, mealType: 'LUNCH', recipe: 'Salade Caesar' },
    { date: mon, mealType: 'DINNER', recipe: 'Pâtes carbonara' },

    { date: tue, mealType: 'BREAKFAST', recipe: 'Granola & yaourt' },
    { date: tue, mealType: 'LUNCH', recipe: 'Ramen végétarien' },
    { date: tue, mealType: 'DINNER', recipe: 'Couscous royal', multiplier: 2 },
    { date: tue, mealType: 'SNACK', recipe: "Pomme & beurre d'amande" },

    { date: wed, mealType: 'BREAKFAST', recipe: 'Pancakes aux myrtilles' },
    { date: wed, mealType: 'LUNCH', recipe: 'Tacos poulet-avocat' },
    { date: wed, mealType: 'DINNER', recipe: 'Saumon teriyaki' },

    { date: thu, mealType: 'LUNCH', recipe: 'Pizza margherita' },
    { date: thu, mealType: 'LUNCH', recipe: 'Falafels maison' },
    { date: thu, mealType: 'DINNER', recipe: 'Curry de lentilles' },
    { date: thu, mealType: 'SNACK', recipe: 'Smoothie bowl' },

    { date: fri, mealType: 'BREAKFAST', recipe: 'Crêpes du weekend' },
    { date: fri, mealType: 'LUNCH', recipe: 'Bento japonais' },
    { date: fri, mealType: 'DINNER', recipe: 'Côte de bœuf & frites' },

    { date: sat, mealType: 'BREAKFAST', recipe: 'Croissants & café' },
    { date: sat, mealType: 'LUNCH', recipe: 'Salade niçoise' },
    { date: sat, mealType: 'DINNER', recipe: 'Pot-au-feu dominical' },
    { date: sat, mealType: 'SNACK', recipe: "Pomme & beurre d'amande" },

    { date: sun, mealType: 'DINNER', recipe: 'Poulet rôti dominical' },
  ];

  for (const planned of PLANNING) {
    await prisma.plannedMeal.create({
      data: {
        userId: user.id,
        date: planned.date,
        mealType: planned.mealType,
        multiplier: planned.multiplier ?? 1,
        recipeId: recipeByName.get(planned.recipe)!,
      },
    });
  }

  console.log(
    `Seed terminé : ${RECIPES.length} recettes, ${TAGS.length} tags, ${PLANNING.length} repas planifiés (semaine du ${mon}).`,
  );
  console.log(`Compte de démo : ${DEMO_EMAIL} / ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
