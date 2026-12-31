---
title: "One shot, one change: a free skill for better video prompts"
description: "Naga Films shot director is a small open skill that turns a rough idea into a clear video prompt. Here is how it works, with a side by side test."
date: 2026-12-31
locale: en
slug: shot-director-skill
cover: /assets/blog/shot-director-cover.jpg
coverAlt: "A hand at a key in an old door while a warm lamp glows behind frosted glass"
tags: [prompting, video generation, agent skills, AI film]
translationKey: shot-director-skill
---

"A cool cinematic video of a mysterious door" gives a video model nothing to aim at, and gives you nothing to check. We wrote a small skill that fixes that. It is free and open: [naga-films-shot-director on GitHub](https://github.com/Nagacash/naga-films-shot-director).

## How it works

1. **Find the shot.** One visible moment. Several actions become several shots.
2. **Block three beats.** The still picture before, the one change, and what is different after.
3. **Frame it.** One shot size, one angle, at most one camera move, a named light.
4. **Write the prompt** in that order.
5. **Make a still first** when the subject has to look right.
6. **Check, then change one thing.**

## The test

We ran the same idea two ways on Seedance Pro Fast, 5 seconds at 480p, two videos each.

**Vague prompt:**

> A cool cinematic video of a mysterious door.

![First video from the vague prompt](/assets/blog/shot-director-vague-1.mp4)

![Second video from the vague prompt](/assets/blog/shot-director-vague-2.mp4)

**Directed prompt:**

> Locked-off close shot. A brass key in an old wooden door, night, narrow hallway. The hand on the key holds still, then turns it once. A warm lamp behind the frosted glass comes on. Cool blue hallway light, warm light from the glass. 35 mm film look.

![First video from the directed prompt](/assets/blog/shot-director-directed-1.mp4)

![Second video from the directed prompt](/assets/blog/shot-director-directed-2.mp4)

## What we saw

**The vague prompt gave good-looking clips that had little to do with each other.** One is a corridor, the other a stone arch in a forest. In both the model chose the door, the place and the camera move by itself.

**The directed prompt gave the same scene twice.** Both clips keep the camera still, show the hand at the key in an old door, and light a warm lamp behind the frosted glass after the hand starts working the key.

**It did not get everything right.** In both directed clips the key changes colour, from dark to brass and back, and you cannot clearly see it turn once. The hand also moves before it should. By the skill's own rule, the next run would change one thing: describe the key and the turn more exactly, or make a still of the "before" picture first.

Two videos per prompt on one model is a small test. It shows what to expect, not a measured result. Each clip cost 16 credits.

## Try it

Get the skill from [GitHub](https://github.com/Nagacash/naga-films-shot-director), or paste its text into any chat assistant. Then make your shot in [the studio](/signup), or [from inside Claude](/blog/en/naga-films-mcp).
