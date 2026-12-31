---
title: "Character Continuity: a free skill that keeps one face across your shots"
description: "An open agent skill from Naga Films for character drift: casting, drift diagnosis, continuity sheets and an audit script. With the A/B test and its limits."
date: 2026-12-31
locale: en
slug: character-continuity-skill
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Character sheet of one woman in a yellow jacket shown front, three-quarter, profile and walking"
tags: [consistent character, agent skills, AI film, continuity]
translationKey: character-continuity-skill
---

You generate shot 1 and your character looks great. By shot 7 the nose is straighter and the scar is gone. That is character drift, and we published a skill for it: [character-continuity-skill on GitHub](https://github.com/Nagacash/character-continuity-skill). It is plain Markdown that an agent can follow, or that you can read yourself.

## What is in it

- **Casting:** one approved canon frame, a turnaround set and detail plates before any shot.
- **Prompt blocks:** a locked identity text you paste word for word into every prompt.
- **Drift diagnosis:** seven named causes, each with a fix.
- **Continuity sheet:** wardrobe, props, marks and screen direction per shot.
- **Repair or regenerate:** how to decide what to do with a damaged shot.
- **Drift audit:** a script that lines your shots up beside the canon frame.

## The test

Same character, same three story beats, same image model (Gemini 3.1 Flash Image). Only the method changed. The top row re-describes the character in text each time. The bottom row supplies the approved canon frame and the locked identity block.

![Top row: three different women from text prompts. Bottom row: the same woman using the skill](https://pub.hyperagent.com/api/published/pbf01KZNS7KP6_A2FQ4CV5P2ED64CW/comparison.jpg)

This is one test with one character on one model, not a benchmark. The bottom row is not perfect either: the close-up came out looser than asked.

## What it cannot do

It will not give you frame-identical output. It lowers how often a face drifts and helps you catch it. It also works best with a tool that accepts an image as input. With text-to-video only, you lose the canon frame, which is the strongest part.

## Install it

`git clone https://github.com/Nagacash/character-continuity-skill`

Copy the folder `skills/character-continuity` into `~/.claude/skills/`, then ask: "My character's face changed between shot 4 and shot 9. What went wrong?"

## Read next

- [The method, step by step](/blog/en/consistent-characters-ai-film)
- [Shot director: better prompts for a single shot](/blog/en/shot-director-skill)
