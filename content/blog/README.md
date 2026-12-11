# Blog content

Posts are Markdown files: `content/blog/<locale>/<slug>.md` (locales: de, en, fr, pt, es). The file name must equal the `slug`.

```
---
title: "Post title"
description: "One or two sentences for search results and social cards."
date: 2026-12-10
locale: en
slug: my-post
cover: /assets/blog/my-cover.jpg
coverAlt: "What the cover shows"
tags: [tag one, tag two]
translationKey: my-post
---

Body in Markdown: ## headings, lists, **bold**, [links](https://example.com), images.
```

- `translationKey` is shared by all translations of one post. It drives the `hreflang` links and the language switcher.
- Optional: `updated: YYYY-MM-DD` (sets `dateModified`).
- Put cover images under `public/assets/blog/`.
- New posts appear in the blog index, the landing page and `/sitemap.xml` automatically. The build fails if a required field is missing.
