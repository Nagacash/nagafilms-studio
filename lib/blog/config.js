// Blog configuration: locales, site URL, UI strings. Safe to import from client components.

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.naga-films.com').replace(/\/$/, '');
export const SITE_NAME = 'Naga Films';
export const LOGO_URL = `${SITE_URL}/assets/NAGA_round.png`;

export const LOCALES = ['de', 'en', 'fr', 'pt', 'es'];
export const DEFAULT_LOCALE = 'en';

export const LOCALE_META = {
  de: { name: 'Deutsch', og: 'de_DE' },
  en: { name: 'English', og: 'en_US' },
  fr: { name: 'Français', og: 'fr_FR' },
  pt: { name: 'Português', og: 'pt_PT' },
  es: { name: 'Español', og: 'es_ES' },
};

export const isLocale = (l) => LOCALES.includes(l);

export const blogPath = (locale, slug) => (slug ? `/blog/${locale}/${slug}` : `/blog/${locale}`);
export const blogUrl = (locale, slug) => `${SITE_URL}${blogPath(locale, slug)}`;

/** Pick a blog locale from a browser language tag such as "pt-BR". */
export function localeFromLanguage(tag) {
  const base = String(tag || '').toLowerCase().split('-')[0];
  return isLocale(base) ? base : DEFAULT_LOCALE;
}

export const STRINGS = {
  en: {
    blog: 'Blog',
    title: 'Naga Films Blog — AI film, image and video',
    description:
      'Notes from Naga Films on AI films: how the studio works, how to plan a short film, and which tools to use for which shot.',
    heading: 'AI film, in practice',
    intro: 'How the studio works, how to build a short film with AI tools, and what we learned doing it.',
    latest: 'Latest posts',
    readMore: 'Read post',
    minRead: 'min read',
    published: 'Published',
    back: 'All posts',
    language: 'Language',
    noPosts: 'No posts in this language yet.',
    ctaTitle: 'Try it yourself',
    ctaBody: 'Open the studio, pick a model, and generate your first shot. Credit packs, no subscription.',
    ctaButton: 'Open Naga Films Studio',
    chooseLanguage: 'Choose your language',
    allPosts: 'View the blog',
    translatedNote: 'Also available in',
    share: 'Share this post',
    copyLink: 'Copy link',
    copied: 'Link copied',
    email: 'Email',
  },
  de: {
    blog: 'Blog',
    title: 'Naga Films Blog — KI-Film, Bild und Video',
    description:
      'Notizen von Naga Films zu KI-Filmen: wie das Studio funktioniert, wie man einen Kurzfilm plant und welches Tool für welche Einstellung taugt.',
    heading: 'KI-Film in der Praxis',
    intro: 'Wie das Studio funktioniert, wie man mit KI-Tools einen Kurzfilm baut und was wir dabei gelernt haben.',
    latest: 'Neueste Beiträge',
    readMore: 'Beitrag lesen',
    minRead: 'Min. Lesezeit',
    published: 'Veröffentlicht am',
    back: 'Alle Beiträge',
    language: 'Sprache',
    noPosts: 'In dieser Sprache gibt es noch keine Beiträge.',
    ctaTitle: 'Selbst ausprobieren',
    ctaBody: 'Studio öffnen, Modell wählen, die erste Einstellung generieren. Credit-Pakete, kein Abo.',
    ctaButton: 'Naga Films Studio öffnen',
    chooseLanguage: 'Sprache wählen',
    allPosts: 'Zum Blog',
    translatedNote: 'Auch verfügbar auf',
    share: 'Beitrag teilen',
    copyLink: 'Link kopieren',
    copied: 'Link kopiert',
    email: 'E-Mail',
  },
  fr: {
    blog: 'Blog',
    title: 'Blog Naga Films — film, image et vidéo par IA',
    description:
      'Notes de Naga Films sur le cinéma IA : le fonctionnement du studio, la préparation d’un court métrage et le choix des outils plan par plan.',
    heading: 'Le film IA, concrètement',
    intro: 'Comment fonctionne le studio, comment monter un court métrage avec des outils IA, et ce que nous en avons appris.',
    latest: 'Derniers articles',
    readMore: 'Lire l’article',
    minRead: 'min de lecture',
    published: 'Publié le',
    back: 'Tous les articles',
    language: 'Langue',
    noPosts: 'Aucun article dans cette langue pour le moment.',
    ctaTitle: 'À vous de jouer',
    ctaBody: 'Ouvrez le studio, choisissez un modèle et générez votre premier plan. Packs de crédits, sans abonnement.',
    ctaButton: 'Ouvrir Naga Films Studio',
    chooseLanguage: 'Choisissez votre langue',
    allPosts: 'Voir le blog',
    translatedNote: 'Aussi disponible en',
    share: 'Partager l’article',
    copyLink: 'Copier le lien',
    copied: 'Lien copié',
    email: 'E-mail',
  },
  pt: {
    blog: 'Blog',
    title: 'Blog Naga Films — filme, imagem e vídeo com IA',
    description:
      'Notas da Naga Films sobre cinema com IA: como o estúdio funciona, como planear um curta-metragem e que ferramenta usar em cada plano.',
    heading: 'Cinema com IA, na prática',
    intro: 'Como o estúdio funciona, como montar um curta com ferramentas de IA e o que aprendemos pelo caminho.',
    latest: 'Últimos artigos',
    readMore: 'Ler artigo',
    minRead: 'min de leitura',
    published: 'Publicado em',
    back: 'Todos os artigos',
    language: 'Idioma',
    noPosts: 'Ainda não há artigos neste idioma.',
    ctaTitle: 'Experimente você mesmo',
    ctaBody: 'Abra o estúdio, escolha um modelo e gere o seu primeiro plano. Pacotes de créditos, sem assinatura.',
    ctaButton: 'Abrir o Naga Films Studio',
    chooseLanguage: 'Escolha o idioma',
    allPosts: 'Ver o blog',
    translatedNote: 'Também disponível em',
    share: 'Partilhar o artigo',
    copyLink: 'Copiar ligação',
    copied: 'Ligação copiada',
    email: 'E-mail',
  },
  es: {
    blog: 'Blog',
    title: 'Blog de Naga Films — cine, imagen y vídeo con IA',
    description:
      'Notas de Naga Films sobre cine con IA: cómo funciona el estudio, cómo planificar un cortometraje y qué herramienta usar en cada plano.',
    heading: 'Cine con IA, en la práctica',
    intro: 'Cómo funciona el estudio, cómo montar un corto con herramientas de IA y qué hemos aprendido haciéndolo.',
    latest: 'Últimas entradas',
    readMore: 'Leer la entrada',
    minRead: 'min de lectura',
    published: 'Publicado el',
    back: 'Todas las entradas',
    language: 'Idioma',
    noPosts: 'Todavía no hay entradas en este idioma.',
    ctaTitle: 'Pruébalo tú mismo',
    ctaBody: 'Abre el estudio, elige un modelo y genera tu primer plano. Paquetes de créditos, sin suscripción.',
    ctaButton: 'Abrir Naga Films Studio',
    chooseLanguage: 'Elige tu idioma',
    allPosts: 'Ver el blog',
    translatedNote: 'También disponible en',
    share: 'Compartir la entrada',
    copyLink: 'Copiar enlace',
    copied: 'Enlace copiado',
    email: 'Correo',
  },
};

export function formatDate(iso, locale) {
  try {
    return new Intl.DateTimeFormat(locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(iso));
  } catch {
    return iso;
  }
}
