import type { ChapterStyleId } from '../data/chapters';
import { withBasePath } from '../utils/assetPath';
import {
  SITE_SEO_META,
  buildStructuredDataGraph,
  getLabTitleForStyle,
  isValidChapterStyleId,
} from './seoData';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function readInitialLabFromUrl(): ChapterStyleId | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('lab');
  return isValidChapterStyleId(raw) ? raw : null;
}

export function syncRuntimeSeo(activeLab: ChapterStyleId, updateUrlQuery: boolean): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const origin = window.location.origin;
  const pathname = window.location.pathname || '/';
  const params = new URLSearchParams(window.location.search);

  if (updateUrlQuery) {
    params.set('lab', activeLab);
    const nextUrl = `${pathname}?${params.toString()}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }

  const hasLabParam = params.has('lab') && isValidChapterStyleId(params.get('lab'));
  const canonicalUrl = hasLabParam
    ? `${origin}${pathname}?lab=${params.get('lab')}`
    : `${origin}${pathname}`;

  const pageTitle = hasLabParam ? getLabTitleForStyle(activeLab) : SITE_SEO_META.title;
  const baseHref = `${origin}${withBasePath('')}`.replace(/\/+$/, '');
  const ogImageUrl = `${origin}${withBasePath(SITE_SEO_META.ogImagePath)}`;

  document.title = pageTitle;
  upsertCanonical(canonicalUrl);
  upsertMeta('property', 'og:url', canonicalUrl);
  upsertMeta('property', 'og:title', pageTitle);
  upsertMeta('property', 'og:image', ogImageUrl);
  upsertMeta('name', 'twitter:title', pageTitle);
  upsertMeta('name', 'twitter:image', ogImageUrl);

  // Keep runtime JSON-LD script synchronized with active origin + subpath
  const ldScript = document.getElementById('realms-jsonld-graph');
  if (ldScript) {
    ldScript.textContent = JSON.stringify(buildStructuredDataGraph(baseHref));
  }
}
