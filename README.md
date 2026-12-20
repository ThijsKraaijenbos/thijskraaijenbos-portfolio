# thijskraaijenbos.dev

Portfolio website of Thijs Kraaijenbos, built with Astro and hosted on Vercel.

Right now this is a simple coming soon page with GA4 and Vercel Web Analytics.

## Run it locally

```bash
npm install
npm run dev
```

Set `PUBLIC_GA_ID` (see `.env.example`) to load Google Analytics.

## Tracking (GA4)

All events go through `track()` in `src/scripts/track.ts`.

- **Click events:** add `data-track="<event>"` to a link or button. Every `data-track-<param>` attribute becomes a param, with dashes turned into underscores. Example: `data-track="cv_download" data-track-file-name="cv.pdf"`.
- **Case studies:** mark the article with `<article data-case-study data-case-study-id={slug} data-category={category}>`. `case_study_view` fires on load. `case_study_qualified` fires once the reader scrolls past 50% of the article.
- **Own visits:** open any page with `?internal=1` to send `traffic_type=internal` from this browser from then on. `?internal=0` turns it off.
