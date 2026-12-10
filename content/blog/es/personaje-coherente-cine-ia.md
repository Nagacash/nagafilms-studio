---
title: "Mantener al mismo personaje en todos los planos de una película con IA"
description: "Una línea de descripción, imágenes de referencia, estados inicial y final fijos y una prueba corta: los hábitos que evitan que el rostro y la ropa cambien entre planos."
date: 2026-12-08
locale: es
slug: personaje-coherente-cine-ia
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Hoja de personaje: la misma mujer con chaqueta amarilla de frente, de tres cuartos, de perfil y caminando, con la misma cara y la misma ropa en cada pose"
tags: [personaje coherente, cine con IA, imágenes de referencia, flujo de trabajo]
translationKey: consistent-character
---

La señal más rápida de una película con IA: la protagonista cambia de cara, de pelo o de chaqueta de un corte al siguiente. No se puede evitar del todo, pero unos pocos hábitos lo mantienen tan pequeño que nadie lo nota.

## Describe al personaje una sola vez

Antes de generar nada, escribe una línea que describa al personaje y reutilízala palabra por palabra. Sé físico y concreto: rango de edad, pelo, ropa, un accesorio. «Mujer de rizos naturales, pendientes dorados, chaqueta amarilla» funciona mejor que «mujer con estilo». Esa misma línea abre cada prompt de ese personaje.

## Enséñale la cara al modelo

Las palabras derivan, las imágenes anclan. Genera una imagen fija que te guste, guárdala y úsala como referencia en los planos siguientes. La conversión de imagen a vídeo parte justo de ese fotograma, así que el rostro y la ropa al inicio del clip son los que elegiste.

## Dale a cada plano un estado inicial y uno final

Decide dónde está el personaje, qué lleva puesto y hacia dónde mira en el primer y el último fotograma de un plano. El plano siguiente arranca desde el estado final del anterior. Mantén también la dirección en pantalla: si el personaje camina de izquierda a derecha, sigue haciéndolo a través del corte.

## Pide un solo movimiento

Un personaje que se gira, corre y habla en cinco segundos es al que se le deshace la cara. Da una acción a cada clip. El resto, en el plano siguiente.

## Haz primero una prueba corta

Antes de gastar créditos en toda la película, genera una prueba de 10 a 15 segundos. Revísala como un montador: ¿aguanta la ropa, están bien las manos, alguna figura de fondo parece de otra película? Anota los problemas en frases cortas y concretas.

## Corrige la deriva con un prompt dirigido

Cuando un personaje de fondo o un plano se sale del estilo, no regeneres todo. Escribe un prompt específico para ese plano, di exactamente qué está mal y vuelve a lanzar solo ese clip.

## Qué esperar

La coherencia es un hábito, no un interruptor. Con una línea de descripción, una imagen de referencia y un movimiento por clip, la mayoría de los planos encajarán. Cuenta con rehacer algunos y mira antes la estimación de créditos en el selector de modelos.
