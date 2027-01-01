import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Problem } from '../store';
import { C } from '../theme';
import { Btn, Col, Fill, H1, Icon, Pad, Row, Screen, Txt } from '../ui';

const TEXT: Record<Problem['kind'], [string, string]> = {
  base: ['Tes données ne s’ouvrent pas', 'FitTrack n’arrive pas à ouvrir la base de ce téléphone. Rien n’a été effacé. Vérifie qu’il reste de la place, puis réessaie.'],
  copie: ['Tes données n’ont pas pu être copiées', 'FitTrack change sa façon d’enregistrer et la copie de ce compte n’a pas abouti. Ton ancienne sauvegarde est intacte. Vérifie qu’il reste de la place, puis réessaie.'],
  compte: ['Ton compte ne s’ouvre pas', 'FitTrack n’arrive pas à lire les données de ce compte. Rien n’a été effacé. Réessaie.'],
};
/** Remplace les écrans tant que les données ne peuvent pas être ouvertes */
export function Probleme({ kind, retry, leave }: Problem) {
  const [title, text] = TEXT[kind];
  return (
    <Screen bg={C.white} foot={<Col gap={10}><Btn onPress={retry}>Réessayer</Btn>{leave ? <Btn kind="o" onPress={leave}>Se déconnecter</Btn> : null}</Col>}>
      <Pad gap={16} t={48}><Icon n="warn" s={32} c={C.red} /><H1>{title}</H1><Txt s={15}>{text}</Txt></Pad>
    </Screen>
  );
}
/** Bandeau visible seulement quand une écriture a échoué */
export function NonEnregistre({ retry }: { retry: () => void }) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: C.warnSoft, paddingTop: 10, paddingHorizontal: 20, paddingBottom: Math.max(10, bottom) }}>
      <Row gap={12}><Icon n="warn" s={20} c={C.warnText} /><Fill><Txt c={C.warnText}>Tes derniers changements ne sont pas encore enregistrés. Garde l’application ouverte.</Txt></Fill><Btn small kind="o" s={14} style={{ paddingHorizontal: 14 }} onPress={retry}>Réessayer</Btn></Row>
    </View>
  );
}
