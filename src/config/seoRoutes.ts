import { SITE_CONFIG, TOOLS, HOMEPAGE_FAQS } from './siteConfig';

export interface RouteSeoMeta {
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  canonical: string;
  schema?: Record<string, unknown>;
}

const HOME_META: RouteSeoMeta = {
  path: '/',
  title: 'ToolNest - Free Online AI & Utility Tools | 100% Client-Side',
  description:
    'Fast, free, and private online tools: image compressor, resizer, format converter, word counter, QR generator, password generator, and unit calculators.',
  keywords: [
    'free online tools',
    'image compressor',
    'qr code generator',
    'password generator',
    'word counter',
    'unit converter',
  ],
  canonical: `${SITE_CONFIG.baseUrl}/`,
  schema: {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: SITE_CONFIG.name,
        url: `${SITE_CONFIG.baseUrl}/`,
        description: SITE_CONFIG.description,
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_CONFIG.baseUrl}/all-tools?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'FAQPage',
        mainEntity: HOMEPAGE_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  },
};

const ALL_TOOLS_META: RouteSeoMeta = {
  path: '/all-tools',
  title: `All ${TOOLS.length} Free Online Utility Tools Directory - ToolNest`,
  description: `Explore the complete ToolNest directory of ${TOOLS.length} free, privacy-first browser utilities. Compress images, convert PDFs, format JSON, calculate metrics, and generate QR codes safely with zero server uploads.`,
  keywords: [
    'all tools',
    'online tools directory',
    'free web utilities',
    'browser tools',
    'pdf tools',
    'json formatter',
    'image tools',
    'calculators',
  ],
  canonical: `${SITE_CONFIG.baseUrl}/all-tools`,
  schema: {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `All ${TOOLS.length} Free Online Utility Tools Directory`,
    description: `Complete directory of ${TOOLS.length} browser-based tools on ToolNest across image editing, PDF conversion, text formatting, calculators, and generators.`,
    url: `${SITE_CONFIG.baseUrl}/all-tools`,
  },
};

const CORE_PAGE_METAS: Record<string, RouteSeoMeta> = {
  '/': HOME_META,
  '/all-tools': ALL_TOOLS_META,
  '/about': {
    path: '/about',
    title: 'About Us - ToolNest | Free Client-Side Utilities',
    description:
      "Learn more about ToolNest's mission to provide fast, completely free, and 100% private online utilities without server uploads.",
    canonical: `${SITE_CONFIG.baseUrl}/about`,
  },
  '/contact': {
    path: '/contact',
    title: 'Contact Us - ToolNest Support & Feedback',
    description:
      'Get in touch with the ToolNest team for support, tool suggestions, bug reports, and general feedback.',
    canonical: `${SITE_CONFIG.baseUrl}/contact`,
  },
  '/privacy': {
    path: '/privacy',
    title: 'Privacy Policy - ToolNest',
    description:
      "Read ToolNest's privacy policy. Learn how our client-side processing guarantees your data, files, and images are never collected or stored on remote servers.",
    canonical: `${SITE_CONFIG.baseUrl}/privacy`,
  },
  '/terms': {
    path: '/terms',
    title: 'Terms & Conditions - ToolNest',
    description:
      'Read the terms and conditions for using ToolNest free online utility tools and services.',
    canonical: `${SITE_CONFIG.baseUrl}/terms`,
  },
  '/disclaimer': {
    path: '/disclaimer',
    title: 'Disclaimer - ToolNest',
    description:
      'Legal disclaimer regarding the accuracy of calculation tools, third-party advertising, and informational content on ToolNest.',
    canonical: `${SITE_CONFIG.baseUrl}/disclaimer`,
  },
};

const TOOL_PAGE_METAS: RouteSeoMeta[] = TOOLS.map((tool) => {
  const toolUrl = `${SITE_CONFIG.baseUrl}/tools/${tool.slug}`;
  const fullTitle = tool.metaTitle.includes(SITE_CONFIG.name)
    ? tool.metaTitle
    : `${tool.metaTitle} | ${SITE_CONFIG.name}`;

  return {
    path: `/tools/${tool.slug}`,
    title: fullTitle,
    description: tool.metaDescription,
    keywords: tool.keywords,
    canonical: toolUrl,
    schema: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebApplication',
          name: tool.name,
          url: toolUrl,
          description: tool.metaDescription,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
          browserRequirements: 'Requires JavaScript',
          offers: {
            '@type': 'Offer',
            price: '0',
            priceCurrency: 'USD',
          },
        },
        {
          '@type': 'FAQPage',
          mainEntity: tool.faqs.slice(0, 3).map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        },
      ],
    },
  };
});

const TOOL_META_BY_SLUG = new Map<string, RouteSeoMeta>(
  TOOL_PAGE_METAS.map((meta) => [meta.path.replace('/tools/', ''), meta])
);

