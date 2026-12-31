---
title: "Ein Shot, eine Veränderung: ein freier Skill für bessere Video-Prompts"
description: "Naga Films Shot Director ist ein kleiner offener Skill, der aus einer groben Idee einen klaren Video-Prompt macht. So funktioniert er, mit Vergleichstest."
date: 2026-12-31
locale: de
slug: bessere-video-prompts-skill
cover: /assets/blog/shot-director-cover.jpg
coverAlt: "Eine Hand am Schlüssel einer alten Tür, hinter Milchglas leuchtet eine warme Lampe"
tags: [Prompting, Videogenerierung, Agent Skills, KI-Film]
translationKey: shot-director-skill
---

„A cool cinematic video of a mysterious door“ gibt einem Videomodell kein Ziel und dir nichts zum Prüfen. Dafür haben wir einen kleinen Skill geschrieben. Er ist kostenlos und offen: [naga-films-shot-director auf GitHub](https://github.com/Nagacash/naga-films-shot-director).

## So funktioniert er

1. **Den Shot finden.** Ein sichtbarer Moment. Mehrere Aktionen werden mehrere Shots.
2. **Drei Schritte festlegen.** Das stille Bild davor, die eine Veränderung und was danach anders ist.
3. **Den Bildausschnitt wählen.** Eine Einstellungsgröße, ein Winkel, höchstens eine Kamerabewegung, eine benannte Lichtquelle.
4. **Den Prompt** in dieser Reihenfolge schreiben.
5. **Zuerst ein Standbild**, wenn das Motiv stimmen muss.
6. **Prüfen und eine Sache ändern.**

## Der Test

Wir haben dieselbe Idee auf zwei Arten mit Seedance Pro Fast ausprobiert, 5 Sekunden in 480p, je zwei Videos. Die Prompts stehen auf Englisch, so wie wir sie eingegeben haben.

**Vager Prompt:**

> A cool cinematic video of a mysterious door.

![Erstes Video aus dem vagen Prompt](/assets/blog/shot-director-vague-1.mp4)

![Zweites Video aus dem vagen Prompt](/assets/blog/shot-director-vague-2.mp4)

**Geführter Prompt:**

> Locked-off close shot. A brass key in an old wooden door, night, narrow hallway. The hand on the key holds still, then turns it once. A warm lamp behind the frosted glass comes on. Cool blue hallway light, warm light from the glass. 35 mm film look.

![Erstes Video aus dem geführten Prompt](/assets/blog/shot-director-directed-1.mp4)

![Zweites Video aus dem geführten Prompt](/assets/blog/shot-director-directed-2.mp4)

## Was wir gesehen haben

**Der vage Prompt lieferte schöne Clips, die wenig miteinander zu tun haben.** Der eine zeigt einen Flur, der andere einen Steinbogen im Wald. In beiden hat das Modell Tür, Ort und Kamerabewegung selbst gewählt.

**Der geführte Prompt lieferte zweimal dieselbe Szene.** Beide Clips halten die Kamera still, zeigen die Hand am Schlüssel einer alten Tür und lassen hinter dem Milchglas eine warme Lampe angehen, nachdem die Hand begonnen hat, den Schlüssel zu bewegen.

**Nicht alles hat geklappt.** In beiden geführten Clips wechselt der Schlüssel die Farbe, von dunkel zu Messing und zurück, und man sieht nicht deutlich, dass er einmal gedreht wird. Außerdem bewegt sich die Hand zu früh. Nach der Regel des Skills würde der nächste Lauf eine Sache ändern: Schlüssel und Drehung genauer beschreiben oder zuerst ein Standbild vom „Davor“ machen.

Zwei Videos pro Prompt mit einem Modell sind ein kleiner Test. Er zeigt, was man erwarten kann, ist aber kein gemessenes Ergebnis. Jeder Clip kostete 16 Credits.

## Selbst ausprobieren

Hol dir den Skill auf [GitHub](https://github.com/Nagacash/naga-films-shot-director) oder füge seinen Text in einen beliebigen Chat-Assistenten ein. Dann machst du deinen Shot [im Studio](/signup) oder [direkt aus Claude](/blog/en/naga-films-mcp) (Artikel auf Englisch).
