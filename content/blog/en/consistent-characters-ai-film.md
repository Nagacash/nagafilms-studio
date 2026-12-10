---
title: "Keeping one character the same across every shot of an AI film"
description: "Cast the character before you shoot: a canon frame, turnaround images, a locked identity block and a test still. Then change one thing at a time and audit against the canon."
date: 2026-12-08
locale: en
slug: consistent-characters-ai-film
cover: /assets/blog/consistent-character-sheet.jpg
coverAlt: "Character sheet of one woman in a yellow jacket shown front, three-quarter, profile and walking, same face and outfit in every pose"
tags: [consistent character, AI film, reference images, workflow]
translationKey: consistent-character
---

No current AI tool guarantees the same face in every frame. Every model is probabilistic. What separates a film that holds together from one that doesn't is whether the character was locked down before the first shot, and whether you changed one thing at a time afterwards. The method below follows the open [Character & Continuity Bible](https://github.com/Nagacash/character-continuity-skill) (CC-BY-4.0).

Two principles come first. **Consistency is a workflow, not a setting.** And **invariance beats fidelity**: a slightly imperfect face that never changes passes, a better face that shifts between shots does not.

## 1. Cast before you shoot

Make four assets per character before any shot exists.

- **The canon frame.** One approved master image: front-facing, neutral expression, mouth closed, eyes to camera, soft even light, clean background, head and shoulders. Once approved, never regenerate it. Everything else descends from it.
- **The turnaround set.** One image per angle: front, three-quarter left and right, profile left and right, back. Generate each one *from* the canon frame. Do not merge the angles into one composite sheet as a generation reference, because the panels bleed into each other. (Our cover image is a composite, made to illustrate the idea, not to be fed back in.)
- **Detail plates.** Close-ups of small identity marks that get reinvented at full-body scale: scars, tattoos, jewellery, the hairline, signature costume details.
- **The locked identity block.** A short text description pasted word for word into every prompt. End it by stating what is locked and what is free, so the model knows where it may improvise.

For an invented character, generate 10 to 20 candidates and judge on distinctiveness, not beauty. The guide's author reports that faces with a specific feature (heavy brows, a broken nose) seem to hold better than a pretty average face. They flag this as practitioner experience, not a measurement, so test it on your own material.

## 2. Test before production

Generate one test still in the film's real lighting and lens. A face that holds in neutral studio light can fall apart under a hard side key at 85mm. This step gets skipped most often and causes most of the damage.

## 3. Approve a setup frame for every shot

The setup frame is the still you animate from. Build it from the canon frame plus an environment reference, and settle framing, blocking and light there, as a still. Rejecting a still costs one generation. Rejecting an animated shot costs the generation, the review time and often the shots you matched to it.

## 4. Keep a fixed scene block

Write each shot with the same fields in the same order: location and time, light, palette, lens, frame, action, camera. Only the values change. A fixed order stops you from dropping a specification, and dropped specifications are where defaults creep in.

## 5. Audit against the canon, not the last shot

Chaining clips keeps adjacent shots close, but each link inherits the previous error. Every 8 to 10 accepted shots, put them on a contact sheet next to the canon frame and compare. If only a few frames fail, repair that window and leave the rest. Wider shots, silhouettes and the back of a head hide weak spots, so save close-ups for the moments that matter.

## The ceiling

Text alone is the weakest lever. In the guide's own test, three text-only prompts for the same woman produced three different people. Combine the identity block with reference images, and keep your expectations realistic: expect to redo some shots.
