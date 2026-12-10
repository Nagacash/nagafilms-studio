---
title: "Garder le même personnage dans chaque plan d’un film IA"
description: "Choisir le personnage avant de tourner : image canon, vues de face, de profil et de dos, bloc d’identité verrouillé et image test. Puis ne changer qu’une chose à la fois et contrôler par rapport à l’image canon."
date: 2026-12-08
locale: fr
slug: personnage-coherent-film-ia
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Fiche personnage : la même femme en veste jaune de face, de trois quarts, de profil et en marche, même visage et même tenue dans chaque pose"
tags: [personnage cohérent, film IA, images de référence, méthode]
translationKey: consistent-character
---

Aucun outil d’IA actuel ne garantit le même visage sur chaque image. Tous les modèles sont probabilistes. Ce qui distingue un film cohérent d’un film qui part en vrille, c’est que le personnage a été verrouillé avant le premier plan, puis que vous n’avez changé qu’une chose à la fois. La méthode ci-dessous suit la [Character & Continuity Bible](https://github.com/Nagacash/character-continuity-skill), un guide ouvert (CC-BY-4.0).

Deux principes d’abord. **La cohérence est une méthode de travail, pas un réglage.** Et **la constance vaut mieux que la perfection** : un visage un peu imparfait qui ne change jamais passe, un plus beau visage qui varie d’un plan à l’autre ne passe pas.

## 1. Choisir le casting avant de tourner

Créez quatre éléments par personnage avant qu’aucun plan n’existe.

- **L’image canon.** Une image maîtresse validée : de face, expression neutre, bouche fermée, regard caméra, lumière douce et uniforme, fond propre, tête et épaules. Une fois validée, on ne la régénère jamais. Tout le reste en descend.
- **Le jeu de vues.** Une image par angle : face, trois quarts gauche et droit, profil gauche et droit, dos. Générez chacune *à partir* de l’image canon. Ne réunissez pas les angles en une seule planche composite pour servir de référence, car les cases déteignent les unes sur les autres. (Notre image de couverture est une planche de ce type, faite pour illustrer l’idée, pas pour être réinjectée.)
- **Les planches de détails.** Des gros plans des petits signes d’identité qui se font réinventer en plan large : cicatrices, tatouages, bijoux, naissance des cheveux, détails de costume.
- **Le bloc d’identité verrouillé.** Une courte description texte, collée mot pour mot dans chaque prompt. Terminez-la en précisant ce qui est verrouillé et ce qui est libre, pour que le modèle sache où il peut improviser.

Pour un personnage inventé, générez 10 à 20 candidats et jugez la singularité, pas la beauté. Selon l’auteur du guide, les visages avec un trait particulier (sourcils épais, nez cassé) semblent mieux tenir qu’une jolie moyenne. Il le présente comme une expérience de praticien, pas comme une mesure : testez-le sur votre propre matériel.

## 2. Tester avant la production

Générez une image test avec l’éclairage et l’objectif réels du film. Un visage qui tient sous une lumière de studio neutre peut se défaire sous une lumière latérale dure à 85 mm. C’est l’étape la plus souvent sautée et celle qui cause le plus de dégâts.

## 3. Valider une image de départ pour chaque plan

L’image de départ est celle qu’on anime. Construisez-la à partir de l’image canon et d’une référence de décor, et réglez cadre, placement et lumière à ce stade, en image fixe. Rejeter une image fixe coûte une génération. Rejeter un plan animé coûte la génération, le temps de revue et souvent les plans que vous aviez calés dessus.

## 4. Garder un bloc de scène fixe

Décrivez chaque plan avec les mêmes champs dans le même ordre : lieu et moment, lumière, palette, objectif, cadre, action, caméra. Seules les valeurs changent. L’ordre fixe évite d’oublier une consigne, et c’est là que les réglages par défaut s’infiltrent.

## 5. Contrôler par rapport à l’image canon, pas au plan précédent

Enchaîner les clips garde les plans voisins proches, mais chaque maillon hérite de l’erreur du précédent. Tous les 8 à 10 plans acceptés, réunissez-les sur une planche-contact à côté de l’image canon et comparez. Si seules quelques images échouent, réparez cette fenêtre et laissez le reste. Les plans larges, les silhouettes et les nuques cachent les points faibles : gardez les gros plans pour les moments qui comptent.

## La limite

Le texte seul est le levier le plus faible. Dans le test du guide, trois prompts purement textuels pour la même femme ont donné trois personnes différentes. Combinez le bloc d’identité avec des images de référence et restez réaliste : prévoyez de refaire certains plans.
