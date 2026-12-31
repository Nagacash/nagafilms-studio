---
title: "Un plano, un cambio: una skill gratuita para mejorar tus prompts de vídeo"
description: "Naga Films Shot Director es una pequeña skill abierta que convierte una idea vaga en un prompt de vídeo claro. Cómo funciona, con una prueba comparativa."
date: 2026-12-31
locale: es
slug: skill-prompts-de-video
cover: /assets/blog/shot-director-cover.jpg
coverAlt: "Una mano en la llave de una puerta antigua, con una lámpara cálida tras el cristal esmerilado"
tags: [prompting, generación de vídeo, agent skills, cine con IA]
translationKey: shot-director-skill
---

«A cool cinematic video of a mysterious door» no le da a un modelo de vídeo nada a lo que apuntar, ni a ti nada que comprobar. Hemos escrito una pequeña skill para eso. Es gratuita y abierta: [naga-films-shot-director en GitHub](https://github.com/Nagacash/naga-films-shot-director).

## Cómo funciona

1. **Encontrar el plano.** Un solo momento visible. Varias acciones son varios planos.
2. **Marcar tres tiempos.** La imagen quieta de antes, el único cambio y lo que queda distinto después.
3. **Encuadrar.** Un tamaño de plano, un ángulo, como máximo un movimiento de cámara y una fuente de luz con nombre.
4. **Escribir el prompt** en ese orden.
5. **Hacer primero una imagen fija** cuando el sujeto tiene que quedar bien.
6. **Revisar y cambiar una sola cosa.**

## La prueba

Lanzamos la misma idea de dos formas en Seedance Pro Fast, 5 segundos a 480p, dos vídeos cada una. Los prompts están en inglés, tal como los escribimos.

**Prompt vago:**

> A cool cinematic video of a mysterious door.

![Primer vídeo del prompt vago](/assets/blog/shot-director-vague-1.mp4)

![Segundo vídeo del prompt vago](/assets/blog/shot-director-vague-2.mp4)

**Prompt dirigido:**

> Locked-off close shot. A brass key in an old wooden door, night, narrow hallway. The hand on the key holds still, then turns it once. A warm lamp behind the frosted glass comes on. Cool blue hallway light, warm light from the glass. 35 mm film look.

![Primer vídeo del prompt dirigido](/assets/blog/shot-director-directed-1.mp4)

![Segundo vídeo del prompt dirigido](/assets/blog/shot-director-directed-2.mp4)

## Lo que vimos

**El prompt vago dio clips bonitos que apenas tienen que ver entre sí.** Uno es un pasillo y el otro un arco de piedra en un bosque. En ambos, el modelo eligió por su cuenta la puerta, el lugar y el movimiento de cámara.

**El prompt dirigido dio la misma escena dos veces.** Los dos clips mantienen la cámara quieta, muestran la mano en la llave de una puerta antigua y encienden una lámpara cálida tras el cristal cuando la mano empieza a manejar la llave.

**No todo salió bien.** En los dos clips dirigidos la llave cambia de color, de oscuro a latón y vuelta, y no se ve con claridad que gire una vez. La mano además se mueve antes de tiempo. Según la regla de la propia skill, el siguiente intento cambiaría una sola cosa: describir la llave y el giro con más precisión, o hacer primero una imagen fija del «antes».

Dos vídeos por prompt en un solo modelo es una prueba pequeña. Muestra qué esperar, no es un resultado medido. Cada clip costó 16 créditos.

## Pruébalo

Consigue la skill en [GitHub](https://github.com/Nagacash/naga-films-shot-director) o pega su texto en cualquier asistente. Luego haz tu plano [en el estudio](/signup) o [desde Claude](/blog/en/naga-films-mcp) (artículo en inglés).
