export type PostKind = 'portfolio' | 'insight';

export type CustomVisualType =
  | 'none'
  | 'svg-monogram'
  | 'svg-grid'
  | 'svg-typography'
  | 'svg-wireframe';

export type BorderRadiusStyle = 'sharp' | 'soft' | 'rounded';

export interface ThemePreset {
  id: string;
  name: string;
  description: string;
  mode: 'dark' | 'light';
  backgroundColor: string;
  surfaceColor: string;
  surfaceAltColor: string;
  borderColor: string;
  accentColor: string;
  accentContrastColor: string;
  textColor: string;
  mutedTextColor: string;
}

export interface FontPairing {
  id: string;
  name: string;
  description: string;
  displayFont: string;
  bodyFont: string;
}

export interface ThemeSettings {
  presetId: string;
  mode: 'dark' | 'light';
  backgroundColor: string;
  surfaceColor: string;
  surfaceAltColor: string;
  borderColor: string;
  accentColor: string;
  accentContrastColor: string;
  textColor: string;
  mutedTextColor: string;
  fontPairingId: string;
  fontScale: number;
  borderRadiusStyle: BorderRadiusStyle;
}

export interface HeroStat {
  id: string;
  value: string;
  label: string;
  detail: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  deliverables: string[];
  timeline: string;
  startingPrice: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  authorName: string;
  authorRole: string;
  company: string;
  outcome: string;
}

export interface PostItem {
  id: string;
  title: string;
  kind: PostKind;
  category: string;
  clientOrAuthor: string;
  publishedAt: string;
  durationOrReadTime: string;
  summary: string;
  content: string;
  metricHighlight: string;
  deliverables: string[];
  imageUrl: string;
  customVisualType: CustomVisualType;
  featured: boolean;
  published: boolean;
  tags: string[];
}

export interface SeoSettings {
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  siteUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  robotsIndex: boolean;
}

export type SocialPlatform =
  | 'instagram'
  | 'behance'
  | 'youtube'
  | 'naver'
  | 'kakao'
  | 'linkedin';

export interface SocialLink {
  id: string;
  platform: SocialPlatform;
  label: string;
  handle: string;
  url: string;
  enabled: boolean;
}

export interface SiteContent {
  brandName: string;
  brandEnglish: string;
  logoType: 'text' | 'image';
  logoImageUrl: string;
  hero: {
    kicker: string;
    headline: string;
    subheadline: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    heroImageUrl: string;
    locationLabel: string;
  };
  stats: HeroStat[];
  portfolioSection: {
    kicker: string;
    title: string;
    description: string;
  };
  servicesSection: {
    kicker: string;
    title: string;
    description: string;
  };
  services: ServiceItem[];
  insightsSection: {
    kicker: string;
    title: string;
    description: string;
  };
  aboutSection: {
    kicker: string;
    title: string;
    description: string;
    philosophyPoints: string[];
  };
  testimonials: TestimonialItem[];
  contactSection: {
    kicker: string;
    title: string;
    description: string;
    email: string;
    phone: string;
    address: string;
    businessHours: string;
  };
  footer: {
    tagline: string;
    businessInfo: string;
    copyright: string;
  };
}

export interface SiteData {
  theme: ThemeSettings;
  content: SiteContent;
  posts: PostItem[];
  seo: SeoSettings;
  socials: SocialLink[];
  updatedAt: string;
}

export type InquiryStatus = 'new' | 'consulting' | 'completed';

export interface InquiryItem {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  serviceType: string;
  budget: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}
