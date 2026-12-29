'use client';

import { useState } from 'react';
import Link from 'next/link';

const FAQ_EN = [
  {
    q: 'How do I get started?',
    a: (
      <>
        <ol className="list-decimal space-y-2 pl-4">
          <li>
            <Link href="/signup" className="text-[#bef264] hover:underline">
              Create a free account
            </Link>{' '}
            — email and password, no API key.
          </li>
          <li>
            <Link href="/credits" className="text-[#bef264] hover:underline">
              Buy a credit pack
            </Link>{' '}
            with Stripe (one-time payment).
          </li>
          <li>
            Open the{' '}
            <Link href="/studio/image" className="text-[#bef264] hover:underline">
              Studio
            </Link>
            , pick a model, and generate. Costs are shown in the model picker before you run.
          </li>
        </ol>
      </>
    ),
  },
  {
    q: 'Do I need an API key?',
    a: 'No. Regular users only need a Naga Films account and credits. You never paste an API key in the studio.',
  },
  {
    q: 'How does pricing work?',
    a: 'You buy prepaid credit packs (Starter, Creator, or Pro). Each generation costs a number of credits based on the model — fixed for most images, “from ~X credits” for video and other dynamic models. You only pay for what you generate. There is no monthly subscription.',
  },
  {
    q: 'What are the credit packs?',
    a: (
      <>
        <ul className="space-y-2">
          <li>
            <strong className="text-white/70">Starter</strong> — 9 € · 500 credits · good for trying the
            studios
          </li>
          <li>
            <strong className="text-white/70">Creator</strong> — 15 € · 1,000 credits · regular production
            work
          </li>
          <li>
            <strong className="text-white/70">Pro</strong> — 59 € · 5,000 credits · volume / production days
          </li>
        </ul>
        <p className="mt-3">
          See live pack details on the{' '}
          <Link href="/credits" className="text-[#bef264] hover:underline">
            credits page
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    q: 'What happens if a generation fails?',
    a: 'Credits are held when you start a job. If the generation fails or is cancelled, those credits are restored to your wallet automatically. You are not charged for failed tasks.',
  },
  {
    q: 'Do you store my images and videos?',
    a: 'Gallery history in Image, Video, Lip Sync, Cinema, and Marketing studios is saved only in your browser\'s local storage — not on Naga servers. Clear site data, switch devices, or use another browser and those files can disappear. Always download anything you want to keep. Storyboard projects are stored with our generation provider while your project exists.',
  },
  {
    q: 'Can I get a cash refund on credit packs?',
    a: 'Pack purchases are one-time and non-refundable once payment succeeds — similar to prepaid API credit policies. If something goes wrong with a generation, we restore app credits; we do not refund card payments for unused pack balance.',
  },
  {
    q: 'Which models and studios are included?',
    a: 'Image, Video, Cinema, Lip Sync, Storyboard, and Marketing studios with 200+ live models from the MuAPI catalog — FLUX, Kling, Veo, Seedance, Wan, lip-sync engines, and more. Naga Film Editor is included: select clips in Studio and cut them on a timeline in the browser. The model picker syncs from the live catalog and shows approximate credit cost per model.',
  },
  {
    q: 'What is Naga Film Editor?',
    a: (
      <>
        An in-browser timeline editor built into Studio. After you generate images or video, select
        clips and open{' '}
        <Link href="/editor" className="text-[#bef264] hover:underline">
          Editor
        </Link>
        . You get bins, timeline, and playback on the page — no separate install required for the
        web cut. You can also download your clips and timeline if you want.
      </>
    ),
  },
  {
    q: 'What is Motion & VFX?',
    a: (
      <>
        A download handoff for desktop effects work. Select a clip, open{' '}
        <Link href="/motion" className="text-[#bef264] hover:underline">
          Motion & VFX
        </Link>
        , download the package, finish the pass outside Naga, then import the render and add it to
        your Film Timeline when you have a linked editor project.
      </>
    ),
  },
  {
    q: 'Are outputs AI-generated (EU AI Act)?',
    a: 'Yes. Image, video, cinema, and lip-sync results from the Studio are artificially generated or manipulated by AI models. If you publish a deepfake of a real person, you must disclose that. See Terms of Use and the Privacy Policy (AI Act notice).',
  },
  {
    q: 'Is there a subscription?',
    a: 'No. Naga Films Studio is pay-as-you-go via credit packs only. Buy more credits when you run low.',
  },
  {
    q: 'Can I self-host or use my own key?',
    a: 'The open-source codebase can be self-hosted for teams that want full infrastructure control. The hosted studio at naga-films.com is credit-based — no BYO key for end users. Operator/admin tooling is separate and not exposed in the consumer UI.',
  },
];

const FAQ_DE = [
  {
    q: 'Wie fange ich an?',
    a: (
      <ol className="list-decimal space-y-2 pl-4">
        <li>
          <Link href="/signup" className="text-[#bef264] hover:underline">
            Kostenloses Konto erstellen
          </Link>{' '}
          — E-Mail und Passwort, kein API-Schlüssel.
        </li>
        <li>
          <Link href="/credits" className="text-[#bef264] hover:underline">
            Ein Credit-Paket kaufen
          </Link>{' '}
          mit Stripe (einmalige Zahlung).
        </li>
        <li>
          Das{' '}
          <Link href="/studio/image" className="text-[#bef264] hover:underline">
            Studio
          </Link>{' '}
          öffnen, ein Modell wählen und generieren. Die Kosten werden vor dem Start im Modellmenü angezeigt.
        </li>
      </ol>
    ),
  },
  {
    q: 'Brauche ich einen API-Schlüssel?',
    a: 'Nein. Als Nutzer brauchst du nur ein Naga-Films-Konto und Credits. Im Studio fügst du nie einen API-Schlüssel ein.',
  },
  {
    q: 'Wie funktioniert die Preisgestaltung?',
    a: 'Du kaufst Credit-Pakete im Voraus (Starter, Creator oder Pro). Jede Generierung kostet je nach Modell eine bestimmte Anzahl Credits — bei den meisten Bildern ein fester Betrag, bei Video und anderen dynamischen Modellen „ab ca. X Credits“. Du zahlst nur für das, was du generierst. Es gibt kein monatliches Abo.',
  },
  {
    q: 'Was sind die Credit-Pakete?',
    a: (
      <>
        <ul className="space-y-2">
          <li>
            <strong className="text-white/70">Starter</strong> — 9 € · 500 Credits · zum Ausprobieren der Studios
          </li>
          <li>
            <strong className="text-white/70">Creator</strong> — 15 € · 1.000 Credits · regelmäßige Produktionsarbeit
          </li>
          <li>
            <strong className="text-white/70">Pro</strong> — 59 € · 5.000 Credits · Volumen / Drehtage
          </li>
        </ul>
        <p className="mt-3">
          Aktuelle Paketdetails findest du auf der{' '}
          <Link href="/credits" className="text-[#bef264] hover:underline">
            Credits-Seite
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    q: 'Was passiert, wenn eine Generierung fehlschlägt?',
    a: 'Beim Start eines Jobs werden Credits vorübergehend reserviert. Schlägt die Generierung fehl oder wird sie abgebrochen, kommen die Credits automatisch auf dein Guthaben zurück. Für fehlgeschlagene Aufgaben wirst du nicht belastet.',
  },
  {
    q: 'Speichert ihr meine Bilder und Videos?',
    a: 'Der Verlauf in Image, Video, Lip Sync, Cinema und Marketing Studio wird nur im lokalen Speicher deines Browsers abgelegt — nicht auf Naga-Servern. Wenn du Website-Daten löschst, das Gerät wechselst oder einen anderen Browser nutzt, können die Dateien verschwinden. Lade alles herunter, was du behalten willst. Storyboard-Projekte werden für die Dauer des Projekts beim Generierungsanbieter gespeichert.',
  },
  {
    q: 'Kann ich Credit-Pakete in bar zurückerstattet bekommen?',
    a: 'Paketkäufe sind einmalig und nach erfolgreicher Zahlung nicht erstattungsfähig — ähnlich wie bei vorausbezahlten API-Credits. Wenn bei einer Generierung etwas schiefgeht, stellen wir die App-Credits wieder her; wir erstatten keine Kartenzahlungen für nicht genutzte Paketguthaben.',
  },
  {
    q: 'Welche Modelle und Studios sind enthalten?',
    a: 'Image, Video, Cinema, Lip Sync, Storyboard und Marketing Studio mit über 200 Live-Modellen aus dem MuAPI-Katalog — FLUX, Kling, Veo, Seedance, Wan, Lip-Sync-Engines und mehr. Der Naga Film Editor ist inklusive: Clips im Studio auswählen und im Browser auf einer Timeline schneiden. Die Modellauswahl wird aus dem Live-Katalog geladen und zeigt die ungefähren Credit-Kosten je Modell.',
  },
  {
    q: 'Was ist der Naga Film Editor?',
    a: (
      <>
        Ein Timeline-Editor im Browser, eingebaut ins Studio. Nachdem du Bilder oder Videos generiert hast,
        wählst du Clips aus und öffnest den{' '}
        <Link href="/editor" className="text-[#bef264] hover:underline">
          Editor
        </Link>
        . Dort findest du Bins, Timeline und Wiedergabe auf der Seite — keine separate Installation nötig
        für den Schnitt im Web. Wenn du möchtest, kannst du zusätzlich deine Clips und die Timeline
        herunterladen.
      </>
    ),
  },
  {
    q: 'Was ist Motion & VFX?',
    a: (
      <>
        Eine Übergabe für Effektarbeit am Desktop. Wähle einen Clip, öffne{' '}
        <Link href="/motion" className="text-[#bef264] hover:underline">
          Motion & VFX
        </Link>
        , lade das Paket herunter, schließe die Bearbeitung außerhalb von Naga ab und importiere danach das
        Render, um es zu deiner Film-Timeline hinzuzufügen, sobald du ein verknüpftes Editor-Projekt hast.
      </>
    ),
  },
  {
    q: 'Sind die Ergebnisse KI-generiert (EU AI Act)?',
    a: 'Ja. Bild-, Video-, Cinema- und Lip-Sync-Ergebnisse aus dem Studio sind künstlich erzeugt oder durch KI-Modelle bearbeitet. Wenn du einen Deepfake einer echten Person veröffentlichst, musst du das offenlegen. Siehe Nutzungsbedingungen und Datenschutzerklärung (Hinweis zum AI Act).',
  },
  {
    q: 'Gibt es ein Abo?',
    a: 'Nein. Naga Films Studio funktioniert nur mit Credit-Paketen und Zahlung nach Nutzung. Wenn dir die Credits ausgehen, kaufst du einfach neue.',
  },
  {
    q: 'Kann ich es selbst hosten oder meinen eigenen Schlüssel nutzen?',
    a: 'Die Open-Source-Codebase kann für Teams selbst gehostet werden, die volle Kontrolle über die Infrastruktur wollen. Das gehostete Studio unter naga-films.com basiert auf Credits — kein eigener Schlüssel für Endnutzer. Die Admin-Werkzeuge für Betreiber sind getrennt und nicht in der Nutzeroberfläche sichtbar.',
  },
];

const FAQ_FR = [
  {
    q: 'Comment commencer ?',
    a: (
      <ol className="list-decimal space-y-2 pl-4">
        <li>
          <Link href="/signup" className="text-[#bef264] hover:underline">
            Créer un compte gratuit
          </Link>{' '}
          — e-mail et mot de passe, sans clé API.
        </li>
        <li>
          <Link href="/credits" className="text-[#bef264] hover:underline">
            Acheter un pack de crédits
          </Link>{' '}
          avec Stripe (paiement unique).
        </li>
        <li>
          Ouvrir le{' '}
          <Link href="/studio/image" className="text-[#bef264] hover:underline">
            Studio
          </Link>
          , choisir un modèle et générer. Le coût s’affiche dans le sélecteur avant de lancer.
        </li>
      </ol>
    ),
  },
  {
    q: 'Ai-je besoin d’une clé API ?',
    a: 'Non. En tant qu’utilisateur, il te suffit d’un compte Naga Films et de crédits. Tu ne colles jamais de clé API dans le studio.',
  },
  {
    q: 'Comment fonctionne la tarification ?',
    a: 'Tu achètes des packs de crédits prépayés (Starter, Creator ou Pro). Chaque génération coûte un nombre de crédits selon le modèle — un montant fixe pour la plupart des images, « à partir de ~X crédits » pour la vidéo et les autres modèles dynamiques. Tu ne paies que ce que tu génères. Il n’y a pas d’abonnement mensuel.',
  },
  {
    q: 'Quels sont les packs de crédits ?',
    a: (
      <>
        <ul className="space-y-2">
          <li>
            <strong className="text-white/70">Starter</strong> — 9 € · 500 crédits · pour tester les studios
          </li>
          <li>
            <strong className="text-white/70">Creator</strong> — 15 € · 1 000 crédits · travail de production régulier
          </li>
          <li>
            <strong className="text-white/70">Pro</strong> — 59 € · 5 000 crédits · gros volume / jours de tournage
          </li>
        </ul>
        <p className="mt-3">
          Consulte les détails à jour sur la{' '}
          <Link href="/credits" className="text-[#bef264] hover:underline">
            page des crédits
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    q: 'Que se passe-t-il si une génération échoue ?',
    a: 'Les crédits sont réservés au lancement d’une tâche. Si la génération échoue ou est annulée, ces crédits sont restitués automatiquement sur ton portefeuille. Tu n’es pas facturé pour les tâches échouées.',
  },
  {
    q: 'Stockes-tu mes images et vidéos ?',
    a: 'L’historique des studios Image, Video, Lip Sync, Cinema et Marketing est enregistré uniquement dans le stockage local de ton navigateur — pas sur les serveurs de Naga. Si tu effaces les données du site, changes d’appareil ou utilises un autre navigateur, les fichiers peuvent disparaître. Télécharge tout ce que tu veux garder. Les projets Storyboard sont conservés chez le fournisseur de génération tant que le projet existe.',
  },
  {
    q: 'Puis-je obtenir un remboursement en espèces sur les packs de crédits ?',
    a: 'Les achats de packs sont uniques et non remboursables une fois le paiement réussi — comparable aux politiques des crédits API prépayés. Si une génération ne fonctionne pas, nous restituons les crédits de l’application ; nous ne remboursons pas les paiements par carte pour un solde de pack non utilisé.',
  },
  {
    q: 'Quels modèles et studios sont inclus ?',
    a: 'Les studios Image, Video, Cinema, Lip Sync, Storyboard et Marketing, avec plus de 200 modèles en direct du catalogue MuAPI — FLUX, Kling, Veo, Seedance, Wan, moteurs de lip sync, et plus. Naga Film Editor est inclus : sélectionne des clips dans le studio et monte-les sur une timeline dans le navigateur. Le sélecteur de modèles se synchronise avec le catalogue en direct et affiche le coût approximatif en crédits pour chaque modèle.',
  },
  {
    q: 'Qu’est-ce que Naga Film Editor ?',
    a: (
      <>
        Un éditeur de timeline dans le navigateur, intégré au studio. Après avoir généré des images ou des vidéos,
        sélectionne des clips et ouvre{' '}
        <Link href="/editor" className="text-[#bef264] hover:underline">
          l’éditeur
        </Link>
        . Tu disposes de bins, d’une timeline et de la lecture sur la page — aucune installation nécessaire pour
        le montage web. Tu peux aussi télécharger tes clips et la timeline si tu le souhaites.
      </>
    ),
  },
  {
    q: 'Qu’est-ce que Motion & VFX ?',
    a: (
      <>
        Une passerelle de téléchargement pour le travail d’effets sur ordinateur. Sélectionne un clip, ouvre{' '}
        <Link href="/motion" className="text-[#bef264] hover:underline">
          Motion & VFX
        </Link>
        , télécharge le paquet, termine le travail hors de Naga, puis importe le rendu et ajoute-le à ta timeline
        de film lorsque tu as un projet d’éditeur lié.
      </>
    ),
  },
  {
    q: 'Les résultats sont-ils générés par IA (AI Act européen) ?',
    a: 'Oui. Les résultats d’image, de vidéo, de cinéma et de lip sync du studio sont créés ou modifiés artificiellement par des modèles d’IA. Si tu publies un deepfake d’une personne réelle, tu dois le signaler. Voir les conditions d’utilisation et la politique de confidentialité (avis sur l’AI Act).',
  },
  {
    q: 'Y a-t-il un abonnement ?',
    a: 'Non. Naga Films Studio fonctionne uniquement avec des packs de crédits, à l’usage. Rachète des crédits quand tu en manques.',
  },
  {
    q: 'Puis-je l’héberger moi-même ou utiliser ma propre clé ?',
    a: 'Le code source ouvert peut être auto-hébergé pour les équipes qui veulent un contrôle total de l’infrastructure. Le studio hébergé sur naga-films.com fonctionne par crédits — pas de clé personnelle pour les utilisateurs finaux. Les outils d’administration sont séparés et ne sont pas exposés dans l’interface grand public.',
  },
];

const FAQ_ES = [
  {
    q: '¿Cómo empiezo?',
    a: (
      <ol className="list-decimal space-y-2 pl-4">
        <li>
          <Link href="/signup" className="text-[#bef264] hover:underline">
            Crea una cuenta gratis
          </Link>{' '}
          — correo y contraseña, sin clave API.
        </li>
        <li>
          <Link href="/credits" className="text-[#bef264] hover:underline">
            Compra un pack de créditos
          </Link>{' '}
          con Stripe (pago único).
        </li>
        <li>
          Abre el{' '}
          <Link href="/studio/image" className="text-[#bef264] hover:underline">
            Studio
          </Link>
          , elige un modelo y genera. El coste aparece en el selector antes de ejecutar.
        </li>
      </ol>
    ),
  },
  {
    q: '¿Necesito una clave API?',
    a: 'No. Como usuario solo necesitas una cuenta de Naga Films y créditos. Nunca pegas una clave API en el estudio.',
  },
  {
    q: '¿Cómo funciona el precio?',
    a: 'Compras packs de créditos por adelantado (Starter, Creator o Pro). Cada generación cuesta un número de créditos según el modelo: un importe fijo para la mayoría de imágenes, «desde ~X créditos» para el vídeo y otros modelos dinámicos. Solo pagas lo que generas. No hay suscripción mensual.',
  },
  {
    q: '¿Qué packs de créditos hay?',
    a: (
      <>
        <ul className="space-y-2">
          <li>
            <strong className="text-white/70">Starter</strong> — 9 € · 500 créditos · para probar los estudios
          </li>
          <li>
            <strong className="text-white/70">Creator</strong> — 15 € · 1.000 créditos · trabajo de producción habitual
          </li>
          <li>
            <strong className="text-white/70">Pro</strong> — 59 € · 5.000 créditos · volumen / días de rodaje
          </li>
        </ul>
        <p className="mt-3">
          Consulta los detalles actualizados en la{' '}
          <Link href="/credits" className="text-[#bef264] hover:underline">
            página de créditos
          </Link>
          .
        </p>
      </>
    ),
  },
  {
    q: '¿Qué pasa si una generación falla?',
    a: 'Los créditos se reservan cuando inicias un trabajo. Si la generación falla o se cancela, esos créditos se devuelven automáticamente a tu monedero. No se te cobra por los trabajos fallidos.',
  },
  {
    q: '¿Guardas mis imágenes y vídeos?',
    a: 'El historial de Image, Video, Lip Sync, Cinema y Marketing Studio se guarda solo en el almacenamiento local de tu navegador — no en los servidores de Naga. Si borras los datos del sitio, cambias de dispositivo o usas otro navegador, los archivos pueden desaparecer. Descarga lo que quieras conservar. Los proyectos de Storyboard se guardan en el proveedor de generación mientras el proyecto exista.',
  },
  {
    q: '¿Puedo pedir un reembolso en efectivo de los packs de créditos?',
    a: 'Las compras de packs son únicas y no reembolsables una vez que el pago se completa — similar a las políticas de créditos de API prepagados. Si algo falla en una generación, restauramos los créditos de la aplicación; no reembolsamos pagos con tarjeta por el saldo de un pack sin usar.',
  },
  {
    q: '¿Qué modelos y estudios incluye?',
    a: 'Image, Video, Cinema, Lip Sync, Storyboard y Marketing Studio con más de 200 modelos en directo del catálogo de MuAPI — FLUX, Kling, Veo, Seedance, Wan, motores de lip sync y más. Naga Film Editor está incluido: selecciona clips en el estudio y córtalos en una timeline en el navegador. El selector de modelos se sincroniza con el catálogo en directo y muestra el coste aproximado en créditos de cada modelo.',
  },
  {
    q: '¿Qué es Naga Film Editor?',
    a: (
      <>
        Un editor de timeline en el navegador, integrado en el estudio. Después de generar imágenes o vídeos,
        selecciona clips y abre{' '}
        <Link href="/editor" className="text-[#bef264] hover:underline">
          el editor
        </Link>
        . Tienes bins, timeline y reproducción en la página — sin instalar nada para el montaje web. También puedes
        descargar tus clips y la línea de tiempo si lo quieres.
      </>
    ),
  },
  {
    q: '¿Qué es Motion & VFX?',
    a: (
      <>
        Un flujo de descarga para el trabajo de efectos en escritorio. Selecciona un clip, abre{' '}
        <Link href="/motion" className="text-[#bef264] hover:underline">
          Motion & VFX
        </Link>
        , descarga el paquete, termina el trabajo fuera de Naga y luego importa el render y añádelo a tu timeline
        de película cuando tengas un proyecto de editor vinculado.
      </>
    ),
  },
  {
    q: '¿Los resultados están generados por IA (AI Act de la UE)?',
    a: 'Sí. Los resultados de imagen, vídeo, cine y lip sync del estudio están creados o modificados artificialmente por modelos de IA. Si publicas un deepfake de una persona real, debes indicarlo. Consulta los términos de uso y la política de privacidad (aviso sobre la AI Act).',
  },
  {
    q: '¿Hay suscripción?',
    a: 'No. Naga Films Studio funciona solo con packs de créditos, de pago por uso. Compra más créditos cuando se te acaben.',
  },
  {
    q: '¿Puedo alojarlo yo mismo o usar mi propia clave?',
    a: 'El código abierto se puede autohospedar para equipos que quieran control total de la infraestructura. El estudio alojado en naga-films.com funciona con créditos — sin clave propia para los usuarios finales. Las herramientas de administración están separadas y no se muestran en la interfaz de consumo.',
  },
];

const FAQ_BY_LANG = { en: FAQ_EN, de: FAQ_DE, fr: FAQ_FR, es: FAQ_ES };

/** Plain text of an FAQ answer (string or JSX), for JSON-LD. */
function textOf(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node !== 'object') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join('');
  const inner = textOf(node.props?.children);
  return ['li', 'p', 'ol', 'ul', 'br'].includes(node.type) ? ` ${inner} ` : inner;
}

export default function LandingFaq({ lang = 'en' }) {
  const items = FAQ_BY_LANG[lang] || FAQ_EN;
  const [open, setOpen] = useState(0);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: textOf(a).replace(/\s+/g, ' ').trim() },
    })),
  };

  return (
    <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#080808]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.q}>
            <button
              type="button"
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="flex w-full items-start justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-white/[0.02]"
              aria-expanded={isOpen}
            >
              <span className="text-[14px] font-bold tracking-tight text-white/90">{item.q}</span>
              <span
                className={`mt-0.5 shrink-0 text-[#bef264] transition-transform ${isOpen ? 'rotate-45' : ''}`}
                aria-hidden
              >
                +
              </span>
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-[13px] leading-relaxed text-white/45">{item.a}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
