---
title: "Character Continuity: uma skill gratuita para manter o mesmo rosto em todos os planos"
description: "Uma agent skill aberta da Naga Films contra a deriva de personagens: casting, diagnóstico, folha de continuidade e script de auditoria. Com o teste A/B e os seus limites."
date: 2026-12-31
locale: pt
slug: skill-continuidade-de-personagem
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Folha de personagem de uma mulher de casaco amarelo de frente, a três quartos, de perfil e a andar"
tags: [personagem consistente, agent skills, cinema com IA, continuidade]
translationKey: character-continuity-skill
---

Gera o plano 1 e a sua personagem fica ótima. No plano 7 o nariz está mais direito e a cicatriz desapareceu. Isso é a deriva de personagem, e publicámos uma skill para a combater: [character-continuity-skill no GitHub](https://github.com/Nagacash/character-continuity-skill). É Markdown simples que um agente pode seguir, ou que pode ler.

## O que inclui

- **Casting:** uma imagem canónica aprovada, um conjunto de vistas e planos de detalhe antes do primeiro plano.
- **Blocos de prompt:** um texto de identidade fixo que cola palavra por palavra em cada prompt.
- **Diagnóstico de deriva:** sete causas com nome, cada uma com a sua solução.
- **Folha de continuidade:** guarda-roupa, adereços, marcas e direção no ecrã por plano.
- **Reparar ou regenerar:** como decidir o que fazer a um plano danificado.
- **Auditoria de deriva:** um script que alinha os seus planos ao lado da imagem canónica.

## O teste

A mesma personagem, os mesmos três momentos, o mesmo modelo de imagem (Gemini 3.1 Flash Image). Só mudou o método. A fila de cima volta a descrever a personagem em texto de cada vez. A de baixo fornece a imagem canónica aprovada e o bloco de identidade fixo.

![Em cima três mulheres diferentes a partir de texto, em baixo a mesma mulher com a skill](https://pub.hyperagent.com/api/published/pbf01KZNS7KP6_A2FQ4CV5P2ED64CW/comparison.jpg)

É um só teste com uma personagem e um modelo, não um benchmark. A fila de baixo também não é perfeita: o grande plano saiu mais aberto do que o pedido.

## O que não faz

Não lhe dá imagens idênticas. Reduz a frequência com que um rosto se desvia e ajuda a detetá-lo. Funciona melhor com uma ferramenta que aceite uma imagem como entrada. Só com texto para vídeo perde a imagem canónica, que é a parte mais forte.

## Instalação

`git clone https://github.com/Nagacash/character-continuity-skill`

Copie a pasta `skills/character-continuity` para `~/.claude/skills/` e pergunte: «O rosto da minha personagem mudou entre o plano 4 e o 9. O que correu mal?»

## Continue a ler

- [O método, passo a passo](/blog/pt/personagem-consistente-filme-ia)
- [Shot Director: melhores prompts para um único plano](/blog/pt/skill-prompts-de-video)
