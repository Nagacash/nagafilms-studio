---
title: "Um plano, uma mudança: uma skill gratuita para melhores prompts de vídeo"
description: "O Naga Films Shot Director é uma pequena skill aberta que transforma uma ideia vaga num prompt de vídeo claro. Como funciona, com um teste comparativo."
date: 2026-12-31
locale: pt
slug: skill-prompts-de-video
cover: /assets/blog/shot-director-cover.jpg
coverAlt: "Uma mão na chave de uma porta antiga, com um candeeiro quente atrás do vidro fosco"
tags: [prompting, geração de vídeo, agent skills, cinema com IA]
translationKey: shot-director-skill
---

«A cool cinematic video of a mysterious door» não dá a um modelo de vídeo nada a que apontar, nem a si nada para verificar. Escrevemos uma pequena skill para isso. É gratuita e aberta: [naga-films-shot-director no GitHub](https://github.com/Nagacash/naga-films-shot-director).

## Como funciona

1. **Encontrar o plano.** Um só momento visível. Várias ações são vários planos.
2. **Marcar três tempos.** A imagem parada antes, a única mudança e o que fica diferente depois.
3. **Enquadrar.** Uma escala de plano, um ângulo, no máximo um movimento de câmara e uma fonte de luz com nome.
4. **Escrever o prompt** por essa ordem.
5. **Fazer primeiro uma imagem fixa** quando o sujeito tem de ficar certo.
6. **Verificar e mudar uma só coisa.**

## O teste

Corremos a mesma ideia de duas formas no Seedance Pro Fast, 5 segundos a 480p, dois vídeos cada. Os prompts estão em inglês, tal como os escrevemos.

**Prompt vago:**

> A cool cinematic video of a mysterious door.

![Primeiro vídeo do prompt vago](/assets/blog/shot-director-vague-1.mp4)

![Segundo vídeo do prompt vago](/assets/blog/shot-director-vague-2.mp4)

**Prompt dirigido:**

> Locked-off close shot. A brass key in an old wooden door, night, narrow hallway. The hand on the key holds still, then turns it once. A warm lamp behind the frosted glass comes on. Cool blue hallway light, warm light from the glass. 35 mm film look.

![Primeiro vídeo do prompt dirigido](/assets/blog/shot-director-directed-1.mp4)

![Segundo vídeo do prompt dirigido](/assets/blog/shot-director-directed-2.mp4)

## O que vimos

**O prompt vago deu clipes bonitos que pouco têm a ver um com o outro.** Um é um corredor, o outro um arco de pedra numa floresta. Em ambos, o modelo escolheu sozinho a porta, o local e o movimento de câmara.

**O prompt dirigido deu a mesma cena duas vezes.** Os dois clipes mantêm a câmara parada, mostram a mão na chave de uma porta antiga e acendem um candeeiro quente atrás do vidro depois de a mão começar a mexer na chave.

**Nem tudo correu bem.** Nos dois clipes dirigidos a chave muda de cor, de escuro para latão e de volta, e não se vê claramente que roda uma vez. A mão também se mexe cedo demais. Pela regra da própria skill, a tentativa seguinte mudaria uma só coisa: descrever a chave e a rotação com mais precisão, ou fazer primeiro uma imagem fixa do «antes».

Dois vídeos por prompt num único modelo é um teste pequeno. Mostra o que esperar, não é um resultado medido. Cada clipe custou 16 créditos.

## Experimente

Obtenha a skill no [GitHub](https://github.com/Nagacash/naga-films-shot-director) ou cole o texto em qualquer assistente. Depois faça o seu plano [no estúdio](/signup) ou [a partir do Claude](/blog/en/naga-films-mcp) (artigo em inglês).
