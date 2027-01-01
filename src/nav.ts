import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

export type Routes = {
  Bienvenue: undefined; Inscription: undefined; Connexion: undefined; Questionnaire: undefined;
  Objectif: undefined; Preferences: undefined; Exclusions: undefined; Entrainement: undefined;
  Accueil: undefined; Programme: undefined; Exercices: undefined; Exercice: { id: string }; Seance: undefined;
  Journal: undefined; AjouterRepas: undefined; NutritionSemaine: undefined; Aliments: undefined; Aliment: { id: string };
  Recettes: undefined; Recette: { id: string }; Suggestions: undefined;
  ComposerBase: undefined; Composer: undefined; ComposerResume: undefined; Courses: undefined; Budget: undefined;
  Sante: undefined; Habitudes: undefined; Sommeil: undefined; Hydratation: undefined; Mensurations: undefined; Poids: { id: string } | undefined;
  AjoutMesure: { type?: string } | undefined; Statistiques: undefined;
  Communaute: undefined; Decouvrir: undefined; Amis: undefined; Challenges: undefined; Profil: undefined; Reglages: undefined;
};
export type RouteName = keyof Routes;
export const useNav = () => useNavigation<NativeStackNavigationProp<Routes>>();
export const useParams = <T extends RouteName>() => useRoute().params as Routes[T];
