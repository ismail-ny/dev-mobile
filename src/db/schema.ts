/**
 * Schéma de fittrack.db. Une migration publiée ne se modifie plus : on en ajoute une à la fin.
 * PRAGMA user_version garde le numéro de la dernière migration appliquée.
 * Les aliments, recettes et exercices restent dans src/data : seul leur identifiant est enregistré.
 */
const USER = 'user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE';

const V1 = `
CREATE TABLE users (id TEXT PRIMARY KEY NOT NULL, email TEXT UNIQUE, created_at TEXT NOT NULL);
-- Sans lien avec users : la trace d'un compte supprimé doit rester pour ne jamais recopier son ancienne sauvegarde
CREATE TABLE migrations_log (user_id TEXT PRIMARY KEY NOT NULL, status TEXT NOT NULL CHECK (status IN ('copied', 'deleted')), at TEXT NOT NULL);

CREATE TABLE profiles (${USER}, onboarded INTEGER, name TEXT, age REAL, sex TEXT, height REAL, level TEXT, goal TEXT, target REAL, PRIMARY KEY (user_id));
CREATE TABLE settings (${USER}, kcal REAL, prot REAL, carb REAL, fat REAL, glasses REAL, budget REAL, sleep REAL, kcal_manual INTEGER,
  days TEXT, time TEXT, gear TEXT, visibility TEXT, notif_seance INTEGER, notif_eau INTEGER, notif_repas INTEGER, notif_bilan INTEGER, notif_social INTEGER,
  shop_week TEXT, PRIMARY KEY (user_id));
CREATE TABLE food_preferences (${USER}, kind TEXT NOT NULL, value TEXT NOT NULL, pos INTEGER NOT NULL, PRIMARY KEY (user_id, kind, value));

CREATE TABLE meal_entries (${USER}, id TEXT NOT NULL, date TEXT NOT NULL, meal INTEGER, kind TEXT, ref TEXT, qty REAL, label TEXT, pos INTEGER NOT NULL, PRIMARY KEY (user_id, id));
CREATE INDEX meal_entries_date ON meal_entries (user_id, date);
CREATE TABLE meal_plans (${USER}, date TEXT NOT NULL, meal INTEGER NOT NULL, manual INTEGER NOT NULL, PRIMARY KEY (user_id, date, meal));
CREATE TABLE meal_plan_items (${USER}, date TEXT NOT NULL, meal INTEGER NOT NULL, pos INTEGER NOT NULL, kind TEXT, ref TEXT, qty REAL, PRIMARY KEY (user_id, date, meal, pos),
  FOREIGN KEY (user_id, date, meal) REFERENCES meal_plans (user_id, date, meal) ON DELETE CASCADE);
CREATE TABLE saved_meals (${USER}, id TEXT NOT NULL, name TEXT, pos INTEGER NOT NULL, PRIMARY KEY (user_id, id));
CREATE TABLE saved_meal_items (${USER}, meal_id TEXT NOT NULL, pos INTEGER NOT NULL, kind TEXT, ref TEXT, qty REAL, PRIMARY KEY (user_id, meal_id, pos),
  FOREIGN KEY (user_id, meal_id) REFERENCES saved_meals (user_id, id) ON DELETE CASCADE);
CREATE TABLE shopping_items (${USER}, kind TEXT NOT NULL, id TEXT NOT NULL, name TEXT, checked INTEGER, pos INTEGER NOT NULL, PRIMARY KEY (user_id, kind, id));
CREATE TABLE pantry (${USER}, recipe_id TEXT NOT NULL, food_id TEXT NOT NULL, PRIMARY KEY (user_id, recipe_id, food_id));

-- workout_id vide = jour de repos
CREATE TABLE planned_workouts (${USER}, date TEXT NOT NULL, workout_id TEXT, name TEXT, minutes REAL, time TEXT, done INTEGER, manual INTEGER NOT NULL, PRIMARY KEY (user_id, date));
CREATE TABLE planned_workout_lines (${USER}, date TEXT NOT NULL, pos INTEGER NOT NULL, exercise_id TEXT, sets REAL, reps REAL, weighted INTEGER, seconds REAL, PRIMARY KEY (user_id, date, pos),
  FOREIGN KEY (user_id, date) REFERENCES planned_workouts (user_id, date) ON DELETE CASCADE);
CREATE TABLE workout_sessions (${USER}, id TEXT NOT NULL, date TEXT NOT NULL, workout TEXT, seconds REAL, pos INTEGER NOT NULL, PRIMARY KEY (user_id, id));
CREATE INDEX workout_sessions_date ON workout_sessions (user_id, date);
-- Garde aussi les exercices de la séance dont aucune série n'a été validée
CREATE TABLE workout_session_exercises (${USER}, session_id TEXT NOT NULL, line INTEGER NOT NULL, exercise_id TEXT, PRIMARY KEY (user_id, session_id, line),
  FOREIGN KEY (user_id, session_id) REFERENCES workout_sessions (user_id, id) ON DELETE CASCADE);
CREATE TABLE workout_sets (${USER}, session_id TEXT NOT NULL, line INTEGER NOT NULL, pos INTEGER NOT NULL, reps TEXT, kg TEXT, done INTEGER, PRIMARY KEY (user_id, session_id, line, pos),
  FOREIGN KEY (user_id, session_id, line) REFERENCES workout_session_exercises (user_id, session_id, line) ON DELETE CASCADE);

-- Les clés (user_id, date) servent aussi d'index sur la date
CREATE TABLE weights (${USER}, date TEXT NOT NULL, value REAL, note TEXT, PRIMARY KEY (user_id, date));
CREATE TABLE measures (${USER}, measure_id TEXT NOT NULL, date TEXT NOT NULL, value REAL, note TEXT, PRIMARY KEY (user_id, measure_id, date));
CREATE INDEX measures_date ON measures (user_id, date);
CREATE TABLE measure_targets (${USER}, measure_id TEXT NOT NULL, target REAL, PRIMARY KEY (user_id, measure_id));
CREATE TABLE sleep (${USER}, date TEXT NOT NULL, hours REAL, quality REAL, PRIMARY KEY (user_id, date));
CREATE TABLE water (${USER}, date TEXT NOT NULL, glasses REAL, PRIMARY KEY (user_id, date));
CREATE TABLE moods (${USER}, date TEXT NOT NULL, mood TEXT, PRIMARY KEY (user_id, date));
CREATE TABLE habits (${USER}, id TEXT NOT NULL, icon TEXT, name TEXT, sub TEXT, since TEXT, pos INTEGER NOT NULL, PRIMARY KEY (user_id, id));
CREATE TABLE habit_logs (${USER}, habit_id TEXT NOT NULL, date TEXT NOT NULL, PRIMARY KEY (user_id, habit_id, date),
  FOREIGN KEY (user_id, habit_id) REFERENCES habits (user_id, id) ON DELETE CASCADE);
CREATE INDEX habit_logs_date ON habit_logs (user_id, date);

CREATE TABLE favorites (${USER}, kind TEXT NOT NULL, ref TEXT NOT NULL, pos INTEGER NOT NULL, PRIMARY KEY (user_id, kind, ref));
CREATE TABLE challenges (${USER}, id TEXT NOT NULL, value REAL, joined INTEGER, PRIMARY KEY (user_id, id));
CREATE TABLE people (${USER}, id TEXT NOT NULL, state TEXT, PRIMARY KEY (user_id, id));
CREATE TABLE tile_likes (${USER}, tile_id TEXT NOT NULL, PRIMARY KEY (user_id, tile_id));
CREATE TABLE posts (${USER}, id TEXT NOT NULL, who TEXT, img TEXT, at_label TEXT, text TEXT, photo TEXT, photo_pos TEXT, stats TEXT, likes REAL, liked INTEGER, comments REAL, reported INTEGER, pos INTEGER NOT NULL, PRIMARY KEY (user_id, id));
CREATE TABLE post_comments (${USER}, post_id TEXT NOT NULL, pos INTEGER NOT NULL, who TEXT, text TEXT, me INTEGER, PRIMARY KEY (user_id, post_id, pos),
  FOREIGN KEY (user_id, post_id) REFERENCES posts (user_id, id) ON DELETE CASCADE);
-- Repas en cours de saisie
CREATE TABLE drafts (${USER}, adding_date TEXT, adding_meal INTEGER, adding_items TEXT, compose_base TEXT, compose_meal INTEGER, compose_qty TEXT, PRIMARY KEY (user_id));
`;

export const MIGRATIONS: string[] = [V1];
