import { FONT_PAIRINGS } from '../data/defaultSiteData';
import { SeoSettings, ThemeSettings } from '../types/cms';

export function applyThemeToDocument(theme: ThemeSettings) {
  const root = document.documentElement;
  if (theme.mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  const fontPairing =
    FONT_PAIRINGS.find((f) => f.id === theme.fontPairingId) ?? FONT_PAIRINGS[0];

  const radiusMap = {
    sharp: { card: '4px', btn: '4px' },
    soft: { card: '16px', btn: '10px' },
    rounded: { card: '24px', btn: '999px' },
  };
  const radii = radiusMap[theme.borderRadiusStyle] ?? radiusMap.soft;

  root.style.setProperty('--ds-bg', theme.backgroundColor);
  root.style.setProperty('--ds-surface', theme.surfaceColor);
  root.style.setProperty('--ds-surface-alt', theme.surfaceAltColor);
  root.style.setProperty('--ds-border', theme.borderColor);
  root.style.setProperty('--ds-accent', theme.accentColor);
  root.style.setProperty('--ds-accent-contrast', theme.accentContrastColor);
  root.style.setProperty('--ds-text', theme.textColor);
  root.style.setProperty('--ds-text-muted', theme.mutedTextColor);
  root.style.setProperty('--ds-font-display', fontPairing.displayFont);
  root.style.setProperty('--ds-font-body', fontPairing.bodyFont);
  root.style.setProperty('--ds-font-scale', String(theme.fontScale || 1));
  root.style.setProperty('--ds-radius-card', radii.card);
  root.style.setProperty('--ds-radius-btn', radii.btn);
}

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function applySeoToDocument(seo: SeoSettings) {
  if (seo.metaTitle) {
    document.title = seo.metaTitle;
  }
  if (seo.metaDescription) {
    upsertMeta('name', 'description', seo.metaDescription);
  }
  if (seo.keywords) {
    upsertMeta('name', 'keywords', seo.keywords);
  }
  upsertMeta('name', 'robots', seo.robotsIndex ? 'index, follow' : 'noindex, nofollow');
  upsertMeta('property', 'og:title', seo.ogTitle || seo.metaTitle);
  upsertMeta('property', 'og:description', seo.ogDescription || seo.metaDescription);
  if (seo.ogImageUrl) {
    upsertMeta('property', 'og:image', seo.ogImageUrl);
  }
}
