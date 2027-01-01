# FitTrack – application mobile (Android et iPhone)

React Native + Expo (SDK 58) + TypeScript, comme demandé dans le cahier des charges.

## Lancer l'application sur ton téléphone

1. Installe **Node.js** (version 22 LTS ou plus récente) : https://nodejs.org
2. Installe l'application **Expo Go** sur ton téléphone (Play Store ou App Store).
3. Ouvre un terminal dans ce dossier `FitTrack`, puis tape :

```bash
npm install
npx expo start
```

4. Scanne le QR code : avec Expo Go sur Android, avec l'appareil photo sur iPhone.
   Le téléphone et l'ordinateur doivent être sur le même Wi-Fi. Sinon : `npx expo start --tunnel`.

Si Expo Go indique que la version du projet est différente de la sienne, installe la version d'Expo Go
qui correspond au SDK 58, ou crée l'application (ci-dessous).

Dans un navigateur : `npm run web`.

## Créer l'application à installer (.apk)

```bash
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```

Il faut un compte Expo gratuit. Pour l'App Store, Apple demande un compte développeur payant.

## Où se trouve quoi

| Dossier | Contenu |
|---|---|
| `App.tsx` | démarrage, polices, liste des 40 écrans |
| `src/screens/` | les écrans : compte, accueil, entraînement, nutrition, composer, santé, communauté |
| `src/ui.tsx`, `src/charts.tsx` | boutons, cartes, champs, anneaux, graphiques |
| `src/theme.ts` | toutes les couleurs et la police |
| `src/data/` | aliments, recettes, exercices et exemples de publications |
| `src/lib/calc.ts` | calculs : calories, macros, prix, courses, IMC |
| `src/lib/plan.ts` | objectifs du jour, séances et repas adaptés à chaque utilisateur |
| `src/lib/exclusions.ts` | aliments exclus et allergies, ingrédients des recettes compris |
| `src/lib/auth.ts` | comptes du téléphone (empreinte et sel dans le coffre sécurisé) |
| `src/lib/persist.ts` | file d'écriture : une opération à la fois, nouvel essai après un échec |
| `src/db/` | base SQLite : schéma et migrations, lecture et écriture, copie des anciennes sauvegardes |
| `src/state.ts`, `src/store.tsx` | données de l'utilisateur connecté |
| `assets/photos/` | les photos des maquettes |
| `docs/registre-photos.csv` | auteur, source et licence de chaque photo |

Vérifier le code : `npm run typecheck`.

## Base de données locale

- **Android et iPhone** : SQLite (`expo-sqlite`), fichier `fittrack.db`. **Web** : AsyncStorage, comme avant (`src/db/index.web.ts`).
- Chaque ligne porte un `user_id`. Supprimer un compte efface ses lignes et son ancienne sauvegarde, pas celles des autres.
- Seules les lignes changées sont écrites, dans une transaction. Après un échec, les changements restent en mémoire et sont réessayés.
- Les anciennes sauvegardes (`fittrack.state.v2.<id>`) sont copiées une seule fois, puis relues et comparées. Elles restent sur le téléphone, mais ne sont plus lues.
- La base n'est pas chiffrée par l'application. Les mots de passe n'y sont pas, même sous forme d'empreinte.
- **Changer le schéma** : ajouter une migration à la fin de `MIGRATIONS` (`src/db/schema.ts`), sans modifier les précédentes, puis adapter `src/db/rows.ts`.
- **Nouveau champ dans `src/state.ts`** : il n'est enregistré sur téléphone que s'il est ajouté dans `src/db/rows.ts`.

## À faire avant la mise en ligne

- **Serveur** : il n'y a pas encore d'API ni de base en ligne. Compte et données restent sur le téléphone.
  Plusieurs comptes sont possibles, chacun avec ses propres données.
  À brancher : `src/lib/auth.ts` (comptes) et `src/db/` (données).
- **Rappels** : les réglages sont enregistrés, mais aucune notification n'est envoyée.
- **Communauté** : les membres et publications sont des exemples (`src/data/community.ts`) ; messages privés et publications partagées demandent le serveur.
- **Textes légaux** et adresse de contact : à fournir.
- **Prix, valeurs nutritionnelles et calcul des besoins** (Mifflin-St Jeor) : estimations à faire valider.
- **Espace d'administration** : c'est une application web séparée, elle n'est pas dans ce dossier.
