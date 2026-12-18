---
title: "Generate from inside Claude: the Naga Films MCP server"
description: "Add the Naga Films MCP server to Claude and the studio's image and video models become tools in your chat. Here is how it works, how sign-in and credits work, and what it can and cannot do."
date: 2026-12-18
locale: en
slug: naga-films-mcp
cover: /assets/showcase/still-02.jpg
coverAlt: "A woman with dark hair and gold hoop earrings, lit by green neon through a rain-streaked window at night"
tags: [MCP, Claude, connector, Naga Films Studio, image generation, video generation]
translationKey: naga-films-mcp
---

Naga Films runs its own **Model Context Protocol (MCP) server**. Add it to Claude once and the studio's image and video models show up as tools in your chat. You ask for a shot in plain words, Claude checks the price, and you approve it before anything is generated.

The server address is:

`https://mcp.naga-films.com/mcp`

## Connect it

1. In Claude, open **Settings → Connectors → Add custom connector**.
2. Paste the server address above.
3. Claude opens the Naga sign-in. Sign in with your Naga account and approve the connection.

There is no API key to create. The connection uses your own account, wallet and spending rules, the same as the website.

## What Claude can do with it

The server exposes six tools:

- **list_models**: the models for a category (text-to-image, image-to-image, text-to-video, image-to-video, video-to-video, lipsync), with approximate credit prices.
- **check_credits**: your credit balance and today's spending limit for this connection.
- **estimate_cost**: the credit cost of one generation with one model. It is free to call.
- **generate_image**: starts an image generation.
- **generate_video**: starts a video generation.
- **get_task**: the status and result links of a generation that has been started.

## How a generation works

1. You describe the shot. Claude picks a model with `list_models`.
2. Claude calls `estimate_cost` and shows you the price.
3. You approve it. Only then does Claude call `generate_image` or `generate_video` with the confirmed price.
4. The tool returns a task ID. Claude uses `get_task` to check on it. Videos take minutes.

The price check is what keeps this safe. A generation cannot start without the confirmed credit amount, and the website re-checks the price before it runs. If the price has gone up in between, the generation is refused.

## Spending rules

- **No credits, no connection.** An empty wallet stops you from signing in.
- **Approval before spend.** Every generation needs the price you approved.
- **Per-generation ceiling.** One generation can cost at most 50 credits.
- **Daily cap.** Each connection has a daily spending limit, 100 credits by default. The lower of the gateway's cap and the account's cap applies.
- **Rate limits.** There are limits on requests per minute, generations per hour and simultaneous requests, so one connection cannot starve the others.
- **Failed jobs are refunded** to your daily total.

## What the server stores

The server does not keep your password, payment details or provider keys. Sign-in issues a short-lived access token, valid for one hour, and a refresh token, valid for 30 days. The server checks each request against the website, and it refuses requests when the wallet is empty.

Only you can see your generations through your connection.

## Who it is for

Anyone who already uses Claude and wants to try the studio's models without leaving the chat. For full film work, the [Naga Films Studio](/studio) still gives you storyboards, continuity tools and the editing workflow. The MCP server is the quick route from an idea to a still or a clip.

If you want to see how a film is put together from start to finish, read [how we make an AI short film](/blog/en/make-an-ai-short-film).
