// Studio shell strings (top bar, wallet, settings) in the four landing languages.
// The studios' own panels stay in English for now.
export const SHELL_LANGS = ['en', 'de', 'fr', 'es'];

const STRINGS = {
  en: {
    studios: 'Studios', credits: 'Credits', settings: 'Settings', balance: 'Your balance',
    buyPacks: 'Buy credit packs →', insufficient: 'Insufficient credits', restored: 'restored',
    tabs: { home: 'Home', image: 'Image', video: 'Video', lipsync: 'Lip Sync', cinema: 'Cinema', storyboard: 'Storyboard', marketing: 'Marketing' },
  },
  de: {
    studios: 'Studios', credits: 'Guthaben', settings: 'Einstellungen', balance: 'Dein Guthaben',
    buyPacks: 'Credit-Pakete kaufen →', insufficient: 'Nicht genug Credits', restored: 'zurückerstattet',
    tabs: { home: 'Start', image: 'Bild', video: 'Video', lipsync: 'Lip Sync', cinema: 'Kino', storyboard: 'Storyboard', marketing: 'Marketing' },
  },
  fr: {
    studios: 'Studios', credits: 'Crédits', settings: 'Paramètres', balance: 'Ton solde',
    buyPacks: 'Acheter des packs de crédits →', insufficient: 'Crédits insuffisants', restored: 'restaurés',
    tabs: { home: 'Accueil', image: 'Image', video: 'Vidéo', lipsync: 'Lip Sync', cinema: 'Cinéma', storyboard: 'Storyboard', marketing: 'Marketing' },
  },
  es: {
    studios: 'Studios', credits: 'Créditos', settings: 'Ajustes', balance: 'Tu saldo',
    buyPacks: 'Comprar paquetes de créditos →', insufficient: 'Créditos insuficientes', restored: 'devueltos',
    tabs: { home: 'Inicio', image: 'Imagen', video: 'Vídeo', lipsync: 'Lip Sync', cinema: 'Cine', storyboard: 'Storyboard', marketing: 'Marketing' },
  },
};

export function shellStrings(lang) {
  return STRINGS[lang] || STRINGS.en;
}

/** Reads the language the landing switch saved (cookie naga_lang). */
export function readShellLang(cookieString) {
  const m = /(?:^|;\s*)naga_lang=(en|de|fr|es)(?:;|$)/.exec(cookieString || '');
  return m ? m[1] : 'en';
}
