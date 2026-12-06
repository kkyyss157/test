import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  Phone,
  Send,
  Share2,
  X,
} from 'lucide-react';
import { PostItem, SiteData } from '../types/cms';
import { Navbar } from './Navbar';
import { VisualFrame } from './VisualFrame';

interface PublicSiteProps {
  siteData: SiteData;
  onOpenAdmin: () => void;
  onSubmitInquiry: (payload: {
    name: string;
    company: string;
    email: string;
    phone: string;
    serviceType: string;
    budget: string;
    message: string;
  }) => Promise<boolean>;
}

export const PublicSite: React.FC<PublicSiteProps> = ({
  siteData,
  onOpenAdmin,
  onSubmitInquiry,
}) => {
  const { content, posts, socials } = siteData;

  const publishedPortfolio = useMemo(
    () => posts.filter((p) => p.kind === 'portfolio' && p.published),
    [posts]
  );

  const publishedInsights = useMemo(
    () => posts.filter((p) => p.kind === 'insight' && p.published),
    [posts]
  );

  const portfolioCategories = useMemo(() => {
    const cats = Array.from(new Set(publishedPortfolio.map((p) => p.category)));
    return ['전체', ...cats];
  }, [publishedPortfolio]);

  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [activePost, setActivePost] = useState<PostItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Contact form state
  const [formState, setFormState] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    serviceType: content.services[0]?.title ?? '로고 디자인 & BI/CI 시스템',
    budget: '300만 원 ~ 500만 원',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState('');

  const filteredPortfolio = useMemo(() => {
    if (selectedCategory === '전체') return publishedPortfolio;
    return publishedPortfolio.filter((p) => p.category === selectedCategory);
  }, [publishedPortfolio, selectedCategory]);

  const enabledSocials = useMemo(
    () => socials.filter((s) => s.enabled && s.url),
    [socials]
  );

  const handleCopyShare = (id: string, title: string) => {
    const url = `${window.location.origin}/#post-${id}`;
    navigator.clipboard?.writeText(`${title} — ${url}`).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleInquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      setFormError('성함, 이메일, 프로젝트 내용을 모두 입력해 주세요.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formState.email.trim())) {
      setFormError('올바른 이메일 형식을 입력해 주세요.');
      return;
    }

    setSubmitting(true);
    const ok = await onSubmitInquiry(formState);
    setSubmitting(false);

    if (ok) {
      setSubmitSuccess(true);
      setFormState({
        name: '',
        company: '',
        email: '',
        phone: '',
        serviceType: content.services[0]?.title ?? '로고 디자인 & BI/CI 시스템',
        budget: '300만 원 ~ 500만 원',
        message: '',
      });
    } else {
      setFormError('문의 전송 중 문제가 발생했습니다. 잠시 후 다시 시도해 주세요.');
    }
  };

  return (
    <div
      id="top"
      className="min-h-screen transition-colors duration-200"
      style={{
        backgroundColor: 'var(--ds-bg)',
        color: 'var(--ds-text)',
      }}
    >
      <Navbar content={content} onOpenAdmin={onOpenAdmin} />

      {/* HERO SECTION */}
      <section className="max-w-[1320px] mx-auto px-5 md:px-8 pt-10 pb-14 md:pt-16 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Typographic Hierarchy */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div className="space-y-6">
              <div className="flex items-center gap-3 text-xs md:text-sm font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                <span style={{ color: 'var(--ds-accent)' }}>{content.hero.locationLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{content.hero.kicker}</span>
              </div>

              <h1
                className="font-display font-bold tracking-tight text-balance leading-[1.18]"
                style={{ fontSize: 'clamp(2.1rem, 3.8vw, 3.5rem)', color: 'var(--ds-text)' }}
              >
                {content.hero.headline}
              </h1>

              <p
                className="text-base md:text-lg leading-relaxed max-w-xl"
                style={{ color: 'var(--ds-text-muted)' }}
              >
                {content.hero.subheadline}
              </p>
            </div>

            <div className="pt-8 flex flex-wrap items-center gap-5">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 hover:opacity-90 active:scale-[0.98]"
                style={{
                  backgroundColor: 'var(--ds-accent)',
                  color: 'var(--ds-accent-contrast)',
                  borderRadius: 'var(--ds-radius-btn)',
                }}
              >
                <span>{content.hero.primaryCtaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#portfolio"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#portfolio')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap shrink-0 transition-colors hover:underline underline-offset-4"
                style={{ color: 'var(--ds-text)' }}
              >
                <span>{content.hero.secondaryCtaLabel}</span>
                <ArrowUpRight className="w-4 h-4" style={{ color: 'var(--ds-accent)' }} />
              </a>
            </div>
          </div>

          {/* Right Matching-Height Focal Image */}
          <div className="lg:col-span-6">
            <div
              className="h-full min-h-[280px] lg:min-h-[460px] overflow-hidden border"
              style={{
                borderRadius: 'var(--ds-radius-card)',
                borderColor: 'var(--ds-border)',
                backgroundColor: 'var(--ds-surface)',
              }}
            >
              <VisualFrame
                imageUrl={content.hero.heroImageUrl}
                customVisualType="svg-wireframe"
                title={content.brandName}
                aspectClass="h-full w-full aspect-[16/10] lg:aspect-auto"
                className="h-full"
              />
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column KPI Strip below split */}
        <div
          className="mt-12 md:mt-16 grid grid-cols-2 lg:grid-cols-4 border-t border-b"
          style={{ borderColor: 'var(--ds-border)' }}
        >
          {content.stats.map((stat, idx) => (
            <div
              key={stat.id}
              className={`py-6 md:py-8 px-4 md:px-6 ${
                idx < content.stats.length - 1 ? 'lg:border-r' : ''
              } ${idx % 2 === 0 ? 'border-r lg:border-r' : ''} ${
                idx < 2 ? 'border-b lg:border-b-0' : ''
              }`}
              style={{ borderColor: 'var(--ds-border)' }}
            >
              <div
                className="font-display text-3xl md:text-4xl font-bold tracking-tight tabular-nums"
                style={{ color: 'var(--ds-accent)' }}
              >
                {stat.value}
              </div>
              <div className="mt-1.5 text-sm font-semibold" style={{ color: 'var(--ds-text)' }}>
                {stat.label}
              </div>
              <div className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
                {stat.detail}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* PORTFOLIO SHOWCASE SECTION */}
      <section id="portfolio" className="max-w-[1320px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-semibold tracking-wide" style={{ color: 'var(--ds-accent)' }}>
              {content.portfolioSection.kicker}
            </div>
            <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-balance">
              {content.portfolioSection.title}
            </h2>
            <p className="text-sm md:text-base leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
              {content.portfolioSection.description}
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div
            className="inline-flex flex-wrap items-center gap-1 p-1 border self-start md:self-auto"
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: 'var(--ds-border)',
              borderRadius: 'var(--ds-radius-btn)',
            }}
          >
            {portfolioCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className="px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--ds-accent)' : 'transparent',
                    color: active ? 'var(--ds-accent-contrast)' : 'var(--ds-text-muted)',
                    borderRadius: 'calc(var(--ds-radius-btn) - 3px)',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {filteredPortfolio.length === 0 ? (
          <div
            className="border py-16 text-center space-y-3"
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: 'var(--ds-border)',
              borderRadius: 'var(--ds-radius-card)',
            }}
          >
            <p className="text-base font-medium">해당 카테고리에 등록된 작업물이 없습니다.</p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-sm font-semibold underline underline-offset-4 cursor-pointer"
              style={{ color: 'var(--ds-accent)' }}
            >
              관리자 대시보드에서 새 포트폴리오 추가하기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPortfolio.map((item, idx) => {
              const isLead = idx === 0 && selectedCategory === '전체' && filteredPortfolio.length >= 3;
              return (
                <article
                  key={item.id}
                  id={`post-${item.id}`}
                  onClick={() => setActivePost(item)}
                  className={`group border overflow-hidden cursor-pointer transition-colors duration-200 flex flex-col ${
                    isLead ? 'md:col-span-2' : ''
                  }`}
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <VisualFrame
                    imageUrl={item.imageUrl}
                    customVisualType={item.customVisualType}
                    title={item.title}
                    subtitle={item.clientOrAuthor}
                    aspectClass={isLead ? 'aspect-[16/9]' : 'aspect-[4/3]'}
                  />

                  <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      {/* Zero-Pill Metadata */}
                      <div
                        className="flex flex-wrap items-center gap-2 text-xs tabular-nums"
                        style={{ color: 'var(--ds-text-muted)' }}
                      >
                        <span style={{ color: 'var(--ds-accent)' }}>{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.clientOrAuthor}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.durationOrReadTime}</span>
                      </div>

                      <h3 className="font-display text-lg md:text-xl font-bold leading-snug group-hover:underline underline-offset-4">
                        {item.title}
                      </h3>

                      <p
                        className="text-sm leading-relaxed line-clamp-2"
                        style={{ color: 'var(--ds-text-muted)' }}
                      >
                        {item.summary}
                      </p>
                    </div>

                    <div
                      className="pt-4 border-t flex items-center justify-between gap-4 text-xs"
                      style={{ borderColor: 'var(--ds-border)' }}
                    >
                      <span className="font-medium truncate" style={{ color: 'var(--ds-text)' }}>
                        {item.metricHighlight}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0"
                        style={{ color: 'var(--ds-accent)' }}
                      >
                        상세 보기
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* SERVICES SECTION (Editorial Numbered 01-04) */}
      <section
        id="services"
        className="border-t border-b py-16 md:py-24"
        style={{
          borderColor: 'var(--ds-border)',
          backgroundColor: 'var(--ds-surface)',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-5 md:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <div className="text-xs font-semibold tracking-wide" style={{ color: 'var(--ds-accent)' }}>
              {content.servicesSection.kicker}
            </div>
            <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-balance">
              {content.servicesSection.title}
            </h2>
            <p className="text-sm md:text-base leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
              {content.servicesSection.description}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {content.services.map((srv) => (
              <div
                key={srv.id}
                className="p-6 md:p-8 border flex flex-col justify-between gap-6"
                style={{
                  backgroundColor: 'var(--ds-bg)',
                  borderColor: 'var(--ds-border)',
                  borderRadius: 'var(--ds-radius-card)',
                }}
              >
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <span
                      className="font-mono-tabular text-sm font-semibold"
                      style={{ color: 'var(--ds-accent)' }}
                    >
                      {srv.number}.
                    </span>
                    <span className="text-xs tabular-nums" style={{ color: 'var(--ds-text-muted)' }}>
                      {srv.timeline} · {srv.startingPrice}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-display text-xl font-bold">{srv.title}</h3>
                    <p className="mt-1 text-sm font-medium" style={{ color: 'var(--ds-accent)' }}>
                      {srv.subtitle}
                    </p>
                  </div>

                  <p className="text-sm leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
                    {srv.description}
                  </p>
                </div>

                <div
                  className="pt-4 border-t grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs"
                  style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-muted)' }}
                >
                  {srv.deliverables.map((deliv, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ds-accent)' }} />
                      <span className="truncate">{deliv}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* INSIGHTS / BLOG POSTS SECTION */}
      <section id="insights" className="max-w-[1320px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 md:mb-12">
          <div className="max-w-2xl space-y-3">
            <div className="text-xs font-semibold tracking-wide" style={{ color: 'var(--ds-accent)' }}>
              {content.insightsSection.kicker}
            </div>
            <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-balance">
              {content.insightsSection.title}
            </h2>
            <p className="text-sm md:text-base leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
              {content.insightsSection.description}
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border whitespace-nowrap shrink-0 self-start md:self-auto cursor-pointer transition-colors hover:opacity-85"
            style={{
              borderColor: 'var(--ds-border)',
              backgroundColor: 'var(--ds-surface)',
              color: 'var(--ds-text)',
              borderRadius: 'var(--ds-radius-btn)',
            }}
          >
            새 게시글 작성 · 관리
            <ArrowUpRight className="w-3.5 h-3.5" style={{ color: 'var(--ds-accent)' }} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {publishedInsights.map((post) => (
            <article
              key={post.id}
              onClick={() => setActivePost(post)}
              className="group border overflow-hidden cursor-pointer flex flex-col justify-between transition-colors duration-200"
              style={{
                backgroundColor: 'var(--ds-surface)',
                borderColor: 'var(--ds-border)',
                borderRadius: 'var(--ds-radius-card)',
              }}
            >
              <div>
                <VisualFrame
                  imageUrl={post.imageUrl}
                  customVisualType={post.customVisualType}
                  title={post.title}
                  subtitle={post.category}
                  aspectClass="aspect-[4/3]"
                />
                <div className="p-6 space-y-3">
                  <div
                    className="flex flex-wrap items-center gap-2 text-xs tabular-nums"
                    style={{ color: 'var(--ds-text-muted)' }}
                  >
                    <span style={{ color: 'var(--ds-accent)' }}>{post.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.durationOrReadTime}</span>
                  </div>
                  <h3 className="font-display text-lg font-bold leading-snug group-hover:underline underline-offset-4">
                    {post.title}
                  </h3>
                  <p className="text-sm leading-relaxed line-clamp-3" style={{ color: 'var(--ds-text-muted)' }}>
                    {post.summary}
                  </p>
                </div>
              </div>

              <div
                className="px-6 py-4 border-t flex items-center justify-between text-xs"
                style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text-muted)' }}
              >
                <span>{post.clientOrAuthor}</span>
                <span className="font-semibold" style={{ color: 'var(--ds-accent)' }}>
                  아티클 읽기
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* STUDIO PHILOSOPHY & CLIENT TESTIMONIALS */}
      <section
        id="studio"
        className="border-t border-b py-16 md:py-24"
        style={{
          borderColor: 'var(--ds-border)',
          backgroundColor: 'var(--ds-surface)',
        }}
      >
        <div className="max-w-[1320px] mx-auto px-5 md:px-8 space-y-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="text-xs font-semibold tracking-wide" style={{ color: 'var(--ds-accent)' }}>
                {content.aboutSection.kicker}
              </div>
              <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-balance">
                {content.aboutSection.title}
              </h2>
              <p className="text-sm md:text-base leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
                {content.aboutSection.description}
              </p>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {content.aboutSection.philosophyPoints.map((point, index) => (
                <div
                  key={index}
                  className="p-5 md:p-6 border flex items-start gap-4"
                  style={{
                    backgroundColor: 'var(--ds-bg)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <span
                    className="font-mono-tabular text-sm font-semibold shrink-0 mt-0.5"
                    style={{ color: 'var(--ds-accent)' }}
                  >
                    0{index + 1}.
                  </span>
                  <p className="text-sm md:text-base leading-relaxed" style={{ color: 'var(--ds-text)' }}>
                    {point}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Attributable Testimonials */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {content.testimonials.map((t) => (
              <blockquote
                key={t.id}
                className="p-6 md:p-7 border flex flex-col justify-between gap-6"
                style={{
                  backgroundColor: 'var(--ds-bg)',
                  borderColor: 'var(--ds-border)',
                  borderRadius: 'var(--ds-radius-card)',
                }}
              >
                <p className="text-sm leading-relaxed" style={{ color: 'var(--ds-text)' }}>
                  “{t.quote}”
                </p>

                <div className="pt-4 border-t space-y-1.5" style={{ borderColor: 'var(--ds-border)' }}>
                  <div className="text-sm font-bold">{t.authorName}</div>
                  <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    {t.authorRole} · {t.company}
                  </div>
                  <div className="text-xs font-medium pt-1" style={{ color: 'var(--ds-accent)' }}>
                    {t.outcome}
                  </div>
                </div>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT & SOCIAL MEDIA INTEGRATION SECTION */}
      <section id="contact" className="max-w-[1320px] mx-auto px-5 md:px-8 py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Studio Info & Social Links */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <div className="text-xs font-semibold tracking-wide" style={{ color: 'var(--ds-accent)' }}>
                {content.contactSection.kicker}
              </div>
              <h2 className="font-display text-2xl md:text-4xl font-bold tracking-tight text-balance">
                {content.contactSection.title}
              </h2>
              <p className="text-sm md:text-base leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
                {content.contactSection.description}
              </p>
            </div>

            <div
              className="border p-6 space-y-4 text-sm"
              style={{
                backgroundColor: 'var(--ds-surface)',
                borderColor: 'var(--ds-border)',
                borderRadius: 'var(--ds-radius-card)',
              }}
            >
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--ds-accent)' }} />
                <div>
                  <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    이메일 문의
                  </div>
                  <a href={`mailto:${content.contactSection.email}`} className="font-medium hover:underline">
                    {content.contactSection.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--ds-accent)' }} />
                <div>
                  <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    전화 상담
                  </div>
                  <div className="font-medium tabular-nums">{content.contactSection.phone}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-1 shrink-0" style={{ color: 'var(--ds-accent)' }} />
                <div>
                  <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    스튜디오 오피스
                  </div>
                  <div className="font-medium">{content.contactSection.address}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
                    {content.contactSection.businessHours}
                  </div>
                </div>
              </div>
            </div>

            {/* Connected Social Channels */}
            {enabledSocials.length > 0 && (
              <div className="space-y-3">
                <div className="text-xs font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                  공식 소셜 채널 연동
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {enabledSocials.map((soc) => (
                    <a
                      key={soc.id}
                      href={soc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-3 border flex items-center justify-between gap-2 text-xs font-medium transition-colors hover:opacity-85"
                      style={{
                        backgroundColor: 'var(--ds-surface)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    >
                      <div className="truncate">
                        <div className="font-semibold" style={{ color: 'var(--ds-text)' }}>
                          {soc.label}
                        </div>
                        <div className="truncate" style={{ color: 'var(--ds-text-muted)' }}>
                          {soc.handle}
                        </div>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--ds-accent)' }} />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Inquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleInquirySubmit}
              className="p-6 md:p-8 border space-y-5"
              style={{
                backgroundColor: 'var(--ds-surface)',
                borderColor: 'var(--ds-border)',
                borderRadius: 'var(--ds-radius-card)',
              }}
            >
              {submitSuccess ? (
                <div className="py-12 text-center space-y-4">
                  <div
                    className="w-12 h-12 mx-auto rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: 'color-mix(in srgb, var(--ds-accent) 18%, transparent)',
                      color: 'var(--ds-accent)',
                    }}
                  >
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="font-display text-xl font-bold">
                    프로젝트 문의가 정상적으로 접수되었습니다
                  </h3>
                  <p className="text-sm max-w-md mx-auto" style={{ color: 'var(--ds-text-muted)' }}>
                    남겨주신 내용은 관리자 대시보드에 즉시 등록되었습니다. 영업일 기준 24시간 내에
                    담당 디렉터가 회신드리겠습니다.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitSuccess(false)}
                    className="px-5 py-2.5 text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--ds-accent)',
                      color: 'var(--ds-accent-contrast)',
                      borderRadius: 'var(--ds-radius-btn)',
                    }}
                  >
                    추가 문의 작성하기
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">
                        성함 / 담당자명 <span style={{ color: 'var(--ds-accent)' }}>*</span>
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="홍길동"
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2 focus:ring-violet-500"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5">회사 또는 브랜드명</label>
                      <input
                        type="text"
                        placeholder="예: 주식회사 딩컴퍼니"
                        value={formState.company}
                        onChange={(e) => setFormState({ ...formState, company: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2 focus:ring-violet-500"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">
                        이메일 <span style={{ color: 'var(--ds-accent)' }}>*</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="name@company.co.kr"
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2 focus:ring-violet-500"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5">연락처</label>
                      <input
                        type="tel"
                        placeholder="010-0000-0000"
                        value={formState.phone}
                        onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2 focus:ring-violet-500"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">의뢰 희망 분야</label>
                      <select
                        value={formState.serviceType}
                        onChange={(e) => setFormState({ ...formState, serviceType: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2 focus:ring-violet-500"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        {content.services.map((s) => (
                          <option key={s.id} value={s.title}>
                            {s.title}
                          </option>
                        ))}
                        <option value="로고 + 웹사이트 통합 구축">로고 + 웹사이트 통합 구축</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5">예상 프로젝트 예산</label>
                      <select
                        value={formState.budget}
                        onChange={(e) => setFormState({ ...formState, budget: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2 focus:ring-violet-500"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        <option value="150만 원 ~ 300만 원">150만 원 ~ 300만 원</option>
                        <option value="300만 원 ~ 500만 원">300만 원 ~ 500만 원</option>
                        <option value="500만 원 ~ 1,000만 원">500만 원 ~ 1,000만 원</option>
                        <option value="1,000만 원 이상">1,000만 원 이상</option>
                        <option value="상담 후 결정">상담 후 결정</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium mb-1.5">
                      프로젝트 개요 및 일정 <span style={{ color: 'var(--ds-accent)' }}>*</span>
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="브랜드 소개, 원하시는 분위기나 참고 웹사이트, 목표 오픈 일정 등을 자유롭게 작성해 주세요."
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border focus:outline-none focus:ring-2 focus:ring-violet-500"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  {formError && (
                    <div className="text-xs font-medium text-rose-400" role="alert">
                      {formError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--ds-accent)',
                      color: 'var(--ds-accent-contrast)',
                      borderRadius: 'var(--ds-radius-btn)',
                    }}
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? '접수 중...' : '프로젝트 상담 신청하기'}</span>
                  </button>
                </>
              )}
            </form>
          </div>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="border-t py-12" style={{ borderColor: 'var(--ds-border)' }}>
        <div className="max-w-[1320px] mx-auto px-5 md:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="font-display text-lg font-bold">{content.brandName}</div>
            <p className="text-xs max-w-md" style={{ color: 'var(--ds-text-muted)' }}>
              {content.footer.tagline}
            </p>
            <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              {content.footer.businessInfo}
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-3">
            <div className="flex flex-wrap items-center gap-4 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              {enabledSocials.map((soc) => (
                <a
                  key={soc.id}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline underline-offset-4"
                >
                  {soc.label}
                </a>
              ))}
              <button
                type="button"
                onClick={onOpenAdmin}
                className="font-semibold hover:underline underline-offset-4 cursor-pointer"
                style={{ color: 'var(--ds-accent)' }}
              >
                관리자 대시보드
              </button>
            </div>
            <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
              {content.footer.copyright}
            </div>
          </div>
        </div>
      </footer>

      {/* CASE STUDY / ARTICLE DETAIL MODAL */}
      {activePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-6 bg-black/75 backdrop-blur-sm"
          onClick={() => setActivePost(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto border shadow-2xl"
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: 'var(--ds-border)',
              borderRadius: 'var(--ds-radius-card)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 px-6 py-4 border-b flex items-center justify-between gap-4 backdrop-blur-md"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--ds-surface) 92%, transparent)',
                borderColor: 'var(--ds-border)',
              }}
            >
              <div className="text-xs font-medium truncate" style={{ color: 'var(--ds-text-muted)' }}>
                <span style={{ color: 'var(--ds-accent)' }}>{activePost.category}</span>
                <span className="mx-2">·</span>
                <span>{activePost.clientOrAuthor}</span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopyShare(activePost.id, activePost.title)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border cursor-pointer"
                  style={{
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-btn)',
                  }}
                >
                  {copiedId === activePost.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>복사됨</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-3.5 h-3.5" />
                      <span>공유</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  aria-label="닫기"
                  onClick={() => setActivePost(null)}
                  className="p-2 border cursor-pointer"
                  style={{
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-btn)',
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <VisualFrame
              imageUrl={activePost.imageUrl}
              customVisualType={activePost.customVisualType}
              title={activePost.title}
              subtitle={activePost.clientOrAuthor}
              aspectClass="aspect-[16/9]"
            />

            <div className="p-6 md:p-8 space-y-6">
              <div className="space-y-3">
                <div className="text-xs tabular-nums" style={{ color: 'var(--ds-text-muted)' }}>
                  {activePost.publishedAt} · {activePost.durationOrReadTime}
                </div>
                <h3 className="font-display text-2xl md:text-3xl font-bold leading-snug">
                  {activePost.title}
                </h3>
                <p className="text-base font-medium leading-relaxed" style={{ color: 'var(--ds-accent)' }}>
                  {activePost.metricHighlight}
                </p>
              </div>

              <div className="space-y-4 text-sm md:text-base leading-relaxed whitespace-pre-line" style={{ color: 'var(--ds-text-muted)' }}>
                {activePost.content}
              </div>

              {activePost.deliverables.length > 0 && (
                <div className="pt-5 border-t space-y-3" style={{ borderColor: 'var(--ds-border)' }}>
                  <div className="text-xs font-semibold">주요 산출물 및 키워드</div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    {activePost.deliverables.map((d, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5" style={{ color: 'var(--ds-accent)' }} />
                        {d}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-5 border-t flex flex-wrap items-center justify-between gap-4" style={{ borderColor: 'var(--ds-border)' }}>
                <button
                  type="button"
                  onClick={() => handleCopyShare(activePost.id, activePost.title)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline cursor-pointer"
                  style={{ color: 'var(--ds-text-muted)' }}
                >
                  <Copy className="w-3.5 h-3.5" />
                  링크 복사
                </button>
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    setActivePost(null);
                    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold"
                  style={{
                    backgroundColor: 'var(--ds-accent)',
                    color: 'var(--ds-accent-contrast)',
                    borderRadius: 'var(--ds-radius-btn)',
                  }}
                >
                  유사 프로젝트 문의하기
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
