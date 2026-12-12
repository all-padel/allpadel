/**
 * Données de démonstration de l'accueil visiteur, reprises de la maquette Figma.
 * Les textes d'interface sont dans shared/i18n/locales/fr.ts.
 * À remplacer par les appels API quand les modules booking et tournament existeront.
 */

export type SlotStatus = 'free' | 'full';

export interface CourtRow {
  name: string;
  slots: SlotStatus[];
}

export interface BookingPreview {
  clubName: string;
  courtsCount: number;
  pricePerPlayer: number;
  days: { weekday: string; day: number }[];
  selectedDayIndex: number;
  times: string[];
  slotDurationMinutes: number;
  courts: CourtRow[];
  defaultSelection: { courtIndex: number; slotIndex: number };
}

export const bookingPreview: BookingPreview = {
  clubName: 'Padel Club Reims',
  courtsCount: 4,
  pricePerPlayer: 14,
  days: [
    { weekday: 'jeu.', day: 10 },
    { weekday: 'ven.', day: 11 },
    { weekday: 'sam.', day: 12 },
    { weekday: 'dim.', day: 13 },
    { weekday: 'lun.', day: 14 },
    { weekday: 'mar.', day: 15 },
  ],
  selectedDayIndex: 2,
  times: ['15h30', '17h', '18h30', '20h', '21h30'],
  slotDurationMinutes: 90,
  courts: [
    { name: 'Terrain 1', slots: ['full', 'full', 'full', 'full', 'free'] },
    { name: 'Terrain 2', slots: ['full', 'full', 'free', 'free', 'full'] },
    { name: 'Terrain 3', slots: ['free', 'full', 'full', 'full', 'full'] },
    { name: 'Terrain 4', slots: ['full', 'free', 'full', 'free', 'free'] },
  ],
  defaultSelection: { courtIndex: 1, slotIndex: 2 },
};

export type TournamentLevel =
  'P25' | 'P100' | 'P250' | 'P500' | 'P1000' | 'P2000';

export interface UpcomingTournament {
  weekday: string;
  date: string;
  name: string;
  details: string;
  level: TournamentLevel;
  /** Paires encore inscriptibles ; 0 = complet (liste d'attente). */
  remainingPlaces: number;
}

/** En dessous de ce seuil, les places restantes sont mises en avant. */
export const FEW_PLACES_THRESHOLD = 3;

export const upcomingTournaments: UpcomingTournament[] = [
  {
    weekday: 'sam.',
    date: '12 déc.',
    name: 'Tournoi du Père Noël',
    details: 'Padel Reims Nord, mixte',
    level: 'P25',
    remainingPlaces: 3,
  },
  {
    weekday: 'dim.',
    date: '13 déc.',
    name: 'Coupe d’hiver',
    details: 'Urban Padel, dames',
    level: 'P100',
    remainingPlaces: 0,
  },
  {
    weekday: 'sam.',
    date: '19 déc.',
    name: 'Open de Noël',
    details: 'Padel Arena, messieurs',
    level: 'P100',
    remainingPlaces: 9,
  },
  {
    weekday: 'sam.',
    date: '16 janv.',
    name: 'Open d’hiver',
    details: 'Padel Club Reims, messieurs',
    level: 'P250',
    remainingPlaces: 6,
  },
  {
    weekday: 'sam.',
    date: '6 févr.',
    name: 'Reims Padel Cup',
    details: 'Padel Arena, dames',
    level: 'P100',
    remainingPlaces: 12,
  },
];

export interface LevelStep {
  level: TournamentLevel;
  /** Largeur de la barre en % de la plus longue (P2000), d'après la maquette. */
  widthPercent: number;
  /** Niveau du dernier tournoi joué (mis en avant dans la maquette). */
  highlighted?: boolean;
}

export const levelSteps: LevelStep[] = [
  { level: 'P25', widthPercent: 36 },
  { level: 'P100', widthPercent: 46, highlighted: true },
  { level: 'P250', widthPercent: 58 },
  { level: 'P500', widthPercent: 70 },
  { level: 'P1000', widthPercent: 85 },
  { level: 'P2000', widthPercent: 100 },
];

export interface AudienceBlock {
  /** Clé des labels dans home.visitor.audience. */
  key: 'club' | 'referee';
  to: string;
}

export const audienceBlocks: AudienceBlock[] = [
  { key: 'club', to: '/club/dashboard' },
  { key: 'referee', to: '/referee' },
];
