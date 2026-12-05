import { useEffect } from 'react';
import { BRAND_TITLE } from './brand';

const DEFAULT_TITLE = BRAND_TITLE;
const SITE_ORIGIN = 'https://vitest-playground.zhangzhengyang.com';

function ensureMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function ensureCanonical(href: string) {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

/**
 * 轻量级逐路由 SEO 元信息：title、description、canonical、Open Graph、
 * Twitter Card 与可选 JSON-LD。不引入额外依赖，SPA 路由切换时即时更新。
 */
export function usePageMeta(
  title?: string,
  description?: string,
  jsonLd?: Record<string, unknown> | null,
) {
  useEffect(() => {
    const finalTitle = title ?? DEFAULT_TITLE;
    document.title = finalTitle;
    ensureMeta('property', 'og:title', finalTitle);
    ensureMeta('name', 'twitter:title', finalTitle);
    if (description) {
      ensureMeta('name', 'description', description);
      ensureMeta('property', 'og:description', description);
      ensureMeta('name', 'twitter:description', description);
    }
    const url = `${SITE_ORIGIN}${window.location.pathname}`;
    ensureCanonical(url);
    ensureMeta('property', 'og:url', url);
    ensureMeta('property', 'og:type', 'website');
    ensureMeta('name', 'twitter:card', 'summary_large_image');
  }, [title, description]);

  useEffect(() => {
    const id = 'page-jsonld';
    let el = document.getElementById(id) as HTMLScriptElement | null;
    if (!jsonLd) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement('script');
      el.id = id;
      el.type = 'application/ld+json';
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(jsonLd);
  }, [jsonLd]);
}
