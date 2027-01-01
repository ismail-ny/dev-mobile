import type { ImgName } from '../images';

export type Aisle = 'Fruits et légumes' | 'Viandes et poissons' | 'Crèmerie et œufs' | 'Épicerie';
export type FoodGroup = 'Protéines' | 'Féculents' | 'Légumes' | 'Fruits' | 'Matières grasses' | 'Autres';

/** Valeurs pour 100 g de partie comestible. `price` : DH pour 100 g, estimation ; null = prix indisponible (RG06). */
export type Food = {
  id: string;
  name: string;
  short?: string;
  kcal: number;
  prot: number;
  carb: number;
  fat: number;
  price: number | null;
  aisle: Aisle;
  group: FoodGroup;
  img?: ImgName;
  /** Aliment affiché dans le catalogue */
  listed?: boolean;
  /** Unité liquide et densité (g par ml) : 1 ml d'huile = 0,92 g */
  ml?: number;
  note?: string;
  /** Portion proposée par défaut, en g (ou ml si liquide) */
  portion: number;
};

const f = (
  id: string, name: string, v: [number, number, number, number], price: number | null,
  aisle: Aisle, group: FoodGroup, portion: number, extra: Partial<Food> = {},
): Food => ({ id, name, kcal: v[0], prot: v[1], carb: v[2], fat: v[3], price, aisle, group, portion, ...extra });

const VP: Aisle = 'Viandes et poissons', CO: Aisle = 'Crèmerie et œufs', FL: Aisle = 'Fruits et légumes', EP: Aisle = 'Épicerie';

export const FOODS: Food[] = [
  f('poulet', 'Blanc de poulet', [110, 23.1, 0, 1.2], 8, VP, 'Protéines', 150, { short: 'Poulet, cru', img: 'c_poulet', listed: true, note: 'Viande maigre · à cuire à cœur' }),
  f('saumon', 'Saumon', [208, 20.4, 0, 13.4], 22, VP, 'Protéines', 150, { img: 'c_saumoncru', listed: true, note: 'Poisson gras · source d’oméga 3' }),
  f('oeufs', 'Œufs', [143, 12.6, 0.7, 9.5], 2.6, CO, 'Protéines', 100, { img: 'c_oeufs', listed: true, note: 'Protéine complète · à tout repas' }),
  f('lentilles', 'Lentilles cuites', [116, 9, 20.1, 0.4], 1.1, EP, 'Protéines', 180, { short: 'Lentilles', img: 'c_lentilles', listed: true, note: 'Légumineuse · riche en fibres' }),
  f('riz', 'Riz blanc cuit', [130, 2.7, 28.2, 0.3], 0.6, EP, 'Féculents', 200, { short: 'Riz cuit', img: 'c_riz', listed: true, note: 'Féculent · poids après cuisson' }),
  f('pain', 'Pain complet', [247, 13, 41, 3.4], 1.2, EP, 'Féculents', 60, { img: 'c_pain', listed: true, note: 'Féculent · deux tranches ≈ 60 g' }),
  f('brocoli', 'Brocoli', [34, 2.8, 6.6, 0.4], 2.5, FL, 'Légumes', 120, { img: 'c_brocoli', listed: true, note: 'Légume · cru ou vapeur' }),
  f('tomates', 'Tomates', [18, 0.9, 3.9, 0.2], 0.8, FL, 'Légumes', 100, { img: 'c_tomate', listed: true, note: 'Légume · cru ou cuit' }),
  f('carottes', 'Carottes', [41, 0.9, 9.6, 0.2], 0.6, FL, 'Légumes', 100, { img: 'c_carotte', listed: true, note: 'Légume · cru ou cuit' }),
  f('poivrons', 'Poivrons', [31, 1, 6, 0.3], 1.8, FL, 'Légumes', 60, { img: 'c_poivron', listed: true, note: 'Légume · cru ou grillé' }),
  f('avocat', 'Avocat', [160, 2, 8.5, 14.7], 3.5, FL, 'Fruits', 60, { img: 'c_avocat', listed: true, note: 'Fruit · conseillé à midi ou le soir' }),
  f('banane', 'Banane', [89, 1.1, 22.8, 0.3], 1.4, FL, 'Fruits', 120, { img: 'c_banane', listed: true, note: 'Fruit · pratique avant une séance' }),
  f('fraises', 'Fraises', [33, 0.7, 7.7, 0.3], 2.5, FL, 'Fruits', 100, { img: 'c_fraise', listed: true, note: 'Fruit · frais ou surgelé' }),
  f('huile', 'Huile d’olive', [884, 0, 0, 100], 10, EP, 'Matières grasses', 5, { img: 'c_huile', listed: true, ml: 0.92, note: 'Matière grasse · 1 ml = 0,92 g' }),
  f('noix', 'Noix, mélange', [560, 16, 33, 42], null, EP, 'Autres', 20, { img: 'c_noix', listed: true, note: 'Fruits à coque · prix non renseigné' }),
  f('merlan', 'Merlan', [90, 18, 0, 1.8], 9, VP, 'Protéines', 150),
  f('yaourt', 'Yaourt nature', [61, 3.5, 4.7, 3.3], 1.4, CO, 'Protéines', 125),
  f('lait', 'Lait demi-écrémé', [46, 3.3, 4.8, 1.6], 0.9, CO, 'Autres', 200, { ml: 1 }),
  f('courgette', 'Courgette et aubergine', [21, 1.1, 4.5, 0.2], 1, FL, 'Légumes', 120),
  f('haricots', 'Haricots verts', [31, 1.8, 7, 0.2], 1.6, FL, 'Légumes', 100),
  f('citron', 'Citron', [29, 1.1, 9.3, 0.3], 1.2, FL, 'Fruits', 20),
  f('pdt', 'Pommes de terre', [77, 2, 17, 0.1], 0.6, FL, 'Féculents', 150),
  f('oignon', 'Oignon', [40, 1.1, 9.3, 0.1], 0.5, FL, 'Légumes', 30),
  f('myrtilles', 'Myrtilles', [57, 0.7, 14.5, 0.3], 9, FL, 'Fruits', 60),
  f('avoine', 'Flocons d’avoine', [370, 13.5, 59, 7], 2.2, EP, 'Féculents', 60),
  f('amandes', 'Amandes', [579, 21, 22, 50], 12, EP, 'Autres', 15),
  f('cajou', 'Noix de cajou', [553, 18, 30, 44], 13, EP, 'Autres', 15),
  f('rouges', 'Haricots rouges', [127, 8.7, 22.8, 0.5], 1.8, EP, 'Protéines', 60),
  f('feta', 'Feta', [264, 14.2, 4.1, 21.3], 11, CO, 'Protéines', 40),
  f('olives', 'Olives noires', [115, 0.8, 6.3, 10.7], 5, EP, 'Autres', 20),
  f('mozzarella', 'Mozzarella', [280, 18, 3, 22], 9, CO, 'Protéines', 60),
];

const MAP = new Map(FOODS.map((x) => [x.id, x]));
export const food = (id: string): Food => {
  const x = MAP.get(id);
  if (!x) throw new Error(`Aliment inconnu : ${id}`);
  return x;
};
export const LISTED = FOODS.filter((x) => x.listed);
