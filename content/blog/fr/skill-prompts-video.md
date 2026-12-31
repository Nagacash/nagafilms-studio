---
title: "Un plan, un changement : un skill gratuit pour de meilleurs prompts vidéo"
description: "Naga Films Shot Director est un petit skill ouvert qui transforme une idée vague en prompt vidéo clair. Son fonctionnement, avec un test comparatif."
date: 2026-12-31
locale: fr
slug: skill-prompts-video
cover: /assets/blog/shot-director-cover.jpg
coverAlt: "Une main sur la clé d’une vieille porte, une lampe chaude allumée derrière le verre dépoli"
tags: [prompting, génération vidéo, agent skills, film IA]
translationKey: shot-director-skill
---

« A cool cinematic video of a mysterious door » ne donne aucune cible à un modèle vidéo, et rien à vérifier pour vous. Nous avons écrit un petit skill pour cela. Il est gratuit et ouvert : [naga-films-shot-director sur GitHub](https://github.com/Nagacash/naga-films-shot-director).

## Comment ça marche

1. **Trouver le plan.** Un seul moment visible. Plusieurs actions font plusieurs plans.
2. **Poser trois temps.** L’image immobile avant, le seul changement, et ce qui diffère après.
3. **Cadrer.** Une valeur de plan, un angle, un mouvement de caméra au maximum, une source de lumière nommée.
4. **Écrire le prompt** dans cet ordre.
5. **Faire d’abord une image fixe** quand le sujet doit être juste.
6. **Vérifier, puis changer une seule chose.**

## Le test

Nous avons lancé la même idée de deux façons sur Seedance Pro Fast, 5 secondes en 480p, deux vidéos à chaque fois. Les prompts sont en anglais, tels que nous les avons saisis.

**Prompt vague :**

> A cool cinematic video of a mysterious door.

![Première vidéo du prompt vague](/assets/blog/shot-director-vague-1.mp4)

![Deuxième vidéo du prompt vague](/assets/blog/shot-director-vague-2.mp4)

**Prompt dirigé :**

> Locked-off close shot. A brass key in an old wooden door, night, narrow hallway. The hand on the key holds still, then turns it once. A warm lamp behind the frosted glass comes on. Cool blue hallway light, warm light from the glass. 35 mm film look.

![Première vidéo du prompt dirigé](/assets/blog/shot-director-directed-1.mp4)

![Deuxième vidéo du prompt dirigé](/assets/blog/shot-director-directed-2.mp4)

## Ce que nous avons vu

**Le prompt vague a donné de beaux clips qui n’ont presque rien en commun.** L’un montre un couloir, l’autre une arche de pierre en forêt. Dans les deux, le modèle a choisi seul la porte, le lieu et le mouvement de caméra.

**Le prompt dirigé a donné deux fois la même scène.** Les deux clips gardent la caméra fixe, montrent la main à la clé sur une vieille porte et allument une lampe chaude derrière le verre dépoli une fois que la main manipule la clé.

**Tout n’a pas réussi.** Dans les deux clips dirigés, la clé change de couleur, du sombre au laiton puis retour, et on ne la voit pas clairement tourner une fois. La main bouge aussi trop tôt. Selon la règle du skill, l’essai suivant changerait une seule chose : décrire la clé et la rotation plus précisément, ou faire d’abord une image fixe de l’« avant ».

Deux vidéos par prompt sur un seul modèle, c’est un petit test. Il montre à quoi s’attendre, ce n’est pas un résultat mesuré. Chaque clip a coûté 16 crédits.

## Essayez

Récupérez le skill sur [GitHub](https://github.com/Nagacash/naga-films-shot-director), ou collez son texte dans n’importe quel assistant. Faites ensuite votre plan [dans le studio](/signup) ou [depuis Claude](/blog/en/naga-films-mcp) (article en anglais).
