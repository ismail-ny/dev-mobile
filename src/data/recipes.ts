import type { ImgName } from '../images';

export type MealIndex = 0 | 1 | 2 | 3;
export const MEALS = ['Petit-déjeuner', 'Déjeuner', 'Collation', 'Dîner'] as const;

/** Quantités en grammes pour UNE portion ; `label` et `show` servent à l'affichage. */
export type Ingredient = { food: string; g: number; label?: string; show?: string };
export type Step = { text: string; imgs?: ImgName[] };
export type Recipe = {
  id: string;
  name: string;
  title: string;
  /** Nom court dans le programme */
  plan: string;
  /** Nom dans le journal */
  entry: string;
  cut?: ImgName;
  photo?: ImgName;
  minutes: number;
  meals: MealIndex[];
  tag: string;
  tags: string[];
  unit?: string;
  /** Exclusions qui retirent la recette des suggestions */
  contains: string[];
  ingredients: Ingredient[];
  steps: Step[];
};

const HUILE10: Ingredient = { food: 'huile', g: 9.2, show: '10 ml' };
const HUILE5: Ingredient = { food: 'huile', g: 4.6, show: '5 ml' };

export const RECIPES: Recipe[] = [
  {
    id: 'salade', name: 'Salade avocat, haricots rouges', title: 'Salade avocat, haricots rouges et feta', plan: 'Salade avocat', entry: 'Salade avocat, haricots rouges',
    cut: 'c_salade', minutes: 15, meals: [1, 3], tag: 'Végétarien', tags: ['Facile', 'Sans gluten', 'Végétarien'], contains: ['lait', 'legumineuses'],
    ingredients: [{ food: 'avocat', g: 50 }, { food: 'rouges', g: 60, label: 'Haricots rouges cuits' }, { food: 'tomates', g: 80, label: 'Tomates cerises' }, { food: 'poivrons', g: 60, label: 'Poivron rouge' }, { food: 'olives', g: 20 }, { food: 'oignon', g: 20 }, { food: 'feta', g: 40, label: 'Fromage type feta' }, HUILE5],
    steps: [
      { text: 'Rince et égoutte les haricots rouges.' },
      { text: 'Coupe les tomates en deux, le poivron et le fromage en dés, l’oignon en petits morceaux.', imgs: ['c_tomate', 'c_poivron'] },
      { text: 'Coupe l’avocat en dernier pour qu’il ne noircisse pas.', imgs: ['c_avocat'] },
      { text: 'Dispose chaque ingrédient en parts dans un grand bol, avec les olives.', imgs: ['c_salade'] },
      { text: 'Arrose d’huile d’olive juste avant de servir.', imgs: ['c_huile'] },
    ],
  },
  {
    id: 'tajine', name: 'Tajine de poisson', title: 'Tajine de poisson aux légumes', plan: 'Tajine de poisson', entry: 'Tajine de poisson',
    cut: 'c_tajine', photo: 'tajine', minutes: 45, meals: [1, 3], tag: 'Sans gluten', tags: ['Facile', 'Sans gluten', 'Sans lait'], contains: ['poisson'],
    ingredients: [{ food: 'merlan', g: 150 }, { food: 'pdt', g: 120 }, { food: 'courgette', g: 80 }, { food: 'tomates', g: 120 }, { food: 'citron', g: 20 }, HUILE10],
    steps: [
      { text: 'Coupe les pommes de terre, la courgette et l’aubergine en rondelles.' },
      { text: 'Écrase les tomates et fais-les revenir 5 min avec l’huile et les épices.', imgs: ['c_tomate', 'c_huile'] },
      { text: 'Dispose les légumes dans le tajine, couvre et laisse cuire 25 min à feu doux.' },
      { text: 'Ajoute le poisson et la sauce, puis poursuis 12 min : la chair doit se détacher facilement.', imgs: ['c_tajine'] },
      { text: 'Sers avec le citron.' },
    ],
  },
  {
    id: 'omelette', name: 'Omelette aux poivrons', title: 'Omelette aux poivrons', plan: 'Omelette aux poivrons', entry: 'Omelette aux poivrons',
    cut: 'c_omelette', photo: 'omelette', minutes: 15, meals: [0, 3], tag: 'Végétarien', tags: ['Facile', 'Sans gluten', 'Végétarien'], contains: ['oeufs'],
    ingredients: [{ food: 'oeufs', g: 150 }, { food: 'poivrons', g: 50 }, { food: 'oignon', g: 30 }, HUILE5],
    steps: [
      { text: 'Coupe le poivron et l’oignon en petits dés.', imgs: ['c_poivron'] },
      { text: 'Fais-les revenir 5 min dans l’huile, à feu moyen.', imgs: ['c_huile'] },
      { text: 'Bats les œufs, sale, poivre et verse sur les légumes.', imgs: ['c_oeufs'] },
      { text: 'Laisse prendre 4 min, plie et sers quand l’œuf est bien cuit.', imgs: ['c_omelette'] },
    ],
  },
  {
    id: 'saumon', name: 'Darne de saumon, brocoli', title: 'Darne de saumon, brocoli', plan: 'Darne de saumon', entry: 'Darne de saumon, brocoli',
    cut: 'c_saumon', photo: 'saumon', minutes: 20, meals: [1, 3], tag: 'Oméga 3', tags: ['Facile', 'Sans gluten', 'Oméga 3'], contains: ['poisson'],
    ingredients: [{ food: 'saumon', g: 180 }, { food: 'brocoli', g: 120 }, { food: 'tomates', g: 80 }, { food: 'citron', g: 20 }, HUILE5],
    steps: [
      { text: 'Fais cuire le brocoli 6 min à la vapeur.', imgs: ['c_brocoli'] },
      { text: 'Huile et sale le saumon, puis fais-le griller 4 à 5 min par face.', imgs: ['c_saumoncru', 'c_huile'] },
      { text: 'Ajoute les tomates dans la poêle les deux dernières minutes.', imgs: ['c_tomate'] },
      { text: 'Sers avec le brocoli et le citron.', imgs: ['c_saumon'] },
    ],
  },
  {
    id: 'caprese', name: 'Tomates, mozzarella, basilic', title: 'Tomates, mozzarella, olives et basilic', plan: 'Tomates, mozzarella', entry: 'Tomates, mozzarella, basilic',
    cut: 'c_caprese', minutes: 10, meals: [1, 3], tag: 'Végétarien', tags: ['Facile', 'Sans gluten', 'Végétarien'], contains: ['lait'],
    ingredients: [{ food: 'tomates', g: 200 }, { food: 'mozzarella', g: 60 }, { food: 'olives', g: 30 }, HUILE10],
    steps: [
      { text: 'Coupe les tomates en quartiers.', imgs: ['c_tomate'] },
      { text: 'Égoutte la mozzarella et déchire-la en morceaux.' },
      { text: 'Mélange avec les olives et quelques feuilles de basilic.', imgs: ['c_caprese'] },
      { text: 'Arrose d’huile d’olive juste avant de servir.', imgs: ['c_huile'] },
    ],
  },
  {
    id: 'avoine', name: 'Flocons d’avoine aux fraises', title: 'Flocons d’avoine aux fraises', plan: 'Flocons d’avoine', entry: 'Flocons d’avoine aux fraises',
    cut: 'c_avoine', photo: 'avoine', minutes: 10, meals: [0], tag: 'Végétarien', tags: ['Facile', 'Végétarien'], contains: ['gluten', 'lait'],
    ingredients: [{ food: 'avoine', g: 60 }, { food: 'lait', g: 200, show: '200 ml' }, { food: 'fraises', g: 100 }],
    steps: [
      { text: 'Verse les flocons et le lait dans une casserole.' },
      { text: 'Fais chauffer 5 min à feu doux en remuant.' },
      { text: 'Coupe les fraises et dépose-les sur le bol.', imgs: ['c_fraise', 'c_avoine'] },
    ],
  },
  {
    id: 'yaourt', name: 'Yaourt, myrtilles et noix', title: 'Yaourt, myrtilles et noix', plan: 'Yaourt, myrtilles et noix', entry: 'Yaourt, myrtilles et noix',
    cut: 'c_yaourt', photo: 'yaourt', minutes: 5, meals: [0, 2], tag: 'Végétarien', tags: ['Facile', 'Sans gluten', 'Végétarien'], unit: 'bol', contains: ['lait', 'coque'],
    ingredients: [{ food: 'yaourt', g: 180 }, { food: 'myrtilles', g: 60 }, { food: 'amandes', g: 15 }, { food: 'cajou', g: 15 }],
    steps: [
      { text: 'Verse le yaourt dans un bol.' },
      { text: 'Ajoute les myrtilles, les amandes et les noix de cajou.', imgs: ['c_yaourt'] },
    ],
  },
  {
    id: 'poulet', name: 'Poulet grillé au citron', title: 'Poulet grillé au citron', plan: 'Poulet au citron', entry: 'Poulet grillé au citron',
    photo: 'poulet', minutes: 35, meals: [1, 3], tag: 'Riche en protéines', tags: ['Facile', 'Sans gluten', 'Sans lait'], contains: [],
    ingredients: [{ food: 'poulet', g: 160 }, { food: 'courgette', g: 120 }, { food: 'poivrons', g: 60 }, { food: 'carottes', g: 50 }, { food: 'haricots', g: 40 }, { food: 'citron', g: 40 }, HUILE10],
    steps: [
      { text: 'Marine le poulet 15 min avec la moitié du citron, l’huile, le romarin, sel et poivre.', imgs: ['c_poulet', 'c_huile'] },
      { text: 'Coupe la courgette et l’aubergine en tranches épaisses, puis fais-les griller 4 min par face.' },
      { text: 'Saisis le poulet 6 à 7 min par face, jusqu’à ce que le centre soit bien cuit.' },
      { text: 'Sers avec les poivrons, carottes et haricots verts croquants, et le reste du citron.', imgs: ['c_poivron', 'c_carotte'] },
    ],
  },
];

const MAP = new Map(RECIPES.map((x) => [x.id, x]));
export const recipe = (id: string): Recipe => {
  const x = MAP.get(id);
  if (!x) throw new Error(`Recette inconnue : ${id}`);
  return x;
};
