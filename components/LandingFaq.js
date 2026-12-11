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
        web cut. You can still download an OTIO package for FilmCraft desktop if you want.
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
        für den Schnitt im Web. Wenn du möchtest, kannst du zusätzlich ein OTIO-Paket für FilmCraft am Desktop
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

export default function LandingFaq({ lang = 'en' }) {
  const items = lang === 'de' ? FAQ_DE : FAQ_EN;
  const [open, setOpen] = useState(0);

  return (
    <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#080808]">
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
