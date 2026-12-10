---
title: "Dieselbe Figur in jedem Shot: konsistente Charaktere im KI-Film"
description: "Die Figur vor dem Dreh festlegen: Canon-Frame, Turnaround-Bilder, fester Identitätsblock und ein Teststill. Danach nur eine Sache auf einmal ändern und gegen den Canon prüfen."
date: 2026-12-08
locale: de
slug: gleiche-figur-in-jedem-shot
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Charakterbogen: dieselbe Frau in gelber Jacke von vorn, im Dreiviertelprofil, im Profil und im Gehen, in jeder Pose gleiches Gesicht und Outfit"
tags: [konsistente Figur, KI-Film, Referenzbilder, Workflow]
translationKey: consistent-character
---

Kein aktuelles KI-Werkzeug garantiert in jedem Bild dasselbe Gesicht. Jedes Modell arbeitet mit Wahrscheinlichkeiten. Ob ein Film zusammenhält, entscheidet sich daran, ob die Figur vor dem ersten Shot festgelegt wurde und ob du danach immer nur eine Sache auf einmal geändert hast. Die folgende Methode folgt der offenen [Character & Continuity Bible](https://github.com/Nagacash/character-continuity-skill) (CC-BY-4.0).

Zwei Grundsätze vorweg. **Konsistenz ist ein Arbeitsablauf, keine Einstellung.** Und **Gleichbleiben schlägt Perfektion**: Ein leicht unperfektes Gesicht, das sich nie ändert, geht durch. Ein schöneres Gesicht, das von Shot zu Shot wechselt, nicht.

## 1. Erst casten, dann drehen

Erzeuge pro Figur vier Bausteine, bevor es irgendeinen Shot gibt.

- **Der Canon-Frame.** Ein freigegebenes Hauptbild: frontal, neutraler Ausdruck, Mund geschlossen, Blick in die Kamera, weiches gleichmäßiges Licht, ruhiger Hintergrund, Kopf und Schultern. Ist es freigegeben, wird es nie neu generiert. Alles andere leitet sich davon ab.
- **Das Turnaround-Set.** Ein Bild pro Blickwinkel: vorn, Dreiviertel links und rechts, Profil links und rechts, hinten. Erzeuge jedes davon *aus* dem Canon-Frame. Führe die Winkel nicht zu einem Sammelbogen zusammen, den du als Generierungsreferenz benutzt, denn die Felder laufen ineinander. (Unser Titelbild ist ein solcher Bogen, gemacht, um die Idee zu zeigen, nicht um als Referenz zurückgefüttert zu werden.)
- **Detailtafeln.** Nahaufnahmen kleiner Erkennungsmerkmale, die in der Totale gern neu erfunden werden: Narben, Tattoos, Schmuck, Haaransatz, typische Kostümdetails.
- **Der feste Identitätsblock.** Eine kurze Textbeschreibung, die wortgleich in jeden Prompt kopiert wird. Beende sie mit einer Angabe, was feststeht und was frei ist, damit das Modell weiß, wo es improvisieren darf.

Bei einer erfundenen Figur erzeugst du 10 bis 20 Kandidaten und wählst nach Unverwechselbarkeit, nicht nach Schönheit. Laut Autor des Leitfadens halten Gesichter mit einem besonderen Merkmal (kräftige Brauen, eine gebrochene Nase) offenbar besser als ein hübscher Durchschnitt. Er markiert das als Praxiserfahrung, nicht als Messung – teste es an deinem eigenen Material.

## 2. Testen vor der Produktion

Erzeuge ein Teststill mit dem echten Licht und Objektiv des Films. Ein Gesicht, das im neutralen Studiolicht hält, kann unter hartem Seitenlicht bei 85 mm zerfallen. Dieser Schritt wird am häufigsten übersprungen und verursacht die meisten Schäden.

## 3. Für jeden Shot einen Setup-Frame freigeben

Der Setup-Frame ist das Standbild, aus dem animiert wird. Baue ihn aus dem Canon-Frame plus einer Umgebungsreferenz und kläre Bildausschnitt, Blocking und Licht dort, als Standbild. Ein verworfenes Standbild kostet eine Generierung. Ein verworfener animierter Shot kostet die Generierung, die Prüfzeit und oft die Shots, die du daran angepasst hast.

## 4. Einen festen Szenenblock führen

Beschreibe jeden Shot mit denselben Feldern in derselben Reihenfolge: Ort und Zeit, Licht, Farbpalette, Objektiv, Bildausschnitt, Handlung, Kamera. Nur die Werte ändern sich. Die feste Reihenfolge verhindert, dass du eine Angabe vergisst, und vergessene Angaben sind die Stelle, an der Standardwerte einsickern.

## 5. Gegen den Canon prüfen, nicht gegen den letzten Shot

Aneinandergekettete Clips halten benachbarte Shots eng beieinander, aber jedes Glied erbt den Fehler des vorigen. Lege alle 8 bis 10 abgenommenen Shots auf einem Kontaktbogen neben den Canon-Frame und vergleiche. Fallen nur wenige Bilder aus, repariere genau dieses Fenster und lass den Rest. Totalen, Silhouetten und der Hinterkopf verstecken Schwachstellen, spar dir die Nahaufnahmen für die Momente, auf die es ankommt.

## Die Grenze

Text allein ist der schwächste Hebel. Im eigenen Test des Leitfadens ergaben drei reine Textprompts für dieselbe Frau drei verschiedene Personen. Kombiniere den Identitätsblock mit Referenzbildern und bleib realistisch: Rechne damit, einige Shots neu zu machen.
