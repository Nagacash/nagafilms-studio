---
title: "Character Continuity: una skill gratuita para mantener la misma cara en todos los planos"
description: "Una agent skill abierta de Naga Films contra la deriva de personajes: casting, diagnóstico, hoja de continuidad y script de auditoría. Con la prueba A/B y sus límites."
date: 2026-12-31
locale: es
slug: skill-continuidad-de-personaje
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Hoja de personaje de una mujer con chaqueta amarilla de frente, en tres cuartos, de perfil y caminando"
tags: [personaje coherente, agent skills, cine con IA, continuidad]
translationKey: character-continuity-skill
---

Generas el plano 1 y tu personaje se ve genial. En el plano 7 la nariz es más recta y la cicatriz ha desaparecido. Eso es la deriva de personaje, y hemos publicado una skill para ello: [character-continuity-skill en GitHub](https://github.com/Nagacash/character-continuity-skill). Es Markdown sencillo que un agente puede seguir, o que puedes leer tú.

## Qué incluye

- **Casting:** una imagen canónica aprobada, un juego de vistas y planos de detalle antes del primer plano.
- **Bloques de prompt:** un texto de identidad fijo que pegas palabra por palabra en cada prompt.
- **Diagnóstico de deriva:** siete causas con nombre, cada una con su solución.
- **Hoja de continuidad:** vestuario, atrezo, marcas y dirección en pantalla por plano.
- **Reparar o regenerar:** cómo decidir qué hacer con un plano dañado.
- **Auditoría de deriva:** un script que coloca tus planos junto a la imagen canónica.

## La prueba

El mismo personaje, los mismos tres momentos, el mismo modelo de imagen (Gemini 3.1 Flash Image). Solo cambió el método. La fila de arriba vuelve a describir al personaje con texto cada vez. La de abajo aporta la imagen canónica aprobada y el bloque de identidad fijo.

![Arriba tres mujeres distintas a partir de texto, abajo la misma mujer con la skill](https://pub.hyperagent.com/api/published/pbf01KZNS7KP6_A2FQ4CV5P2ED64CW/comparison.jpg)

Es una sola prueba con un personaje y un modelo, no un benchmark. La fila de abajo tampoco es perfecta: el primer plano salió más abierto de lo pedido.

## Lo que no hace

No te dará fotogramas idénticos. Reduce la frecuencia con la que una cara se desvía y te ayuda a detectarlo. Funciona mejor con una herramienta que acepte una imagen como entrada. Solo con texto a vídeo pierdes la imagen canónica, que es la parte más fuerte.

## Instalación

`git clone https://github.com/Nagacash/character-continuity-skill`

Copia la carpeta `skills/character-continuity` en `~/.claude/skills/` y pregunta: «La cara de mi personaje cambió entre el plano 4 y el 9. ¿Qué ha fallado?»

## Sigue leyendo

- [El método, paso a paso](/blog/es/personaje-coherente-cine-ia)
- [Shot Director: mejores prompts para un solo plano](/blog/es/skill-prompts-de-video)