export const ALL_PRERENDER_ROUTES: RouteSeoMeta[] = [
  CORE_PAGE_METAS['/'],
  CORE_PAGE_METAS['/all-tools'],
  CORE_PAGE_METAS['/about'],
  CORE_PAGE_METAS['/contact'],
  CORE_PAGE_METAS['/privacy'],
  CORE_PAGE_METAS['/terms'],
  CORE_PAGE_METAS['/disclaimer'],
  ...TOOL_PAGE_METAS,
];

export function getSeoForPath(rawPathname: string): RouteSeoMeta {
  const cleanOnly = (rawPathname || '/').split('?')[0].split('#')[0];
  const normalized = cleanOnly.replace(/^\/+|\/+$/g, '').trim();

  if (!normalized) {
    return CORE_PAGE_METAS['/'];
  }

  if (normalized === 'all-tools') return CORE_PAGE_METAS['/all-tools'];
  if (normalized === 'about') return CORE_PAGE_METAS['/about'];
  if (normalized === 'contact') return CORE_PAGE_METAS['/contact'];
  if (normalized === 'privacy' || normalized === 'privacy-policy') return CORE_PAGE_METAS['/privacy'];
  if (normalized === 'terms' || normalized === 'terms-and-conditions') return CORE_PAGE_METAS['/terms'];
  if (normalized === 'disclaimer') return CORE_PAGE_METAS['/disclaimer'];

  if (normalized.startsWith('tools/') || normalized.startsWith('tool/')) {
    const slug = normalized.replace(/^tools?\//, '').split('/')[0];
    const toolMeta = TOOL_META_BY_SLUG.get(slug);
    if (toolMeta) return toolMeta;
  }

  return CORE_PAGE_METAS['/'];
}

function escapeHtmlText(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function upsertMetaTag(
  html: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): string {
  const escapedContent = escapeHtmlAttr(content);
  const tagRegex = new RegExp(
    `<meta\\s+[^>]*${attrName}=["']${attrValue}["'][^>]*>`,
    'i'
  );
  const replacement = `<meta ${attrName}="${attrValue}" content="${escapedContent}" />`;

  if (tagRegex.test(html)) {
    return html.replace(tagRegex, replacement);
  }
  return html.replace(/<\/head>/i, `    ${replacement}\n  </head>`);
}

export function injectSeoIntoHtml(
  html: string,
  meta: RouteSeoMeta,
  renderedBodyHtml?: string
): string {
  let out = html;

  // 1. Title
  const escapedTitle = escapeHtmlText(meta.title);
  if (/<title>[\s\S]*?<\/title>/i.test(out)) {
    out = out.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapedTitle}</title>`);
  } else {
    out = out.replace(/<\/head>/i, `    <title>${escapedTitle}</title>\n  </head>`);
  }

  // 2. Description & Keywords
  out = upsertMetaTag(out, 'name', 'description', meta.description);
  if (meta.keywords && meta.keywords.length > 0) {
    out = upsertMetaTag(out, 'name', 'keywords', meta.keywords.join(', '));
  }

  // 3. Remove any existing canonical tags and inject exactly one self-referencing canonical
  out = out.replace(/<link\s+[^>]*rel=["']canonical["'][^>]*>\s*/gi, '');
  const canonicalTag = `<link rel="canonical" href="${escapeHtmlAttr(meta.canonical)}" />`;
  if (/<meta\s+[^>]*name=["']description["'][^>]*>/i.test(out)) {
    out = out.replace(
      /(<meta\s+[^>]*name=["']description["'][^>]*>)/i,
      `$1\n    ${canonicalTag}`
    );
  } else {
    out = out.replace(/<\/head>/i, `    ${canonicalTag}\n  </head>`);
  }

  // 4. Open Graph tags
  out = upsertMetaTag(out, 'property', 'og:type', 'website');
  out = upsertMetaTag(out, 'property', 'og:title', meta.title);
  out = upsertMetaTag(out, 'property', 'og:description', meta.description);
  out = upsertMetaTag(out, 'property', 'og:url', meta.canonical);

  // 5. Twitter Card tags
  out = upsertMetaTag(out, 'name', 'twitter:card', 'summary_large_image');
  out = upsertMetaTag(out, 'name', 'twitter:title', meta.title);
  out = upsertMetaTag(out, 'name', 'twitter:description', meta.description);
  out = upsertMetaTag(out, 'name', 'twitter:url', meta.canonical);

  // 6. JSON-LD Schema
  out = out.replace(/<script\s+id=["']json-ld-schema["'][\s\S]*?<\/script>\s*/gi, '');
  if (meta.schema) {
    const safeJson = JSON.stringify(meta.schema).replace(/</g, '\\u003c');
    const schemaTag = `<script id="json-ld-schema" type="application/ld+json">${safeJson}</script>`;
    out = out.replace(/<\/head>/i, `    ${schemaTag}\n  </head>`);
  }

  // 7. Prerendered root content
  if (typeof renderedBodyHtml === 'string') {
    out = out.replace(/<div id="root"><\/div>/i, () => `<div id="root">${renderedBodyHtml}</div>`);
  }

  return out;
}
