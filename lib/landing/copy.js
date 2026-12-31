// Landing page copy, English and German. Keep product names and tool ids untranslated.
// Prices: en shows USD (checkout is USD); de shows EUR (see lib/packs.js for checkout currency).

import { COPY_FR } from './copy-fr';
import { COPY_ES } from './copy-es';

export const LANDING_LANGS = ['en', 'de', 'fr', 'es'];

/** URL for each landing language. English lives at the root. */
export const LANG_ROUTES = { en: '/', de: '/de', fr: '/fr', es: '/es' };

export const STUDIO_HREFS = [
  '/studio/image',
  '/studio/video',
  '/editor',
  '/motion',
  '/studio/cinema',
  '/studio/lipsync',
  '/studio/storyboard',
  '/studio/marketing',
];

export const COPY = {
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    nav: {
      faq: 'FAQ',
      faqTitle: 'Common questions: credits, refunds, how generation works',
      buy: 'Buy credits',
      buyTitle: 'Buy a one-time credit pack — no subscription',
      blogTitle: 'Blog: how Naga Films works and how to make AI films',
      film: 'Film',
      filmTitle: 'Naga Film — movie stills, TV frames & cinematic references',
      login: 'Log in',
      loginTitle: 'Sign in to use your Naga credit wallet in the studio',
      langLabel: 'Deutsch',
      langHref: '/de',
      langSwitchTitle: 'Diese Seite auf Deutsch lesen',
    },
    hero: {
      eyebrow: 'Hamburg · Generative Production Stack',
      h1a: 'AI video and image studio.',
      h1b: '200+ models, no subscription.',
      lead: 'Buy credits once. Use them when you need them. Built in Hamburg for our own feature film.',
      ctaPrimary: 'Get started',
      ctaPrimaryTitle: 'Create a free account — then buy credits and open the studio',
      ctaPrimaryNote: 'New here? Make an account first — takes about a minute.',
      ctaSecondary: 'Buy credit packs',
      ctaSecondaryTitle: 'Buy Starter, Creator, or Pro credit packs with Stripe',
      ctaSecondaryNote: 'Already signed up? Load credits, then open Studio.',
    },
    onboarding: {
      eyebrow: 'Onboarding',
      title: 'Up and running in three steps',
      lead: 'No API key, no monthly bill. Create an account, load credits, start generating.',
      steps: [
        { step: '01', title: 'Create account', desc: 'Sign up with email — free, no API key, no subscription.' },
        { step: '02', title: 'Buy credits', desc: 'One-time Stripe checkout. Credits land in your wallet instantly.' },
        { step: '03', title: 'Open Studio', desc: 'Pick a model, see the credit cost, generate. Failed jobs restore credits.' },
      ],
      ctaCreate: 'Create account',
      ctaCreateTitle: 'Create your free Naga Films account',
      ctaCreateNote: 'Step 1 — email signup, free',
      ctaStudio: 'Open Studio →',
      ctaStudioTitle: 'Open Image Studio (sign in required)',
      ctaStudioNote: 'Step 3 — after you have credits',
    },
    packs: {
      eyebrow: 'Pricing',
      title: 'Credit packs — no subscription',
      lead:
        'One-time Stripe checkout. Credits never expire on your account. Each model shows its approximate cost in the picker before you generate. Video and some models use dynamic pricing (shown as “from ~X credits”).',
      items: [
        { id: 'starter', name: 'Starter', price: '9 €', credits: '500', blurb: 'About 100 images or 30 s of video' },
        { id: 'creator', name: 'Creator', price: '15 €', credits: '1,000', blurb: 'About 200 images or 65 s of video' },
        { id: 'pro', name: 'Pro', price: '59 €', credits: '5,000', blurb: 'About 1,000 images or 5 min of video' },
      ],
      estimateNote: 'Estimates use Nano Banana (5 credits per image) and 5-second Kling 2.5 Turbo Pro clips (72 credits each). Other models cost more or less.',
      creditsWord: 'credits',
      choose: 'Choose this pack →',
      chooseTitle: (name, price, credits) => `Buy the ${name} pack — ${price} for ${credits} credits`,
      footnote:
        'Failed generations restore credits to your wallet — you are not charged for jobs that do not complete. Pack purchases are non-refundable once paid; unused credits stay in your account until you use them.',
      cta: 'Buy credits →',
    },
    stats: [
      { figure: '200+', label: 'Live models' },
      { figure: '7', label: 'Studios + editor' },
      { figure: '0', label: 'Subscriptions' },
      { figure: '100%', label: 'Pay per use' },
    ],
    showreel: {
      eyebrow: 'In motion',
      title: 'Same character. Studio lighting. One click to video.',
      steps: [
        { title: 'One character.', body: 'Start from one reference image of your character.' },
        { title: 'Studio lighting.', body: 'Turn it into a lit still that keeps the same face and outfit.' },
        { title: 'One click to video.', body: 'Set the still in motion, or generate straight from text in Video Studio.' },
      ],
      cta: 'Open Video Studio →',
    },
    promo: {
      eyebrow: 'The 13-second version',
      title: 'Stop scrolling. Hit enter.',
      body: 'One student, one laptop, and every studio in one wallet. The whole spot was generated in Naga Films.',
      cta: 'Open the studio →',
    },
    urban: {
      eyebrow: 'Made with Naga',
      title: 'Every block, every crowd, every vibe',
      body:
        'Courts, murals, barbershops and rooftops: bright, warm scenes made in the studio. Tap a prompt, change one word, make it yours.',
      cta: 'Open Image Studio →',
      note: 'All images and clips on this page are AI-generated.',
      captions: {
        s9: 'Court and mural',
        s10: 'Mural painter',
        s11: 'Barbershop',
        s12: 'Summer skate',
        s13: 'Rooftop sunset',
        s14: 'Market morning',
      },
    },
    showcase: {
      eyebrow: 'From the studio',
      title: 'Real generations, not stock',
      body: 'Clips made inside Naga Films Studio — same tools you get when you sign in.',
      cta: 'Try Video Studio →',
      clips: {
        'hero-loop': {
          title: 'Hero portrait',
          caption: 'Same loop as the landing hero — image-to-video in the studio.',
        },
        rooftop: { title: 'Rooftop spin', caption: 'Text to video. Golden hour, one spin, slow pull back.' },
        harbour: { title: 'Harbour blue hour', caption: 'Text to video. The crane lights switch on behind her.' },
        'naga-baby': { title: 'Naga baby', caption: 'Image-to-video clip from Video Studio.' },
        'lipsync-mood': {
          title: 'Lip sync portrait',
          caption: 'Bright close-up with visible lips — ready for audio sync.',
        },
        'cinema-mood': {
          title: 'Cinema alley',
          caption: 'Slow crane through neon rain — Cinema Studio mood.',
        },
        'neon-street': {
          title: 'Neon backstreet',
          caption: 'Cinematic rain-soaked alley — Marketing & Cinema mood.',
        },
      },
    },
    studiosSection: {
      eyebrow: 'Studios',
      title: 'Seven studios and an editor, one wallet',
      lead: 'Pick a studio below — each card tells you what it does and the exact steps to run.',
      open: (name) => `Open ${name} →`,
    },
    studios: [
      { name: 'Image Studio', desc: 'Still images from text, or edit a photo you already have.', howTo: 'Open → pick a model → write a prompt → Generate' },
      { name: 'Video Studio', desc: 'Short clips from text, or turn a still into motion.', howTo: 'Open → pick a model → prompt (optional start frame) → Generate' },
      { name: 'Naga Film Editor', desc: 'Cut Studio clips in the browser — timeline, bins, playback. Built in.', howTo: 'Generate → select clips → Edit in Naga Film Editor → cut on /editor' },
      { name: 'Motion & VFX', desc: 'Download a Motion package, finish effects on desktop, import the render back.', howTo: 'Select clip → Open Motion & VFX → download → import render → Add to Film Timeline' },
      { name: 'Cinema Studio', desc: 'Shot-level camera and lens control for stills that cut together.', howTo: 'Open → set camera/lens → write the shot → Generate' },
      { name: 'Lip Sync', desc: 'Make a portrait or video talk to your audio track.', howTo: 'Open → upload face + audio → pick a model → Generate' },
      { name: 'Storyboard', desc: 'Multi-episode boards: create a project, then library → shots → PDF.', howTo: 'Open → create project → Generate library → Generate shots' },
      { name: 'Marketing Studio', desc: 'Product and brand ads with reference images for consistency.', howTo: 'Open → add refs → describe the ad → Generate' },
    ],
    why: {
      title: 'Built for a film pipeline',
      body:
        "Naga Films is a Hamburg production company. This studio exists because generative tooling inside a real production has requirements hosted platforms don't meet — period subject matter that consumer filters reject, unreleased material that shouldn't sit in someone else's account, and enough model breadth to pick the right one per shot.",
      items: [
        ['Credit packs', 'One-time Stripe packs — no subscription. See cost per model before you generate.'],
        ['Failed job protection', 'Credits restore automatically when a generation fails.'],
        ['Live model catalog', '200+ models synced from the provider — with credit estimates in the picker.'],
        ['Open source', 'MIT licensed codebase — self-hostable for teams that need full control.'],
      ],
    },
    mcp: {
      eyebrow: 'Claude & ChatGPT connector',
      badge: 'MCP',
      title: 'Generate from inside Claude or ChatGPT',
      body:
        'Naga Films runs a Model Context Protocol server. Add it to Claude or ChatGPT once and the studio’s models become tools in your chat: same wallet, same catalog, same spending rules as the website. No API key to create.',
      stepsTitle: 'Connect in three steps',
      steps: [
        { step: '01', title: 'Add the connector', desc: 'Claude: Settings → Connectors → Add custom connector. ChatGPT: Plugins → Add, in developer mode.' },
        { step: '02', title: 'Paste the server URL', desc: 'Use the address below. The Naga sign-in opens.' },
        { step: '03', title: 'Sign in and approve', desc: 'Your own Naga account and credits pay for every generation.' },
      ],
      serverLabel: 'Server URL',
      toolsTitle: 'Six tools, all metered',
      tools: {
        list_models: 'Models per category with approximate credit prices.',
        check_credits: 'Your balance and today’s spending limit.',
        estimate_cost: 'Free price check. Runs before every generation.',
        generate_image: 'Image generation. Spends credits only after you approve the price.',
        generate_video: 'Video generation, same approval step. Videos take minutes.',
        get_task: 'Status and result links for a running or finished job.',
      },
      guardrails: [
        { title: 'Price first', desc: 'The assistant shows the cost. Nothing runs until you approve it.' },
        { title: 'Daily cap', desc: 'You set each connection’s spending limit when you approve it.' },
        { title: 'Failed jobs refunded', desc: 'Credits return automatically when a generation fails.' },
        { title: 'Your wallet only', desc: 'Your token, your credits, and only your own generations.' },
      ],
      cta: 'Create account',
      ctaTitle: 'Create a Naga account, buy credits, then connect Claude or ChatGPT',
      ctaNote: 'The connector draws on the credits in your Naga wallet.',
    },
    faq: {
      eyebrow: 'FAQ',
      title: 'Common questions',
      lead: 'Onboarding, pricing, credits, refunds, and what you need to get started.',
    },
    cta: {
      title: 'Start with the shot you can’t get anywhere else.',
      create: 'Create account →',
      already: 'Already have an account?',
      login: 'Log in',
      credits: 'Buy credits',
      sep: ' · ',
    },
    footer: {
      copyright: (year) => `© ${year} Naga Films · Hamburg`,
      official: 'Official brand:',
      designedBy: 'Designed by',
      legal: 'Legal',
      terms: 'Terms',
      privacy: 'Privacy',
      impressum: 'Impressum',
      aiAct: 'AI Act notice',
      builtOn: 'Built on',
      mit: '· MIT',
      disclaimer:
        'Studio outputs are AI-generated or AI-manipulated. Disclose deepfakes when you publish where required by law.',
    },
  },

  de: {
    htmlLang: 'de',
    ogLocale: 'de_DE',
    nav: {
      faq: 'FAQ',
      faqTitle: 'Häufige Fragen: Credits, Erstattungen, so funktioniert die Erstellung',
      buy: 'Credits kaufen',
      buyTitle: 'Ein Credit-Paket einmalig kaufen – kein Abo',
      blogTitle: 'Blog: wie Naga Films funktioniert und wie du KI-Filme machst',
      film: 'Film',
      filmTitle: 'Naga Film – Film-Stills, TV-Frames & filmische Referenzen',
      login: 'Anmelden',
      loginTitle: 'Melde dich an, um dein Naga-Credit-Guthaben im Studio zu nutzen',
      langLabel: 'English',
      langHref: '/',
      langSwitchTitle: 'Show this page in English',
    },
    hero: {
      eyebrow: 'Hamburg · Generative Production Stack',
      h1a: 'KI-Studio für Video und Bild.',
      h1b: 'Über 200 Modelle, kein Abo.',
      lead: 'Einmal Credits kaufen. Nutzen, wann du sie brauchst. In Hamburg gebaut für unseren eigenen Spielfilm.',
      ctaPrimary: 'Loslegen',
      ctaPrimaryTitle: 'Kostenloses Konto erstellen – dann Credits kaufen und das Studio öffnen',
      ctaPrimaryNote: 'Neu hier? Erst ein Konto anlegen – dauert etwa eine Minute.',
      ctaSecondary: 'Credit-Pakete kaufen',
      ctaSecondaryTitle: 'Starter-, Creator- oder Pro-Credit-Paket mit Stripe kaufen',
      ctaSecondaryNote: 'Schon registriert? Credits aufladen, dann das Studio öffnen.',
    },
    onboarding: {
      eyebrow: 'Einstieg',
      title: 'In drei Schritten startklar',
      lead: 'Kein API-Schlüssel, keine monatliche Rechnung. Konto anlegen, Credits laden, losgehen.',
      steps: [
        { step: '01', title: 'Konto anlegen', desc: 'Mit E-Mail registrieren – kostenlos, ohne API-Schlüssel, ohne Abo.' },
        { step: '02', title: 'Credits kaufen', desc: 'Einmaliger Stripe-Checkout. Die Credits sind sofort im Guthaben.' },
        { step: '03', title: 'Studio öffnen', desc: 'Modell wählen, Kosten sehen, generieren. Fehlgeschlagene Jobs bekommen Credits zurück.' },
      ],
      ctaCreate: 'Konto anlegen',
      ctaCreateTitle: 'Dein kostenloses Naga-Films-Konto erstellen',
      ctaCreateNote: 'Schritt 1 – Anmeldung per E-Mail, kostenlos',
      ctaStudio: 'Studio öffnen →',
      ctaStudioTitle: 'Image Studio öffnen (Anmeldung erforderlich)',
      ctaStudioNote: 'Schritt 3 – wenn du Credits hast',
    },
    packs: {
      eyebrow: 'Preise',
      title: 'Credit-Pakete – kein Abo',
      lead:
        'Einmaliger Stripe-Checkout. Credits verfallen auf deinem Konto nicht. Jedes Modell zeigt vor dem Generieren im Auswahlmenü die ungefähren Kosten. Bei Video und einigen Modellen gelten dynamische Preise (angezeigt als „ab ca. X Credits“).',
      items: [
        { id: 'starter', name: 'Starter', price: '9 €', credits: '500', blurb: 'Etwa 100 Bilder oder 30 s Video' },
        { id: 'creator', name: 'Creator', price: '15 €', credits: '1.000', blurb: 'Etwa 200 Bilder oder 65 s Video' },
        { id: 'pro', name: 'Pro', price: '59 €', credits: '5.000', blurb: 'Etwa 1.000 Bilder oder 5 Min. Video' },
      ],
      estimateNote: 'Schätzwerte mit Nano Banana (5 Credits pro Bild) und 5-Sekunden-Clips mit Kling 2.5 Turbo Pro (je 72 Credits). Andere Modelle kosten mehr oder weniger.',
      creditsWord: 'Credits',
      choose: 'Dieses Paket wählen →',
      chooseTitle: (name, price, credits) => `${name}-Paket kaufen – ${price} für ${credits} Credits`,
      footnote:
        'Fehlgeschlagene Generierungen bekommen Credits auf dein Guthaben zurück – für Jobs, die nicht abgeschlossen werden, wirst du nicht belastet. Paketkäufe sind nach der Zahlung nicht erstattungsfähig; nicht genutzte Credits bleiben auf deinem Konto, bis du sie verwendest.',
      cta: 'Credits kaufen →',
    },
    stats: [
      { figure: '200+', label: 'Live-Modelle' },
      { figure: '7', label: 'Studios + Editor' },
      { figure: '0', label: 'Abos' },
      { figure: '100%', label: 'Zahlung nach Nutzung' },
    ],
    showreel: {
      eyebrow: 'In Bewegung',
      title: 'Dieselbe Figur, Studiolicht und ein Klick bis zum Video.',
      steps: [
        { title: 'Eine Figur.', body: 'Starte mit einem Referenzbild deiner Figur.' },
        { title: 'Studiolicht.', body: 'Mach daraus ein ausgeleuchtetes Standbild mit demselben Gesicht und Outfit.' },
        { title: 'Ein Klick zum Video.', body: 'Bring das Standbild in Bewegung oder generiere im Video Studio direkt aus Text.' },
      ],
      cta: 'Video Studio öffnen →',
    },
    promo: {
      eyebrow: 'Die 13-Sekunden-Version',
      title: 'Hör auf zu scrollen und probier es selbst aus.',
      body: 'Eine Person, ein Laptop, und alle Studios in einem Guthaben. Der ganze Spot wurde mit Naga Films erstellt.',
      cta: 'Studio öffnen →',
    },
    urban: {
      eyebrow: 'Mit Naga gemacht',
      title: 'Jeder Block, jede Stimmung',
      body:
        'Höfe, Wandbilder, Barbershops und Dachterrassen: helle, warme Szenen aus dem Studio. Tippe auf einen Prompt, ändere ein Wort und mach es zu deinem.',
      cta: 'Image Studio öffnen →',
      note: 'Alle Bilder und Clips auf dieser Seite sind KI-generiert.',
      captions: {
        s9: 'Court und Wandbild',
        s10: 'Wandmalerin',
        s11: 'Barbershop',
        s12: 'Sommer-Skate',
        s13: 'Dachterrasse bei Sonnenuntergang',
        s14: 'Markt am Morgen',
      },
    },
    showcase: {
      eyebrow: 'Aus dem Studio',
      title: 'Echte Generierungen, kein Stock',
      body: 'Clips, die im Naga Films Studio entstanden sind – dieselben Werkzeuge, die du nach dem Anmelden hast.',
      cta: 'Video Studio ausprobieren →',
      clips: {
        'hero-loop': {
          title: 'Hero-Porträt',
          caption: 'Dieselbe Schleife wie der Hero dieser Seite – Bild-zu-Video im Studio.',
        },
        rooftop: { title: 'Drehung auf dem Dach', caption: 'Text-zu-Video. Goldene Stunde, eine Drehung, langsame Rückfahrt.' },
        harbour: { title: 'Hafen zur blauen Stunde', caption: 'Text-zu-Video. Hinter ihr gehen die Kranlichter an.' },
        'naga-baby': { title: 'Naga Baby', caption: 'Bild-zu-Video-Clip aus dem Video Studio.' },
        'lipsync-mood': {
          title: 'Lip-Sync-Porträt',
          caption: 'Helle Nahaufnahme mit sichtbaren Lippen – bereit für die Audio-Synchronisation.',
        },
        'cinema-mood': {
          title: 'Kinogasse',
          caption: 'Langsamer Kranflug durch Neonregen – Stimmung aus dem Cinema Studio.',
        },
        'neon-street': {
          title: 'Neon-Seitenstraße',
          caption: 'Filmische, regennasse Gasse – Stimmung aus Marketing & Cinema.',
        },
      },
    },
    studiosSection: {
      eyebrow: 'Studios',
      title: 'Sieben Studios und ein Editor, ein Guthaben',
      lead: 'Wähle unten ein Studio – jede Karte zeigt dir, was es tut, und die genauen Schritte.',
      open: (name) => `${name} öffnen →`,
    },
    studios: [
      { name: 'Image Studio', desc: 'Standbilder aus Text oder ein vorhandenes Foto bearbeiten.', howTo: 'Öffnen → Modell wählen → Prompt schreiben → Generieren' },
      { name: 'Video Studio', desc: 'Kurze Clips aus Text oder ein Standbild in Bewegung bringen.', howTo: 'Öffnen → Modell wählen → Prompt (optional Startbild) → Generieren' },
      { name: 'Naga Film Editor', desc: 'Studio-Clips im Browser schneiden – Timeline, Bins, Wiedergabe. Eingebaut.', howTo: 'Generieren → Clips auswählen → Im Naga Film Editor bearbeiten → auf /editor schneiden' },
      { name: 'Motion & VFX', desc: 'Motion-Paket herunterladen, Effekte am Desktop fertigstellen, Render zurückimportieren.', howTo: 'Clip auswählen → Motion & VFX öffnen → herunterladen → Render importieren → zur Film-Timeline hinzufügen' },
      { name: 'Cinema Studio', desc: 'Kamera- und Objektivsteuerung pro Einstellung, für Standbilder, die zusammen schneiden.', howTo: 'Öffnen → Kamera/Objektiv einstellen → Einstellung schreiben → Generieren' },
      { name: 'Lip Sync', desc: 'Ein Porträt oder Video mit deiner Audiospur sprechen lassen.', howTo: 'Öffnen → Gesicht + Audio hochladen → Modell wählen → Generieren' },
      { name: 'Storyboard', desc: 'Mehrteilige Boards: Projekt anlegen, dann Bibliothek → Einstellungen → PDF.', howTo: 'Öffnen → Projekt anlegen → Bibliothek generieren → Einstellungen generieren' },
      { name: 'Marketing Studio', desc: 'Produkt- und Markenwerbung mit Referenzbildern für Konsistenz.', howTo: 'Öffnen → Referenzen hinzufügen → Anzeige beschreiben → Generieren' },
    ],
    why: {
      title: 'Gebaut für eine Filmpipeline',
      body:
        'Naga Films ist eine Produktionsfirma aus Hamburg. Dieses Studio existiert, weil generative Werkzeuge in einer echten Produktion Anforderungen haben, die gehostete Plattformen nicht erfüllen – historische Stoffe, die Verbraucherfilter ablehnen, unveröffentlichtes Material, das nicht im Konto eines Fremden liegen sollte, und genug Modellvielfalt, um für jede Einstellung das richtige zu wählen.',
      items: [
        ['Credit-Pakete', 'Einmalige Stripe-Pakete – kein Abo. Vor dem Generieren siehst du die Kosten pro Modell.'],
        ['Schutz bei Fehlern', 'Credits werden automatisch zurückgebucht, wenn eine Generierung fehlschlägt.'],
        ['Live-Modellkatalog', '200+ Modelle, vom Anbieter synchronisiert – mit Kostenschätzung im Auswahlmenü.'],
        ['Open Source', 'Codebase unter MIT-Lizenz – selbst hostbar für Teams, die volle Kontrolle brauchen.'],
      ],
    },
    mcp: {
      eyebrow: 'Claude- und ChatGPT-Connector',
      badge: 'MCP',
      title: 'Aus Claude oder ChatGPT heraus generieren',
      body:
        'Naga Films betreibt einen Model-Context-Protocol-Server. Füge ihn einmal zu Claude oder ChatGPT hinzu, und die Modelle des Studios werden zu Werkzeugen in deinem Chat: dasselbe Guthaben, derselbe Katalog, dieselben Ausgaberegeln wie auf der Website. Kein API-Schlüssel nötig.',
      stepsTitle: 'In drei Schritten verbinden',
      steps: [
        { step: '01', title: 'Connector hinzufügen', desc: 'Claude: Einstellungen → Connectors → Benutzerdefinierten Connector hinzufügen. ChatGPT: Plugins → Hinzufügen, im Entwicklermodus.' },
        { step: '02', title: 'Server-URL einfügen', desc: 'Nutze die Adresse unten. Die Naga-Anmeldung öffnet sich.' },
        { step: '03', title: 'Anmelden und bestätigen', desc: 'Dein eigenes Naga-Konto und deine Credits bezahlen jede Generierung.' },
      ],
      serverLabel: 'Server-URL',
      toolsTitle: 'Sechs Werkzeuge, alle mit Verbrauchszählung',
      tools: {
        list_models: 'Modelle je Kategorie mit ungefähren Credit-Preisen.',
        check_credits: 'Dein Guthaben und das heutige Ausgabenlimit.',
        estimate_cost: 'Kostenlose Preisprüfung. Läuft vor jeder Generierung.',
        generate_image: 'Bilderzeugung. Gibt Credits erst aus, nachdem du den Preis bestätigt hast.',
        generate_video: 'Videoerzeugung, mit demselben Bestätigungsschritt. Videos brauchen Minuten.',
        get_task: 'Status und Ergebnislinks für einen laufenden oder fertigen Job.',
      },
      guardrails: [
        { title: 'Erst der Preis', desc: 'Der Assistent zeigt die Kosten. Nichts läuft, bevor du bestätigst.' },
        { title: 'Tageslimit', desc: 'Jede Verbindung hat ein eigenes Ausgabenlimit.' },
        { title: 'Fehlgeschlagene Jobs erstattet', desc: 'Credits kommen automatisch zurück, wenn eine Generierung fehlschlägt.' },
        { title: 'Nur dein Guthaben', desc: 'Dein Token, deine Credits und nur deine eigenen Generierungen.' },
      ],
      cta: 'Konto anlegen',
      ctaTitle: 'Naga-Konto erstellen, Credits kaufen, dann Claude oder ChatGPT verbinden',
      ctaNote: 'Der Connector nutzt die Credits in deinem Naga-Guthaben.',
    },
    faq: {
      eyebrow: 'FAQ',
      title: 'Häufige Fragen',
      lead: 'Einstieg, Preise, Credits, Erstattungen und was du zum Start brauchst.',
    },
    cta: {
      title: 'Starte mit dem ersten Shot.',
      create: 'Konto anlegen →',
      already: 'Schon ein Konto?',
      login: 'Anmelden',
      credits: 'Credits kaufen',
      sep: ' · ',
    },
    footer: {
      copyright: (year) => `© ${year} Naga Films · Hamburg`,
      official: 'Offizielle Marke:',
      designedBy: 'Gestaltet von',
      legal: 'Rechtliches',
      terms: 'AGB',
      privacy: 'Datenschutz',
      impressum: 'Impressum',
      aiAct: 'Hinweis zum AI Act',
      builtOn: 'Gebaut auf',
      mit: '· MIT',
      disclaimer:
        'Studio-Ergebnisse sind KI-generiert oder KI-bearbeitet. Kennzeichne Deepfakes, wenn du sie veröffentlichst, wo es das Gesetz verlangt.',
    },
  },
};

COPY.fr = COPY_FR;
COPY.es = COPY_ES;
