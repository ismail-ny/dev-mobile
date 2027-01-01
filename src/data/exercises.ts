import type { ImgName } from '../images';

export type Level = 'Débutant' | 'Intermédiaire' | 'Avancé' | 'Tous niveaux';
/** Matériel que l'utilisateur peut déclarer */
export const GEAR = ['Barre', 'Haltères', 'Banc', 'Barre fixe', 'Corde à sauter'] as const;
export type Gear = (typeof GEAR)[number];
export type Exercise = {
  id: string; name: string; img: ImgName; pos?: [string, string];
  muscles: string; gear: string; duration: string; level: Level;
  group: string; kit: 'Avec matériel' | 'Sans matériel'; type: 'Musculation' | 'Cardio' | 'Gainage' | 'Étirement';
  intro: string; musclesFull: string; gearFull: string; plan: string;
  /** Matériel indispensable */
  needs: Gear[];
  steps: string[]; errors: string[];
};

export const EXERCISES: Exercise[] = [
  { id: 'squat', needs: ['Barre'], name: 'Squat à la barre', img: 'squat', pos: ['50%', '38%'], muscles: 'Cuisses, fessiers', gear: 'Barre', duration: '12 min', level: 'Intermédiaire', group: 'Jambes', kit: 'Avec matériel', type: 'Musculation',
    intro: 'Descends les hanches sous contrôle, barre posée sur le haut du dos, puis remonte en poussant dans le sol.', musclesFull: 'Quadriceps, fessiers, tronc', gearFull: 'Barre, rack, disques', plan: '4 séries de 8 à 10, repos 90 s',
    steps: ['Pieds à largeur d’épaules, pointes légèrement ouvertes.', 'Inspire, gaine le ventre, puis recule les hanches en pliant les genoux.', 'Descends jusqu’à avoir les cuisses au moins parallèles au sol.', 'Pousse dans tout le pied pour remonter et expire en haut.'],
    errors: ['Genoux qui rentrent vers l’intérieur', 'Talons qui se décollent', 'Dos qui s’arrondit en bas'] },
  { id: 'bench', needs: ['Barre', 'Banc'], name: 'Développé couché', img: 'bench', pos: ['65%', '50%'], muscles: 'Pectoraux', gear: 'Barre, banc', duration: '12 min', level: 'Intermédiaire', group: 'Pectoraux', kit: 'Avec matériel', type: 'Musculation',
    intro: 'Allongé sur le banc, descends la barre vers la poitrine puis repousse-la. Fais-toi assister pour les charges lourdes.', musclesFull: 'Pectoraux, triceps, épaules', gearFull: 'Barre, banc, disques', plan: '4 séries de 8, repos 90 s',
    steps: ['Pieds au sol, omoplates serrées sur le banc.', 'Saisis la barre un peu plus large que les épaules.', 'Descends la barre vers le bas de la poitrine, coudes à 45 degrés environ.', 'Repousse la barre en expirant, sans verrouiller brusquement les coudes.'],
    errors: ['Fesses qui se décollent du banc', 'Barre qui rebondit sur la poitrine', 'Poignets cassés vers l’arrière'] },
  { id: 'souleve', needs: ['Barre'], name: 'Soulevé de terre', img: 'souleve', muscles: 'Dos, jambes', gear: 'Barre', duration: '10 min', level: 'Avancé', group: 'Dos', kit: 'Avec matériel', type: 'Musculation',
    intro: 'Soulève la barre du sol en gardant le dos plat et la barre près des jambes.', musclesFull: 'Dos, fessiers, ischio-jambiers', gearFull: 'Barre, disques', plan: '3 séries de 6, repos 2 min',
    steps: ['Pieds sous la barre, à largeur de hanches.', 'Plie les hanches et les genoux, saisis la barre, dos plat.', 'Gaine le ventre et pousse dans le sol, barre contre les jambes.', 'Tiens-toi droit en haut, puis redescends sous contrôle.'],
    errors: ['Dos qui s’arrondit', 'Barre loin des jambes', 'Départ en tirant avec les bras'] },
  { id: 'pompes', needs: [], name: 'Pompes', img: 'pompes', muscles: 'Pectoraux, triceps', gear: 'Sans matériel', duration: '8 min', level: 'Débutant', group: 'Pectoraux', kit: 'Sans matériel', type: 'Musculation',
    intro: 'Corps gainé, descends la poitrine vers le sol puis repousse. Pose les genoux si besoin.', musclesFull: 'Pectoraux, triceps, tronc', gearFull: 'Aucun', plan: '3 séries de 10, repos 60 s',
    steps: ['Mains un peu plus larges que les épaules.', 'Corps aligné de la tête aux talons.', 'Descends la poitrine près du sol en inspirant.', 'Repousse le sol en expirant.'],
    errors: ['Bassin qui s’affaisse', 'Coudes très écartés', 'Tête qui plonge vers le sol'] },
  { id: 'rowing', needs: ['Haltères', 'Banc'], name: 'Rowing haltère', img: 'rowing', pos: ['60%', '30%'], muscles: 'Dos', gear: 'Haltère, banc', duration: '10 min', level: 'Débutant', group: 'Dos', kit: 'Avec matériel', type: 'Musculation',
    intro: 'Un genou sur le banc, tire l’haltère vers la hanche en gardant le dos plat.', musclesFull: 'Grand dorsal, biceps', gearFull: 'Haltère, banc', plan: '3 séries de 10 par côté, repos 60 s',
    steps: ['Pose un genou et une main sur le banc.', 'Dos plat, laisse le bras se tendre.', 'Tire le coude vers la hanche.', 'Redescends lentement.'],
    errors: ['Buste qui tourne', 'Épaule qui monte vers l’oreille', 'Mouvement avec de l’élan'] },
  { id: 'curl', needs: ['Haltères'], name: 'Curl biceps', img: 'curl', muscles: 'Biceps', gear: 'Haltères', duration: '8 min', level: 'Débutant', group: 'Bras', kit: 'Avec matériel', type: 'Musculation',
    intro: 'Debout, plie les coudes pour monter les haltères sans bouger le buste.', musclesFull: 'Biceps, avant-bras', gearFull: 'Haltères', plan: '3 séries de 12, repos 60 s',
    steps: ['Debout, coudes près du corps.', 'Monte les haltères en expirant.', 'Marque un court arrêt en haut.', 'Redescends lentement, bras presque tendus.'],
    errors: ['Buste qui se balance', 'Coudes qui avancent', 'Descente trop rapide'] },
  { id: 'planche', needs: [], name: 'Gainage au sol', img: 'planche', muscles: 'Abdominaux', gear: 'Tapis', duration: '6 min', level: 'Débutant', group: 'Abdominaux', kit: 'Sans matériel', type: 'Gainage',
    intro: 'En appui sur les avant-bras, garde le corps aligné et respire régulièrement.', musclesFull: 'Abdominaux, dos, épaules', gearFull: 'Tapis', plan: '3 fois 45 s, repos 45 s',
    steps: ['Coudes sous les épaules, avant-bras au sol.', 'Tends les jambes, appui sur les orteils.', 'Serre le ventre et les fessiers.', 'Tiens la position sans bloquer la respiration.'],
    errors: ['Bassin trop haut ou trop bas', 'Respiration bloquée', 'Tête relevée'] },
  { id: 'course', needs: [], name: 'Course à pied', img: 'course', pos: ['60%', '60%'], muscles: 'Cardio', gear: 'Sans matériel', duration: '30 min', level: 'Tous niveaux', group: 'Cardio', kit: 'Sans matériel', type: 'Cardio',
    intro: 'Cours à une allure où tu peux encore parler. Alterne avec la marche si tu débutes.', musclesFull: 'Jambes, cœur, souffle', gearFull: 'Chaussures de course', plan: '30 min à allure facile',
    steps: ['Marche 5 min pour t’échauffer.', 'Cours à allure facile, épaules relâchées.', 'Fais des pas courts, pied sous le bassin.', 'Termine par 5 min de marche.'],
    errors: ['Partir trop vite', 'Faire de très grandes foulées', 'Sauter l’échauffement'] },
  { id: 'fentes', needs: [], name: 'Fentes', img: 'fentes', pos: ['50%', '60%'], muscles: 'Cuisses, fessiers', gear: 'Haltères ou sans', duration: '8 min', level: 'Débutant', group: 'Jambes', kit: 'Sans matériel', type: 'Musculation',
    intro: 'Fais un grand pas en avant, descends le genou arrière vers le sol, puis remonte.', musclesFull: 'Quadriceps, fessiers, ischio-jambiers', gearFull: 'Aucun, ou deux haltères', plan: '3 séries de 10 par jambe, repos 60 s',
    steps: ['Debout, pieds à largeur de hanches, buste droit.', 'Fais un grand pas en avant.', 'Descends jusqu’à plier les deux genoux à 90 degrés environ.', 'Pousse dans le talon avant pour revenir, puis change de jambe.'],
    errors: ['Genou avant qui rentre vers l’intérieur', 'Buste penché en avant', 'Pas trop court'] },
  { id: 'tractions', needs: ['Barre fixe'], name: 'Tractions', img: 'tractions', pos: ['50%', '35%'], muscles: 'Dos, biceps', gear: 'Barre fixe', duration: '10 min', level: 'Avancé', group: 'Dos', kit: 'Avec matériel', type: 'Musculation',
    intro: 'Suspendu à la barre, tire les coudes vers le bas pour monter le menton au niveau de la barre.', musclesFull: 'Grand dorsal, biceps, avant-bras', gearFull: 'Barre fixe, élastique pour débuter', plan: '4 séries de 5 à 8, repos 2 min',
    steps: ['Saisis la barre, mains un peu plus larges que les épaules.', 'Serre le ventre et baisse les épaules.', 'Tire les coudes vers les côtes pour monter.', 'Redescends lentement, bras presque tendus.'],
    errors: ['Se balancer pour monter', 'Épaules collées aux oreilles', 'Descente relâchée d’un coup'] },
  { id: 'militaire', needs: ['Barre'], name: 'Développé militaire', img: 'militaire', pos: ['60%', '30%'], muscles: 'Épaules, triceps', gear: 'Barre', duration: '10 min', level: 'Intermédiaire', group: 'Épaules', kit: 'Avec matériel', type: 'Musculation',
    intro: 'Debout, pousse la barre depuis les épaules jusqu’au-dessus de la tête.', musclesFull: 'Épaules, triceps, tronc', gearFull: 'Barre, disques', plan: '4 séries de 8, repos 90 s',
    steps: ['Barre sur le haut des épaules, mains un peu plus larges qu’elles.', 'Serre le ventre et les fessiers.', 'Pousse la barre à la verticale en expirant.', 'Redescends sous contrôle jusqu’aux épaules.'],
    errors: ['Bas du dos qui se creuse', 'Barre poussée loin devant', 'Élan avec les genoux'] },
  { id: 'crunch', needs: [], name: 'Crunch', img: 'crunch', pos: ['60%', '55%'], muscles: 'Abdominaux', gear: 'Tapis', duration: '6 min', level: 'Débutant', group: 'Abdominaux', kit: 'Sans matériel', type: 'Musculation',
    intro: 'Allongé, genoux pliés, décolle les épaules du sol en serrant le ventre.', musclesFull: 'Grand droit, obliques', gearFull: 'Tapis', plan: '3 séries de 15, repos 45 s',
    steps: ['Allonge-toi, genoux pliés, pieds au sol.', 'Place les mains près des tempes, coudes ouverts.', 'Décolle les épaules en expirant.', 'Redescends lentement sans reposer la tête.'],
    errors: ['Tirer sur la nuque', 'Monter avec de l’élan', 'Bloquer la respiration'] },
  { id: 'corde', needs: ['Corde à sauter'], name: 'Corde à sauter', img: 'corde', pos: ['50%', '35%'], muscles: 'Cardio, mollets', gear: 'Corde', duration: '10 min', level: 'Débutant', group: 'Cardio', kit: 'Avec matériel', type: 'Cardio',
    intro: 'Petits sauts réguliers sur l’avant du pied, poignets souples.', musclesFull: 'Cœur, souffle, mollets, épaules', gearFull: 'Corde à sauter', plan: '8 fois 40 s, repos 30 s',
    steps: ['Coudes près du corps, corde derrière les talons.', 'Fais tourner la corde avec les poignets.', 'Saute à quelques centimètres du sol.', 'Atterris sur l’avant du pied, genoux souples.'],
    errors: ['Sauts trop hauts', 'Grands cercles avec les bras', 'Atterrir jambes raides'] },
  { id: 'etirement', needs: [], name: 'Étirement des jambes', img: 'etirement', pos: ['35%', '55%'], muscles: 'Ischio-jambiers', gear: 'Sans matériel', duration: '5 min', level: 'Tous niveaux', group: 'Souplesse', kit: 'Sans matériel', type: 'Étirement',
    intro: 'Assis, une jambe tendue, penche-toi vers ton pied sans forcer. Idéal après la séance.', musclesFull: 'Ischio-jambiers, mollets, bas du dos', gearFull: 'Aucun', plan: '2 fois 30 s par jambe',
    steps: ['Assieds-toi, une jambe tendue, l’autre pliée.', 'Penche le buste depuis les hanches.', 'Attrape le pied ou le tibia.', 'Tiens la position en respirant lentement.'],
    errors: ['Donner des à-coups', 'Aller jusqu’à la douleur', 'Bloquer la respiration'] },
];

export const exercise = (id: string) => EXERCISES.find((x) => x.id === id) ?? EXERCISES[0];

/** `weighted` : la charge se note en kg */
export type WorkoutLine = { id: string; name: string; sets: number; reps: number; weighted: boolean; seconds?: number };
export type Workout = { id: string; name: string; minutes: number; lines: WorkoutLine[] };
