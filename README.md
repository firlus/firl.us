# firl.us

Personal website built with Astro. German at `/`, English at `/en/`.

```sh
npm install
npm run dev      # http://localhost:4321, also shows drafts
npm run build    # type check + static site in dist/
```

## Blog

One Markdown file per post in `src/content/blog/de/` or `en/`. The file name is the URL.
The same file name in both folders makes a translation pair; a post in one language only is
listed in both, with a badge.

Own article:

```md
---
type: article
title: Title
date: 2026-12-21
summary: One or two sentences for the overview.
draft: true # optional, hides the post from the built site
---

Text in Markdown.
```

Link to another website (no page of its own):

```md
---
type: link
title: Headline of the article
date: 2026-12-21
summary: What it is about.
url: https://example.com/article
source: Name of the newspaper
---
```

### Travel: country, category, feed

Any post, article or link, can belong to one or more countries and then appears on their pages of the map:

```yaml
country: MD       # ISO code, two capital letters; several: [MD, RO]
category: report  # report = Reisebericht, tip = Empfehlung
feed: false       # optional: keep it out of the blog feed (default: true)
```

`feed: false` works for every post, with or without a country. The post keeps its own address.

## Map

Visited countries are listed in `src/travel.ts` as ISO codes. Countries with a post are added
automatically. An unknown code stops the build with a message.

World → continent → country: each step has its own address (`/map/europe/`, `/map/md/`). The shapes
are generated at build time from Natural Earth data in `src/worldmap.ts` (`COARSENESS`: how angular
the borders are, `GAP`: space between countries, `views`: section shown per continent). Crimea is
assigned to Ukraine there.

Unrecognised territories are defined in `src/territories.ts` with codes from the range ISO leaves for
private use: `XT` Transnistria, `XH` Abkhazia, `XO` South Ossetia, `XN` Northern Cyprus, `XS` Somaliland
(plus the common `XK` for Kosovo). They work like any other code in `src/travel.ts` and in `country:`.

Overseas territories with an ISO code (Guadeloupe `GP`, Gibraltar `GI`, ...) are places of their own,
see `overseas` in the same file. The counter on the map counts every visited country and territory.

## Other content

- CV: `src/content/cv/{de,en}.yaml`
- About: `src/content/about/{de,en}.md`. Currently switched off. To bring it back, rename `_about.astro` to `about.astro` in `src/pages` and `src/pages/en`, and add `['about', t.nav.about],` to `nav` in `src/layouts/Base.astro`.
- Legal notice and privacy policy: `src/content/legal/{de,en}/{impressum,datenschutz}.md`. Adding analytics, forms, embeds or another host or mail provider means updating the privacy policy.
- Name, landing page line, labels: `src/i18n.ts`

## Search engines and icons

- Titles and descriptions: `src/i18n.ts`. Structured data (person, website, breadcrumbs, articles): `src/seo.ts`.
- `src/pages/sitemap.xml.ts` lists every page with content. Countries without posts, continents, legal
  pages and the blog while it is empty are `noindex` and left out; that changes by itself with the first post.
- Icons: `scripts/icons.mjs`, run `npm run icons`. Preview for shared links: `public/og.jpg`, 1200 × 630.

## Photo and sky

`background.png` is the edited photo with a transparent sky. After changing it, run
`npm run photo`: this writes the monochrome copy without metadata to `src/assets/hero.png`, which
the site uses. Keep the 16:9 crop, because the position of the name is calculated from it.
`background.png` and `background.jpeg` (original with GPS metadata) are ignored by Git and Docker.

The gradient is drawn in `src/components/Sky.astro` (colours: `ramp`, dot size: `CELL`). Its travel
is `--parallax`, the speed of the photo `--float`, both in `src/styles/global.css`.

## Fonts

All self-hosted: Anybody (headlines, variable letter width via `font-stretch`), Bricolage Grotesque
(text), Martian Mono (`--mono`: dates, photo credit, code). The two lines of the name are equally
long because of their `font-stretch` values under `.welcome h1`; a different name needs new ones.
The photo credit is in `src/components/Credit.astro`, its translated parts in `src/i18n.ts`.

## Deployment

A pushed Git tag builds and publishes the image with the same tag
(`.github/workflows/docker-publish.yml`):

```sh
git tag 0.1.0 && git push origin 0.1.0   # → ghcr.io/firlus/firl.us:0.1.0
```

On the server, save `compose.production.yaml` as `compose.yaml`; it needs no `.env`. For each release
change the image tag in it, then run:

```sh
docker compose up -d
```

`firl.us` is the canonical address. `www.firl.us`, `firlus.dev` and `4lus.de` (with and without www)
redirect to the same page there.
