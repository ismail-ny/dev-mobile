import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { DefaultTheme, NavigationContainer, type LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import React from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import type { RouteName, Routes } from './src/nav';
import { Accueil } from './src/screens/accueil';
import { Budget, Composer, ComposerBase, ComposerResume, Courses } from './src/screens/composer';
import { Bienvenue, Connexion, Entrainement, Exclusions, Inscription, Loading, Objectif, Preferences, Questionnaire } from './src/screens/compte';
import { Exercice, Exercices, Programme, Seance } from './src/screens/entrainement';
import { Aliment, Aliments, AjouterRepas, Journal, NutritionSemaine, Recette, Recettes, Suggestions } from './src/screens/nutrition';
import { NonEnregistre, Probleme } from './src/screens/erreur';
import { AjoutMesure, Habitudes, Hydratation, Mensurations, Poids, Sante, Sommeil, Statistiques } from './src/screens/sante';
import { Amis, Challenges, Communaute, Decouvrir, Profil, Reglages } from './src/screens/social';
import { StoreProvider, useStore } from './src/store';
import { C } from './src/theme';

const Stack = createNativeStackNavigator<Routes>();
const SCREENS: Record<RouteName, React.ComponentType> = {
  Bienvenue, Inscription, Connexion, Questionnaire, Objectif, Preferences, Exclusions, Entrainement, Accueil, Programme, Exercices, Exercice, Seance,
  Journal, AjouterRepas, NutritionSemaine, Aliments, Aliment, Recettes, Recette, Suggestions, ComposerBase, Composer, ComposerResume, Courses, Budget,
  Sante, Habitudes, Sommeil, Hydratation, Mensurations, Poids, AjoutMesure, Statistiques, Communaute, Decouvrir, Amis, Challenges, Profil, Reglages,
};
const TABS: RouteName[] = ['Accueil', 'Programme', 'Journal', 'Statistiques', 'Profil', 'Communaute', 'Decouvrir', 'Amis', 'Challenges'];
const PUBLIC: RouteName[] = ['Bienvenue', 'Inscription', 'Connexion'];
const SETUP: RouteName[] = ['Questionnaire'];
const PRIVATE = (Object.keys(SCREENS) as RouteName[]).filter((n) => !PUBLIC.includes(n) && !SETUP.includes(n));
const linkingFor = (names: RouteName[]): LinkingOptions<Routes> => ({ prefixes: ['fittrack://'], config: { screens: Object.fromEntries(names.map((n) => [n, n])) as Record<RouteName, string> } });
const LINKS = { public: linkingFor(PUBLIC), setup: linkingFor(SETUP), private: linkingFor(PRIVATE) };
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.bg, primary: C.main, text: C.text } };

function Root() {
  const { s, account, ready, problem, unsaved, retrySave } = useStore();
  const [fonts, fontError] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  if (!ready || (!fonts && !fontError)) return <Loading />;
  if (problem) return <Probleme {...problem} />;
  // Sans compte, aucun écran personnel n'existe. La clé repart de zéro à chaque changement de compte.
  const mode = !account ? 'public' : s.onboarded ? 'private' : 'setup', names = { public: PUBLIC, setup: SETUP, private: PRIVATE }[mode];
  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer key={`${mode}-${account?.id ?? ''}`} theme={theme} linking={LINKS[mode]} documentTitle={{ formatter: () => 'FitTrack' }}>
        <Stack.Navigator initialRouteName={mode === 'public' ? 'Bienvenue' : mode === 'setup' ? 'Questionnaire' : 'Accueil'} screenOptions={{ headerShown: false }}>
          {names.map((n) => <Stack.Screen key={n} name={n} component={SCREENS[n]} options={{ animation: TABS.includes(n) ? 'none' : 'default', presentation: n === 'AjouterRepas' || n === 'AjoutMesure' ? 'modal' : 'card' }} />)}
        </Stack.Navigator>
      </NavigationContainer>
      {unsaved ? <NonEnregistre retry={retrySave} /> : null}
    </View>
  );
}
export default function App() {
  return <SafeAreaProvider><StoreProvider><Root /></StoreProvider></SafeAreaProvider>;
}
