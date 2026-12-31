import { TranslocoTestingModule } from '@jsverse/transloco';

const translations = {
  en: {
    application: { name: 'Angular Template' },
    language: { switchToEnglish: 'Switch to English', switchToFrench: 'Switch to French' },
    navigation: {
      skipToContent: 'Skip to content',
      home: 'Home',
      about: 'About',
      openMenu: 'Open menu',
      expandMenu: 'Expand menu',
      collapseMenu: 'Collapse menu',
      enableLightTheme: 'Switch to light theme',
      enableDarkTheme: 'Switch to dark theme',
      main: 'Main navigation',
      menu: 'Menu',
      closeMenu: 'Close menu',
    },
    pages: {
      home: { title: 'Home', heading: 'Welcome to our application', description: 'Angular 22 is up and running!' },
      about: { title: 'About', description: 'This example page is lazy-loaded.' },
      notFound: {
        title: 'Page not found',
        description: 'The requested address does not exist or has been moved.',
        backHome: 'Back to home',
      },
    },
    notifications: {
      summary: {
        success: 'Success',
        info: 'Information',
        warning: 'Warning',
        error: 'Error',
        critical: 'Critical error',
      },
    },
    errors: {
      unexpected: 'An unexpected error occurred. Reload the page if the problem persists.',
      api: {
        'bad-request': 'The request is invalid.',
        validation: 'Some information is invalid. Check your input.',
        conflict: 'This operation conflicts with the current data. Refresh the page and try again.',
        unauthorized: 'Please sign in.',
        forbidden: 'You do not have the required permissions.',
        'not-found': 'The requested resource could not be found.',
        server: 'An error occurred. Please try again.',
        network: 'Connection failed. Check your network connection.',
        timeout: 'The request timed out. Please try again.',
        'invalid-response': 'The server response is invalid.',
        unknown: 'An error occurred. Please try again.',
      },
    },
    forms: {
      select: { placeholder: 'Select an option', multiPlaceholder: 'Select one or more options' },
      date: { placeholder: 'MM/DD/YYYY' },
      validation: {
        email: 'Enter a valid email address.',
        max: 'The value is too large.',
        maxLength: 'The value is too long.',
        min: 'The value is too small.',
        minLength: 'The value is too short.',
        pattern: 'The value has an invalid format.',
        required: 'This field is required.',
        invalid: 'The entered value is invalid.',
      },
    },
    primeng: { today: 'Today', dateFormat: 'mm/dd/yy', aria: { close: 'Close' } },
  },
  fr: {
    application: { name: 'Angular Template' },
    language: { switchToEnglish: 'Passer à l’anglais', switchToFrench: 'Passer au français' },
    navigation: {
      skipToContent: 'Aller au contenu',
      home: 'Accueil',
      about: 'À propos',
      openMenu: 'Ouvrir le menu',
      expandMenu: 'Déployer le menu',
      collapseMenu: 'Réduire le menu',
      enableLightTheme: 'Activer le thème clair',
      enableDarkTheme: 'Activer le thème sombre',
      main: 'Navigation principale',
      menu: 'Menu',
      closeMenu: 'Fermer le menu',
    },
    pages: {
      home: {
        title: 'Accueil',
        heading: 'Bienvenue sur notre application',
        description: 'Angular 22 est opérationnel !',
      },
      about: { title: 'À propos', description: "Cette page d'exemple est chargée à la demande." },
      notFound: {
        title: 'Page introuvable',
        description: "L'adresse demandée n'existe pas ou a été déplacée.",
        backHome: 'Retourner à l’accueil',
      },
    },
    notifications: {
      summary: {
        success: 'Succès',
        info: 'Information',
        warning: 'Attention',
        error: 'Erreur',
        critical: 'Erreur critique',
      },
    },
    errors: {
      unexpected: 'Une erreur inattendue est survenue. Rechargez la page si le problème persiste.',
      api: {
        'bad-request': 'La demande est invalide.',
        validation: 'Certaines informations ne sont pas valides. Vérifiez votre saisie.',
        conflict: 'Cette opération est en conflit avec les données actuelles. Actualisez la page puis réessayez.',
        unauthorized: 'Veuillez vous authentifier.',
        forbidden: 'Vous ne disposez pas des droits nécessaires.',
        'not-found': 'La ressource demandée est introuvable.',
        server: 'Une erreur est survenue. Veuillez réessayer.',
        network: 'Connexion impossible. Vérifiez votre connexion réseau.',
        timeout: 'La requête a expiré. Veuillez réessayer.',
        'invalid-response': 'La réponse du serveur est invalide.',
        unknown: 'Une erreur est survenue. Veuillez réessayer.',
      },
    },
    forms: {
      select: { placeholder: 'Sélectionnez une option', multiPlaceholder: 'Sélectionnez une ou plusieurs options' },
      date: { placeholder: 'JJ/MM/AAAA' },
      validation: {
        email: 'Saisissez une adresse e-mail valide.',
        max: 'La valeur est trop grande.',
        maxLength: 'La valeur est trop longue.',
        min: 'La valeur est trop petite.',
        minLength: 'La valeur est trop courte.',
        pattern: 'Le format de cette valeur est invalide.',
        required: 'Ce champ est obligatoire.',
        invalid: 'La valeur saisie est invalide.',
      },
    },
    primeng: { today: "Aujourd'hui", dateFormat: 'dd/mm/yy', aria: { close: 'Fermer' } },
  },
};

export const translocoTestingModule = () =>
  TranslocoTestingModule.forRoot({
    langs: translations,
    translocoConfig: {
      availableLangs: ['fr', 'en'],
      defaultLang: 'fr',
      fallbackLang: 'fr',
      reRenderOnLangChange: true,
    },
    preloadLangs: true,
  });
