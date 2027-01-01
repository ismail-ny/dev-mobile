// Palette de la charte FitTrack (version 2.1 des maquettes)
export const C = {
  dark: '#22392C', // vert bouteille : titres, en-têtes
  main: '#356A48', // vert sapin : boutons, liens
  soft: '#EBF0E4', // vert tendre : sélections, fonds d'aliments
  bg: '#F8F8F5',
  white: '#FFFFFF',
  text: '#262A24',
  mute: '#62665C',
  saffron: '#E3A43A',
  brick: '#B9593B',
  ok: '#3F8453',
  okText: '#2C6B40',
  okSoft: '#E2EFDF',
  line: '#E6E8E0',
  track: '#E3E6DC',
  border: '#D6DACD',
  field: '#C9CEC0',
  tile: '#DEE2D6',
  seg: '#E7EAE0',
  chevron: '#868B7E',
  onDark: '#D3DECF',
  darkSoft: '#365242',
  darkLine: '#42594A',
  bar: '#C5D6BF',
  mid: '#9DBE9B',
  warnSoft: '#FBEBD3',
  warnText: '#7F4300',
  over: '#A85508',
  streak: '#8A5A0C',
  red: '#A8321F',
  redSoft: '#FBEDEC',
} as const;

export const SHADOW = '0px 1px 3px rgba(34, 57, 44, 0.06)';

export type Weight = 400 | 500 | 600 | 700;
export const FONT: Record<Weight, string> = {
  400: 'Inter_400Regular',
  500: 'Inter_500Medium',
  600: 'Inter_600SemiBold',
  700: 'Inter_700Bold',
};
