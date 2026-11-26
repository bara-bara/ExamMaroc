import { useEffect } from 'react';

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article' | 'book';
  noindex?: boolean;
  keywords?: string[];
  breadcrumbs?: BreadcrumbItem[];
  faqs?: FAQItem[];
  jsonLd?: Record<string, unknown> | object[];
}

export default function SEO({
  title,
  description,
  canonical,
  image = 'https://www.exammaroc.online/favicon.png',
  imageAlt,
  type = 'website',
  noindex = false,
  keywords,
  breadcrumbs,
  faqs,
  jsonLd,
}: SEOProps) {
  useEffect(() => {
    // 1. Update Title
    if (title) {
      document.title = title;
    }

    // 2. Helper to set/update meta tag
    const setMeta = (attr: string, key: string, content: string) => {
      if (!content) return;
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    // 3. Robots meta tag (explicitly toggle index vs noindex across SPA route transitions)
    setMeta(
      'name',
      'robots',
      noindex
        ? 'noindex, follow'
        : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    );

    // 4. Set standard SEO and OpenGraph tags
    setMeta('name', 'description', description);
    if (keywords && keywords.length > 0) {
      setMeta('name', 'keywords', keywords.join(', '));
    }

    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:site_name', 'ExamMaroc');
    setMeta('property', 'og:locale', 'ar_MA');
    setMeta('property', 'og:locale:alternate', 'fr_MA');
    if (image) {
      setMeta('property', 'og:image', image);
      setMeta('property', 'og:image:alt', imageAlt || title);
    }

    const rawUrl =
      canonical ||
      (typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : '/');
    const fullCanonical = rawUrl.startsWith('http')
      ? rawUrl.replace(/https?:\/\/[^/]+/, 'https://www.exammaroc.online')
      : `https://www.exammaroc.online${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
    setMeta('property', 'og:url', fullCanonical);

    // 5. Twitter tags
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    if (image) {
      setMeta('name', 'twitter:image', image);
      setMeta('name', 'twitter:image:alt', imageAlt || title);
    }

    // 6. Canonical Link
    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', fullCanonical);

    // 7. Assemble JSON-LD schemas (clean @graph without nested duplicate @context)
    const rawSchemas: Record<string, any>[] = [];

    if (jsonLd) {
      if (Array.isArray(jsonLd)) {
        rawSchemas.push(...(jsonLd as Record<string, any>[]));
      } else {
        rawSchemas.push(jsonLd as Record<string, any>);
      }
    }

    if (breadcrumbs && breadcrumbs.length > 0) {
      rawSchemas.push({
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: b.url.startsWith('http')
            ? b.url.replace(/https?:\/\/[^/]+/, 'https://www.exammaroc.online')
            : `https://www.exammaroc.online${b.url.startsWith('/') ? '' : '/'}${b.url}`,
        })),
      });
    }

    if (faqs && faqs.length > 0) {
      rawSchemas.push({
        '@type': 'FAQPage',
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    // Inject into DOM
    const oldScript = document.getElementById('page-jsonld');
    if (oldScript) oldScript.remove();

    if (rawSchemas.length > 0) {
      const scriptTag = document.createElement('script');
      scriptTag.id = 'page-jsonld';
      scriptTag.type = 'application/ld+json';

      if (rawSchemas.length === 1) {
        const single = { '@context': 'https://schema.org', ...rawSchemas[0] };
        scriptTag.textContent = JSON.stringify(single);
      } else {
        const graphItems = rawSchemas.map((item) => {
          const { '@context': _ctx, ...rest } = item;
          return rest;
        });
        scriptTag.textContent = JSON.stringify({
          '@context': 'https://schema.org',
          '@graph': graphItems,
        });
      }
      document.head.appendChild(scriptTag);
    }

    return () => {
      const el = document.getElementById('page-jsonld');
      if (el) el.remove();
    };
  }, [title, description, canonical, image, imageAlt, type, noindex, keywords, breadcrumbs, faqs, jsonLd]);

  return null;
}
