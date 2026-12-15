/**
 * Labels de l'interface en français. Tous les textes affichés passent par ce fichier.
 * Organisation : un bloc par zone (common, layout, pages ou fonctionnalités).
 * Syntaxe vue-i18n : {nom} pour une variable ; les caractères @ { } | $ doivent être échappés ({'@'}).
 */
const fr = {
  common: {
    appName: 'All Padel',
    login: 'Se connecter',
    register: 'Créer un compte',
    backToHome: 'Revenir à l’accueil',
  },
  layout: {
    header: {
      homeAria: 'All Padel, accueil',
      logoLine1: 'All',
      logoLine2: 'padel',
      navAria: 'Navigation principale',
      search: 'Rechercher',
      tabs: {
        home: 'Accueil',
        courts: 'Terrains',
        tournaments: 'Tournois',
        rankings: 'Classement',
        tools: 'Outils',
        news: 'Actualités',
      },
    },
    footer: {
      description:
        'Réservation de terrains, tournois et classement pour les joueurs de padel de Reims et des environs.',
      copyright: '© {year} All Padel',
      columns: {
        play: 'Jouer',
        follow: 'Suivre',
        account: 'Compte',
      },
      links: {
        courts: 'Terrains',
        openMatches: 'Matchs ouverts',
        tournaments: 'Tournois',
        news: 'Actualités',
        shops: 'Boutiques',
        contact: 'Nous contacter',
        rankings: 'Classement',
        tools: 'Outils',
        community: 'Communauté',
        login: 'Se connecter',
        register: 'Créer un compte',
        profile: 'Mon profil',
      },
    },
  },
  comingSoon: {
    title: 'Bientôt disponible',
    text: 'Cette page n’est pas encore prête.',
  },
  home: {
    visitor: {
      hero: {
        title: 'Un terrain libre ce soir, 18h30.',
        tagline:
          'Choisissez un créneau, invitez vos trois partenaires et partagez le prix à quatre.',
        book: 'Réserver ce terrain',
        allClubs: 'Voir tous les clubs',
      },
      booking: {
        aria: 'Aperçu des créneaux disponibles',
        courtsCount:
          'aucun terrain couvert | {n} terrain couvert | {n} terrains couverts',
        changeClub: 'Changer de club',
        dayAria: 'Jour',
        slotFull: '{court}, {time} : complet',
        slotFree: '{court}, {time} : {price} € par joueur',
        price: '{price} €',
        legendFree: 'Libre, prix par joueur',
        legendFull: 'Complet',
        legendSelected: 'Votre choix',
        summaryTitle: '{court}, {start} à {end}',
        summaryPrice: '{price} € par joueur, {total} € le terrain',
        bookSlot: 'Réserver ce créneau',
      },
      tournaments: {
        title: 'Prochains tournois',
        text: 'Les inscriptions se font par paire. Une place libre ici signifie une paire de plus à inscrire.',
        all: 'Tous les tournois',
        places: 'aucune place | {n} place | {n} places',
        register: 'S’inscrire',
        waitingList: 'Liste d’attente',
      },
      levels: {
        title: 'Quel tournoi pour quel niveau ?',
        text: 'Le chiffre indique les points du vainqueur. On commence en P25 et on monte quand on gagne.',
        lastTournament: 'Votre dernier tournoi',
        steps: {
          P25: 'Première compétition',
          P100: 'Joueurs réguliers',
          P250: 'Niveau confirmé',
          P500: 'Joueurs classés',
          P1000: 'Circuit régional et national',
          P2000: 'Les plus grands tournois',
        },
      },
      goldenPoint: {
        title: 'À 40 partout, un seul point décide.',
        text: 'On l’appelle le point en or. Réserver au bon moment, inscrire sa paire à temps, saisir le bon score : All Padel s’occupe du reste pour que vous restiez sur l’échange.',
      },
      audience: {
        club: {
          title: 'Vous gérez un club',
          text: 'Voyez vos terrains remplis d’un coup d’œil et lancez un tournoi sans tableur.',
          features: [
            'Réservations du jour et taux d’occupation',
            'Création de tournoi en quelques minutes',
            'Écran d’affichage pour le club-house',
          ],
          action: 'Ouvrir le tableau de bord',
        },
        referee: {
          title: 'Vous arbitrez un tournoi',
          text: 'Tirez les poules et notez les scores depuis le bord du terrain, sans papier.',
          features: [
            'Poules et tableau générés pour vous',
            'Saisie des scores set par set',
            'Résultats en direct pour les joueurs',
          ],
          action: 'Passer en mode juge-arbitre',
        },
      },
    },
  },
};

export type MessageSchema = typeof fr;
export default fr;
