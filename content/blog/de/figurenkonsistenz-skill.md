---
title: "Character Continuity: ein freier Skill, der ein Gesicht über alle Shots hält"
description: "Ein offener Agent Skill von Naga Films gegen Figurendrift: Casting, Drift-Diagnose, Continuity-Blatt und ein Prüfskript. Mit A/B-Test und seinen Grenzen."
date: 2026-12-31
locale: de
slug: figurenkonsistenz-skill
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Charakterbogen einer Frau in gelber Jacke von vorn, im Dreiviertelprofil, im Profil und im Gehen"
tags: [konsistente Figur, Agent Skills, KI-Film, Continuity]
translationKey: character-continuity-skill
---

Du generierst Shot 1 und deine Figur sieht großartig aus. In Shot 7 ist die Nase gerader und die Narbe weg. Das ist Figurendrift, und dafür haben wir einen Skill veröffentlicht: [character-continuity-skill auf GitHub](https://github.com/Nagacash/character-continuity-skill). Er besteht aus reinem Markdown, dem ein Agent folgen kann oder den du selbst liest.

## Was drin ist

- **Casting:** ein freigegebener Canon-Frame, Turnaround-Bilder und Detailtafeln vor dem ersten Shot.
- **Prompt-Blöcke:** ein fester Identitätstext, den du wortgleich in jeden Prompt kopierst.
- **Drift-Diagnose:** sieben benannte Ursachen mit je einer Abhilfe.
- **Continuity-Blatt:** Kostüm, Requisiten, Merkmale und Blickrichtung pro Shot.
- **Reparieren oder neu generieren:** wie du über einen beschädigten Shot entscheidest.
- **Drift-Prüfung:** ein Skript, das deine Shots neben den Canon-Frame legt.

## Der Test

Dieselbe Figur, dieselben drei Story-Momente, dasselbe Bildmodell (Gemini 3.1 Flash Image). Nur die Methode wurde geändert. Die obere Reihe beschreibt die Figur jedes Mal neu in Worten. Die untere Reihe liefert den freigegebenen Canon-Frame und den festen Identitätsblock mit.

![Oben drei verschiedene Frauen aus Textprompts, unten mit dem Skill dieselbe Frau](https://pub.hyperagent.com/api/published/pbf01KZNS7KP6_A2FQ4CV5P2ED64CW/comparison.jpg)

Das ist ein Test mit einer Figur und einem Modell, kein Benchmark. Auch die untere Reihe ist nicht perfekt: Die Nahaufnahme wurde weiter als verlangt.

## Was er nicht kann

Bildgenaue Gleichheit liefert er nicht. Er senkt, wie oft ein Gesicht abdriftet, und hilft dir, es zu bemerken. Am besten funktioniert er mit einem Werkzeug, das ein Bild als Eingabe annimmt. Nur mit Text-zu-Video fehlt dir der Canon-Frame, und der ist der stärkste Teil.

## Installieren

`git clone https://github.com/Nagacash/character-continuity-skill`

Kopiere den Ordner `skills/character-continuity` nach `~/.claude/skills/` und frag dann: „Das Gesicht meiner Figur hat sich zwischen Shot 4 und Shot 9 verändert. Was ist passiert?“

## Weiterlesen

- [Die Methode Schritt für Schritt](/blog/de/gleiche-figur-in-jedem-shot)
- [Shot Director: bessere Prompts für einen einzelnen Shot](/blog/de/bessere-video-prompts-skill)
