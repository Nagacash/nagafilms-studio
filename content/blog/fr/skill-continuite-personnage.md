---
title: "Character Continuity : un skill gratuit pour garder le même visage d’un plan à l’autre"
description: "Un agent skill ouvert de Naga Films contre la dérive des personnages : casting, diagnostic, fiche de continuité et script d’audit. Avec le test A/B et ses limites."
date: 2026-12-31
locale: fr
slug: skill-continuite-personnage
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Planche d’une femme en veste jaune de face, de trois quarts, de profil et en marche"
tags: [personnage cohérent, agent skills, film IA, continuité]
translationKey: character-continuity-skill
---

Vous générez le plan 1 et votre personnage est superbe. Au plan 7, le nez est plus droit et la cicatrice a disparu. C’est la dérive du personnage, et nous avons publié un skill pour cela : [character-continuity-skill sur GitHub](https://github.com/Nagacash/character-continuity-skill). C’est du Markdown simple qu’un agent peut suivre, ou que vous pouvez lire vous-même.

## Ce qu’il contient

- **Casting :** une image canonique validée, un jeu de vues et des plans de détail avant le premier plan.
- **Blocs de prompt :** un texte d’identité verrouillé, collé mot pour mot dans chaque prompt.
- **Diagnostic de dérive :** sept causes nommées, chacune avec sa solution.
- **Fiche de continuité :** costume, accessoires, marques et direction à l’écran pour chaque plan.
- **Réparer ou régénérer :** comment décider pour un plan abîmé.
- **Audit de dérive :** un script qui aligne vos plans à côté de l’image canonique.

## Le test

Même personnage, mêmes trois moments, même modèle d’image (Gemini 3.1 Flash Image). Seule la méthode change. La rangée du haut redécrit le personnage en texte à chaque fois. La rangée du bas fournit l’image canonique validée et le bloc d’identité verrouillé.

![En haut trois femmes différentes à partir de texte, en bas la même femme avec le skill](https://pub.hyperagent.com/api/published/pbf01KZNS7KP6_A2FQ4CV5P2ED64CW/comparison.jpg)

C’est un seul test avec un personnage et un modèle, pas un benchmark. La rangée du bas n’est pas parfaite non plus : le gros plan est sorti plus large que demandé.

## Ce qu’il ne fait pas

Il ne donne pas une image identique au pixel près. Il réduit la fréquence des dérives et vous aide à les repérer. Il fonctionne mieux avec un outil qui accepte une image en entrée. En texte vers vidéo seul, vous perdez l’image canonique, qui est la partie la plus forte.

## Installation

`git clone https://github.com/Nagacash/character-continuity-skill`

Copiez le dossier `skills/character-continuity` dans `~/.claude/skills/`, puis demandez : « Le visage de mon personnage a changé entre le plan 4 et le plan 9. Que s’est-il passé ? »

## À lire ensuite

- [La méthode, étape par étape](/blog/fr/personnage-coherent-film-ia)
- [Shot Director : de meilleurs prompts pour un seul plan](/blog/fr/skill-prompts-video)
