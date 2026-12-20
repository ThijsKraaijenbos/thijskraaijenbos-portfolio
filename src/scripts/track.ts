type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** Send one GA4 event. Does nothing when GA isn't loaded (e.g. no PUBLIC_GA_ID locally). */
export function track(event: string, params: Params = {}) {
  if (import.meta.env.DEV) console.debug('[track]', event, params);
  window.gtag?.('event', event, params);
}

/**
 * Click tracking from data attributes, one event per click:
 *   <a href="/cv.pdf" data-track="cv_download" data-track-file-name="cv.pdf">
 * data-track is the event name, every data-track-<param> becomes a param
 * (dashes become underscores: data-track-file-name → file_name).
 */
export function initClickTracking() {
  document.addEventListener(
    'click',
    (e) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-track]');
      if (!el?.dataset.track) return;
      const params: Params = {};
      for (const { name, value } of el.attributes) {
        if (name.startsWith('data-track-')) params[name.slice(11).replace(/-/g, '_')] = value;
      }
      track(el.dataset.track, params);
    },
    { capture: true },
  );
}

/**
 * Case study tracking (KPI2). Needs the article to be marked up as:
 *   <article data-case-study data-case-study-id={slug} data-category={category}>
 * case_study_view fires on load; case_study_qualified fires once when a marker
 * placed at 50% of the article's height enters (or is already above) the viewport.
 */
export function initCaseStudyTracking() {
  const article = document.querySelector<HTMLElement>('[data-case-study]');
  if (!article) return;
  const params = { case_study_id: article.dataset.caseStudyId, category: article.dataset.category };
  track('case_study_view', params);

  if (!('IntersectionObserver' in window)) return;
  if (getComputedStyle(article).position === 'static') article.style.position = 'relative';
  const marker = document.createElement('div');
  marker.setAttribute('aria-hidden', 'true');
  marker.style.cssText = 'position:absolute;top:50%;left:0;width:1px;height:1px;pointer-events:none;';
  article.append(marker);

  const observer = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting || e.boundingClientRect.top < 0)) return;
    observer.disconnect();
    marker.remove();
    track('case_study_qualified', params);
  });
  observer.observe(marker);
}
