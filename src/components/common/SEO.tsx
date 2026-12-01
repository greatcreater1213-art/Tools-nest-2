import React, { useEffect, useLayoutEffect } from 'react';
import { SITE_CONFIG } from '../../config/siteConfig';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

interface SEOProps {
  title?: string;
  description?: string;
  canonical?: string;
  canonicalUrl?: string;
  keywords?: string[];
  schema?: Record<string, unknown>;
}

export const SEO: React.FC<SEOProps> = ({ title, description, canonical, canonicalUrl: propCanonicalUrl, keywords, schema }) => {
  const fullTitle = title 
    ? (title.includes(SITE_CONFIG.name) ? title : `${title} | ${SITE_CONFIG.name}`)
    : `${SITE_CONFIG.name} - ${SITE_CONFIG.tagline}`;
  const metaDesc = description || SITE_CONFIG.description;
  const rawFallbackUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : `${SITE_CONFIG.baseUrl}/`;
  const canonicalUrl = (canonical || propCanonicalUrl || rawFallbackUrl).split('#')[0];

  useIsomorphicLayoutEffect(() => {
    // Update Document Title
    document.title = fullTitle;

    const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
      let tag = document.querySelector(`meta[${attr}="${key}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    // Update Meta Description
    upsertMeta('name', 'description', metaDesc);

    // Update Meta Keywords if provided
    if (keywords && keywords.length > 0) {
      upsertMeta('name', 'keywords', keywords.join(', '));
    }

    // Update Open Graph tags
    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:title', fullTitle);
    upsertMeta('property', 'og:description', metaDesc);
    upsertMeta('property', 'og:url', canonicalUrl);

    // Update Twitter Card tags
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', fullTitle);
    upsertMeta('name', 'twitter:description', metaDesc);
    upsertMeta('name', 'twitter:url', canonicalUrl);

    // Ensure a single dynamic self-referencing Canonical link tag
    const existingCanonicals = document.querySelectorAll('link[rel="canonical"]');
    let canonicalLink = existingCanonicals[0] as HTMLLinkElement | undefined;
    if (existingCanonicals.length > 1) {
      existingCanonicals.forEach((node, index) => {
        if (index > 0) node.remove();
      });
    }
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    // Insert or update Schema.org JSON-LD
    let scriptTag = document.getElementById('json-ld-schema') as HTMLScriptElement | null;
    if (schema) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'json-ld-schema';
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(schema);
    } else if (scriptTag) {
      scriptTag.remove();
    }
  }, [fullTitle, metaDesc, canonicalUrl, keywords, schema]);

  return null;
};
