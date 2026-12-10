---
title: "Manter a mesma personagem em todos os planos de um filme com IA"
description: "Escolher a personagem antes de filmar: imagem canónica, vistas de frente, perfil e costas, bloco de identidade fixo e uma imagem de teste. Depois mudar uma coisa de cada vez e comparar com a imagem canónica."
date: 2026-12-08
locale: pt
slug: personagem-consistente-filme-ia
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Ficha de personagem: a mesma mulher de casaco amarelo de frente, de três quartos, de perfil e a andar, com o mesmo rosto e a mesma roupa em cada pose"
tags: [personagem consistente, filme com IA, imagens de referência, fluxo de trabalho]
translationKey: consistent-character
---

Nenhuma ferramenta de IA atual garante o mesmo rosto em todas as imagens. Todos os modelos são probabilísticos. O que separa um filme coeso de um que se desfaz é a personagem ter sido fixada antes do primeiro plano, e depois ter-se mudado só uma coisa de cada vez. O método abaixo segue a [Character & Continuity Bible](https://github.com/Nagacash/character-continuity-skill), um guia aberto (CC-BY-4.0).

Primeiro, dois princípios. **A consistência é um método de trabalho, não uma definição.** E **a constância vale mais do que a perfeição**: um rosto ligeiramente imperfeito que nunca muda passa; um rosto melhor que muda de plano para plano não passa.

## 1. Escolher o elenco antes de filmar

Crie quatro elementos por personagem antes de existir qualquer plano.

- **A imagem canónica.** Uma imagem mestra aprovada: de frente, expressão neutra, boca fechada, olhar para a câmara, luz suave e uniforme, fundo limpo, cabeça e ombros. Depois de aprovada, nunca se volta a gerar. Tudo o resto parte dela.
- **O conjunto de vistas.** Uma imagem por ângulo: frente, três quartos esquerdo e direito, perfil esquerdo e direito, costas. Gere cada uma *a partir* da imagem canónica. Não junte os ângulos numa única folha composta para usar como referência, porque os painéis contaminam-se uns aos outros. (A nossa imagem de capa é uma folha dessas, feita para ilustrar a ideia, não para ser reutilizada como referência.)
- **Placas de pormenor.** Grandes planos de pequenas marcas de identidade que são reinventadas em plano geral: cicatrizes, tatuagens, joias, a linha do cabelo, pormenores do figurino.
- **O bloco de identidade fixo.** Uma descrição curta em texto, colada palavra por palavra em todos os prompts. Termine-a indicando o que está fixo e o que é livre, para o modelo saber onde pode improvisar.

Para uma personagem inventada, gere 10 a 20 candidatos e escolha pela singularidade, não pela beleza. Segundo o autor do guia, rostos com uma característica própria (sobrancelhas marcadas, nariz partido) parecem aguentar melhor do que uma média bonita. Ele apresenta isto como experiência de prática, não como medição, por isso teste com o seu material.

## 2. Testar antes de produzir

Gere uma imagem de teste com a luz e a objetiva reais do filme. Um rosto que se aguenta sob luz neutra de estúdio pode desfazer-se sob uma luz lateral dura a 85 mm. É o passo que mais se salta e o que causa mais estragos.

## 3. Aprovar uma imagem de partida para cada plano

A imagem de partida é a imagem parada que se anima. Construa-a a partir da imagem canónica mais uma referência do cenário e resolva aí o enquadramento, a posição e a luz, ainda em imagem parada. Rejeitar uma imagem custa uma geração. Rejeitar um plano animado custa a geração, o tempo de revisão e muitas vezes os planos que já ajustou a ele.

## 4. Manter um bloco de cena fixo

Descreva cada plano com os mesmos campos pela mesma ordem: local e hora, luz, paleta, objetiva, enquadramento, ação, câmara. Só os valores mudam. A ordem fixa impede que se esqueça uma indicação, e é nas indicações esquecidas que entram os valores por defeito.

## 5. Comparar com a imagem canónica, não com o plano anterior

Encadear clipes mantém os planos vizinhos próximos, mas cada elo herda o erro do anterior. De 8 em 8 ou de 10 em 10 planos aceites, ponha-os numa folha de contactos ao lado da imagem canónica e compare. Se só falham alguns fotogramas, repare essa janela e deixe o resto. Planos gerais, silhuetas e a nuca escondem os pontos fracos: guarde os grandes planos para os momentos que contam.

## O limite

O texto sozinho é a alavanca mais fraca. No teste do próprio guia, três prompts só de texto para a mesma mulher deram três pessoas diferentes. Combine o bloco de identidade com imagens de referência e mantenha expectativas realistas: conte refazer alguns planos.
