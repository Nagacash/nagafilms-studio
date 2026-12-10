---
title: "Mantener al mismo personaje en todos los planos de una película con IA"
description: "Elige al personaje antes de rodar: imagen canon, vistas de frente, perfil y espalda, bloque de identidad fijo y una imagen de prueba. Luego cambia una sola cosa a la vez y compara con la imagen canon."
date: 2026-12-08
locale: es
slug: personaje-coherente-cine-ia
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Hoja de personaje: la misma mujer con chaqueta amarilla de frente, de tres cuartos, de perfil y caminando, con la misma cara y la misma ropa en cada pose"
tags: [personaje coherente, cine con IA, imágenes de referencia, flujo de trabajo]
translationKey: consistent-character
---

Ninguna herramienta de IA actual garantiza la misma cara en cada fotograma. Todos los modelos son probabilísticos. Lo que separa una película que se sostiene de una que se desmorona es que el personaje se fijó antes del primer plano y que después se cambió una sola cosa a la vez. El método de abajo sigue la [Character & Continuity Bible](https://github.com/Nagacash/character-continuity-skill), una guía abierta (CC-BY-4.0).

Primero, dos principios. **La coherencia es un método de trabajo, no un ajuste.** Y **la constancia vale más que la perfección**: una cara algo imperfecta que nunca cambia pasa; una cara mejor que cambia de un plano a otro, no.

## 1. Haz el casting antes de rodar

Crea cuatro elementos por personaje antes de que exista ningún plano.

- **La imagen canon.** Una imagen maestra aprobada: de frente, expresión neutra, boca cerrada, mirada a cámara, luz suave y pareja, fondo limpio, cabeza y hombros. Una vez aprobada, no se vuelve a generar nunca. Todo lo demás parte de ella.
- **El juego de vistas.** Una imagen por ángulo: frente, tres cuartos izquierdo y derecho, perfil izquierdo y derecho, espalda. Genera cada una *a partir* de la imagen canon. No juntes los ángulos en una única hoja compuesta para usarla de referencia, porque los paneles se contaminan entre sí. (Nuestra imagen de portada es una hoja así, hecha para ilustrar la idea, no para volver a usarla como referencia.)
- **Láminas de detalle.** Primeros planos de las pequeñas marcas de identidad que se reinventan en plano general: cicatrices, tatuajes, joyas, la línea del pelo, detalles del vestuario.
- **El bloque de identidad fijo.** Una descripción corta en texto, pegada palabra por palabra en todos los prompts. Termínala indicando qué está fijo y qué es libre, para que el modelo sepa dónde puede improvisar.

Para un personaje inventado, genera entre 10 y 20 candidatos y elige por singularidad, no por belleza. Según el autor de la guía, las caras con un rasgo propio (cejas marcadas, una nariz rota) parecen aguantar mejor que un promedio bonito. Lo presenta como experiencia de práctica, no como medición, así que pruébalo con tu propio material.

## 2. Prueba antes de producir

Genera una imagen de prueba con la luz y el objetivo reales de la película. Una cara que aguanta con luz neutra de estudio puede deshacerse con una luz lateral dura a 85 mm. Es el paso que más se salta y el que más daño causa.

## 3. Aprueba una imagen de partida para cada plano

La imagen de partida es la imagen fija desde la que se anima. Constrúyela con la imagen canon más una referencia del entorno y resuelve ahí el encuadre, la colocación y la luz, todavía en fijo. Rechazar una imagen cuesta una generación. Rechazar un plano animado cuesta la generación, el tiempo de revisión y a menudo los planos que ya habías ajustado a él.

## 4. Usa un bloque de escena fijo

Describe cada plano con los mismos campos en el mismo orden: lugar y hora, luz, paleta, objetivo, encuadre, acción, cámara. Solo cambian los valores. El orden fijo evita que se te olvide una indicación, y en las indicaciones olvidadas es donde se cuelan los valores por defecto.

## 5. Compara con la imagen canon, no con el plano anterior

Encadenar clips mantiene cerca los planos contiguos, pero cada eslabón hereda el error del anterior. Cada 8 o 10 planos aceptados, ponlos en una hoja de contactos junto a la imagen canon y compara. Si solo fallan unos pocos fotogramas, repara esa ventana y deja el resto. Los planos generales, las siluetas y la nuca esconden los puntos débiles: reserva los primeros planos para los momentos que importan.

## El límite

El texto solo es la palanca más débil. En la prueba de la propia guía, tres prompts solo de texto para la misma mujer dieron tres personas distintas. Combina el bloque de identidad con imágenes de referencia y mantén expectativas realistas: cuenta con rehacer algunos planos.
