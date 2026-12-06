import React, { useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Eye,
  FileText,
  Globe,
  Inbox,
  LayoutDashboard,
  Menu,
  Palette,
  PenSquare,
  Plus,
  RotateCcw,
  Save,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import {
  FONT_PAIRINGS,
  THEME_PRESETS,
} from '../data/defaultSiteData';
import {
  BorderRadiusStyle,
  CustomVisualType,
  InquiryItem,
  InquiryStatus,
  PostItem,
  PostKind,
  SiteData,
  ThemePreset,
} from '../types/cms';
import { ImageSelector } from './admin/ImageSelector';
import { VisualFrame } from './VisualFrame';

type AdminTab = 'overview' | 'posts' | 'content' | 'design' | 'seo' | 'inquiries';

interface AdminDashboardProps {
  siteData: SiteData;
  inquiries: InquiryItem[];
  isSaving: boolean;
  lastSavedAt: string | null;
  onUpdateSiteData: (next: SiteData) => void;
  onSaveNow: (dataToSave?: SiteData) => Promise<void>;
  onResetDefaults: () => Promise<void>;
  onUpdateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  onDeleteInquiry: (id: string) => Promise<void>;
  onExitAdmin: () => void;
}

const EMPTY_POST: Omit<PostItem, 'id'> = {
  title: '',
  kind: 'portfolio',
  category: '로고 · BI/CI',
  clientOrAuthor: '',
  publishedAt: new Date().toISOString().slice(0, 10),
  durationOrReadTime: '제작 기간 3주',
  summary: '',
  content: '',
  metricHighlight: '',
  deliverables: ['심볼 마크', '브랜드 가이드'],
  imageUrl: '',
  customVisualType: 'svg-monogram',
  featured: false,
  published: true,
  tags: ['브랜딩', '로고디자인'],
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  siteData,
  inquiries,
  isSaving,
  lastSavedAt,
  onUpdateSiteData,
  onSaveNow,
  onResetDefaults,
  onUpdateInquiryStatus,
  onDeleteInquiry,
  onExitAdmin,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  // Posts CMS states
  const [postFilter, setPostFilter] = useState<'all' | PostKind>('all');
  const [postQuery, setPostQuery] = useState('');
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [isNewPost, setIsNewPost] = useState(false);
  const [deliverablesInput, setDeliverablesInput] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  // Content editor sub-tab
  const [contentSection, setContentSection] = useState<
    'brand' | 'hero' | 'services' | 'testimonials' | 'contact'
  >('hero');

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: '대시보드 개요', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'posts', label: '게시글 · 포트폴리오', icon: <FileText className="w-4 h-4" /> },
    { id: 'content', label: '텍스트 · 이미지 편집', icon: <PenSquare className="w-4 h-4" /> },
    { id: 'design', label: '테마 · 색상 · 폰트', icon: <Palette className="w-4 h-4" /> },
    { id: 'seo', label: 'SEO · 소셜 미디어', icon: <Globe className="w-4 h-4" /> },
    { id: 'inquiries', label: '프로젝트 문의 관리', icon: <Inbox className="w-4 h-4" /> },
  ];

  const activeTabLabel = navItems.find((n) => n.id === activeTab)?.label ?? '대시보드';

  const portfolioCount = useMemo(
    () => siteData.posts.filter((p) => p.kind === 'portfolio').length,
    [siteData.posts]
  );
  const insightCount = useMemo(
    () => siteData.posts.filter((p) => p.kind === 'insight').length,
    [siteData.posts]
  );
  const newInquiryCount = useMemo(
    () => inquiries.filter((i) => i.status === 'new').length,
    [inquiries]
  );

  const filteredPosts = useMemo(() => {
    return siteData.posts.filter((post) => {
      const matchesKind = postFilter === 'all' || post.kind === postFilter;
      const q = postQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q) ||
        post.clientOrAuthor.toLowerCase().includes(q);
      return matchesKind && matchesQuery;
    });
  }, [siteData.posts, postFilter, postQuery]);

  const openCreatePost = (kind: PostKind = 'portfolio') => {
    const draft: PostItem = {
      ...EMPTY_POST,
      id: `post_${Date.now()}`,
      kind,
      category: kind === 'portfolio' ? '로고 · BI/CI' : '브랜딩 칼럼',
      durationOrReadTime: kind === 'portfolio' ? '제작 기간 3주' : '읽기 4분',
      customVisualType: kind === 'portfolio' ? 'svg-monogram' : 'svg-typography',
    };
    setEditingPost(draft);
    setDeliverablesInput(draft.deliverables.join(', '));
    setTagsInput(draft.tags.join(', '));
    setIsNewPost(true);
    setActiveTab('posts');
  };

  const openEditPost = (post: PostItem) => {
    setEditingPost({ ...post });
    setDeliverablesInput(post.deliverables.join(', '));
    setTagsInput(post.tags.join(', '));
    setIsNewPost(false);
  };

  const handleSavePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost || !editingPost.title.trim()) return;
    const finalized: PostItem = {
      ...editingPost,
      deliverables: deliverablesInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      tags: tagsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const nextPosts = isNewPost
      ? [finalized, ...siteData.posts]
      : siteData.posts.map((p) => (p.id === finalized.id ? finalized : p));

    const nextData = { ...siteData, posts: nextPosts, updatedAt: new Date().toISOString() };
    onUpdateSiteData(nextData);
    onSaveNow(nextData);
    setEditingPost(null);
  };

  const handleDeletePost = (id: string) => {
    const nextData = {
      ...siteData,
      posts: siteData.posts.filter((p) => p.id !== id),
      updatedAt: new Date().toISOString(),
    };
    onUpdateSiteData(nextData);
    onSaveNow(nextData);
  };

  const handleTogglePublished = (id: string) => {
    const nextData = {
      ...siteData,
      posts: siteData.posts.map((p) =>
        p.id === id ? { ...p, published: !p.published } : p
      ),
      updatedAt: new Date().toISOString(),
    };
    onUpdateSiteData(nextData);
    onSaveNow(nextData);
  };

  const applyThemePreset = (preset: ThemePreset) => {
    onUpdateSiteData({
      ...siteData,
      theme: {
        ...siteData.theme,
        presetId: preset.id,
        mode: preset.mode,
        backgroundColor: preset.backgroundColor,
        surfaceColor: preset.surfaceColor,
        surfaceAltColor: preset.surfaceAltColor,
        borderColor: preset.borderColor,
        accentColor: preset.accentColor,
        accentContrastColor: preset.accentContrastColor,
        textColor: preset.textColor,
        mutedTextColor: preset.mutedTextColor,
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const seoTitleLen = siteData.seo.metaTitle.length;
  const seoDescLen = siteData.seo.metaDescription.length;
  const seoScoreItems = [
    { label: '브랜드 메타 제목 (20~60자 권장)', ok: seoTitleLen >= 10 && seoTitleLen <= 65 },
    { label: '검색 설명 문구 (50~160자 권장)', ok: seoDescLen >= 40 && seoDescLen <= 170 },
    { label: '오픈그래프(OG) 공유 이미지 설정', ok: Boolean(siteData.seo.ogImageUrl) },
    { label: '검색엔진 색인(Index) 허용 활성화', ok: siteData.seo.robotsIndex },
    {
      label: '소셜 미디어 채널 1개 이상 연동',
      ok: siteData.socials.some((s) => s.enabled && s.url.trim().length > 0),
    },
  ];

  return (
    <div
      className="min-h-screen flex flex-col lg:flex-row"
      style={{
        backgroundColor: 'var(--ds-bg)',
        color: 'var(--ds-text)',
      }}
    >
      {/* SIDEBAR (Desktop) */}
      <aside
        className="hidden lg:flex lg:w-[264px] shrink-0 border-r flex-col justify-between p-5"
        style={{
          backgroundColor: 'var(--ds-surface)',
          borderColor: 'var(--ds-border)',
        }}
      >
        <div className="space-y-8">
          <div className="flex items-center justify-between px-2">
            <div>
              <div className="font-display text-lg font-bold tracking-tight">
                {siteData.content.brandName}
              </div>
              <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                통합 스튜디오 CMS
              </div>
            </div>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setEditingPost(null);
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer text-left"
                  style={{
                    backgroundColor: active
                      ? 'color-mix(in srgb, var(--ds-accent) 16%, transparent)'
                      : 'transparent',
                    color: active ? 'var(--ds-accent)' : 'var(--ds-text-muted)',
                    borderRadius: 'var(--ds-radius-btn)',
                  }}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.id === 'inquiries' && newInquiryCount > 0 && (
                    <span
                      className="font-mono-tabular text-xs font-semibold"
                      style={{ color: 'var(--ds-accent)' }}
                    >
                      {newInquiryCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-6 border-t" style={{ borderColor: 'var(--ds-border)' }}>
          <button
            type="button"
            onClick={onExitAdmin}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold border cursor-pointer hover:opacity-85"
            style={{
              backgroundColor: 'var(--ds-bg)',
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text)',
              borderRadius: 'var(--ds-radius-btn)',
            }}
          >
            <Eye className="w-3.5 h-3.5" style={{ color: 'var(--ds-accent)' }} />
            웹사이트 미리보기
          </button>

          {confirmReset ? (
            <div
              className="p-3 border space-y-2 text-xs"
              style={{
                backgroundColor: 'var(--ds-bg)',
                borderColor: 'var(--ds-border)',
                borderRadius: 'var(--ds-radius-btn)',
              }}
            >
              <p style={{ color: 'var(--ds-text-muted)' }}>
                모든 텍스트·색상·게시글을 초기 샘플로 되돌릴까요?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                  }}
                  className="flex-1 py-1.5 font-semibold text-white bg-rose-600 rounded cursor-pointer"
                >
                  초기화
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-1.5 border rounded cursor-pointer"
                  style={{ borderColor: 'var(--ds-border)' }}
                >
                  취소
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 text-xs hover:underline cursor-pointer"
              style={{ color: 'var(--ds-text-muted)' }}
            >
              <RotateCcw className="w-3 h-3" />
              기본 샘플 복원
            </button>
          )}
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Admin Header */}
        <header
          className="sticky top-0 z-30 h-16 px-4 md:px-8 border-b flex items-center justify-between gap-4 backdrop-blur-md"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--ds-bg) 90%, transparent)',
            borderColor: 'var(--ds-border)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="관리자 메뉴"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 border rounded-lg cursor-pointer"
              style={{ borderColor: 'var(--ds-border)' }}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
            <div className="text-xs md:text-sm truncate">
              <span style={{ color: 'var(--ds-text-muted)' }}>딩스튜디오 관리자</span>
              <span className="mx-2" style={{ color: 'var(--ds-text-muted)' }}>
                /
              </span>
              <span className="font-semibold">{activeTabLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {lastSavedAt && (
              <span
                className="hidden sm:inline text-xs tabular-nums"
                style={{ color: 'var(--ds-text-muted)' }}
              >
                마지막 저장 {new Date(lastSavedAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
            <button
              type="button"
              onClick={onExitAdmin}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                borderColor: 'var(--ds-border)',
                borderRadius: 'var(--ds-radius-btn)',
              }}
            >
              <Eye className="w-3.5 h-3.5" />
              사이트 보기
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={() => onSaveNow()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'var(--ds-accent)',
                color: 'var(--ds-accent-contrast)',
                borderRadius: 'var(--ds-radius-btn)',
              }}
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? '저장 중...' : '변경사항 저장'}</span>
            </button>
          </div>
        </header>

        {/* Mobile Nav Drawer */}
        {mobileMenuOpen && (
          <div
            className="lg:hidden border-b px-4 py-3 space-y-1"
            style={{
              backgroundColor: 'var(--ds-surface)',
              borderColor: 'var(--ds-border)',
            }}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-sm font-medium text-left cursor-pointer"
                style={{
                  color: activeTab === item.id ? 'var(--ds-accent)' : 'var(--ds-text)',
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* VIEWPORT CONTENT */}
        <main className="flex-1 p-4 md:p-8 max-w-[1200px] w-full mx-auto space-y-8">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl font-bold">스튜디오 통합 관리 대시보드</h1>
                  <p className="text-sm mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                    게시글 작성부터 디자인 색상·폰트 변경, SEO 및 문의 관리를 한 화면에서 제어합니다.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openCreatePost('portfolio')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--ds-accent)',
                      color: 'var(--ds-accent-contrast)',
                      borderRadius: 'var(--ds-radius-btn)',
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    새 작업물 등록
                  </button>
                  <button
                    type="button"
                    onClick={() => openCreatePost('insight')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border cursor-pointer"
                    style={{
                      borderColor: 'var(--ds-border)',
                      backgroundColor: 'var(--ds-surface)',
                      borderRadius: 'var(--ds-radius-btn)',
                    }}
                  >
                    <Plus className="w-3.5 h-3.5" style={{ color: 'var(--ds-accent)' }} />
                    새 인사이트 글쓰기
                  </button>
                </div>
              </div>

              {/* Metrics Row */}
              <div
                className="grid grid-cols-2 lg:grid-cols-4 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  borderColor: 'var(--ds-border)',
                  borderRadius: 'var(--ds-radius-card)',
                }}
              >
                <div className="p-5 border-b lg:border-b-0 border-r" style={{ borderColor: 'var(--ds-border)' }}>
                  <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    등록된 포트폴리오
                  </div>
                  <div className="font-display text-3xl font-bold mt-1 tabular-nums">
                    {portfolioCount}건
                  </div>
                </div>
                <div className="p-5 border-b lg:border-b-0 lg:border-r" style={{ borderColor: 'var(--ds-border)' }}>
                  <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    발행된 인사이트 글
                  </div>
                  <div className="font-display text-3xl font-bold mt-1 tabular-nums">
                    {insightCount}편
                  </div>
                </div>
                <div className="p-5 border-r" style={{ borderColor: 'var(--ds-border)' }}>
                  <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    전체 프로젝트 문의
                  </div>
                  <div className="font-display text-3xl font-bold mt-1 tabular-nums">
                    {inquiries.length}건
                  </div>
                </div>
                <div className="p-5">
                  <div className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    미확인 신규 문의
                  </div>
                  <div
                    className="font-display text-3xl font-bold mt-1 tabular-nums"
                    style={{ color: 'var(--ds-accent)' }}
                  >
                    {newInquiryCount}건
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Inquiries */}
                <div
                  className="lg:col-span-7 border p-6 space-y-4"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold">최근 접수된 프로젝트 문의</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('inquiries')}
                      className="text-xs font-semibold hover:underline cursor-pointer"
                      style={{ color: 'var(--ds-accent)' }}
                    >
                      전체 보기
                    </button>
                  </div>

                  {inquiries.length === 0 ? (
                    <p className="text-sm py-8 text-center" style={{ color: 'var(--ds-text-muted)' }}>
                      아직 접수된 문의가 없습니다.
                    </p>
                  ) : (
                    <div className="divide-y" style={{ borderColor: 'var(--ds-border)' }}>
                      {inquiries.slice(0, 4).map((inq) => (
                        <div
                          key={inq.id}
                          className="py-3.5 flex items-center justify-between gap-4"
                          style={{ borderColor: 'var(--ds-border)' }}
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold truncate">
                              {inq.name} {inq.company ? `· ${inq.company}` : ''}
                            </div>
                            <div className="text-xs truncate" style={{ color: 'var(--ds-text-muted)' }}>
                              {inq.serviceType} · {inq.budget}
                            </div>
                          </div>
                          <span
                            className="text-xs font-semibold whitespace-nowrap shrink-0"
                            style={{
                              color:
                                inq.status === 'new'
                                  ? 'var(--ds-accent)'
                                  : inq.status === 'consulting'
                                  ? '#F59E0B'
                                  : '#10B981',
                            }}
                          >
                            {inq.status === 'new'
                              ? '신규 접수'
                              : inq.status === 'consulting'
                              ? '상담 진행중'
                              : '완료'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* SEO & Readiness Checklist */}
                <div
                  className="lg:col-span-5 border p-6 space-y-4"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-base font-bold">SEO · 소셜 연동 상태</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('seo')}
                      className="text-xs font-semibold hover:underline cursor-pointer"
                      style={{ color: 'var(--ds-accent)' }}
                    >
                      설정하기
                    </button>
                  </div>

                  <div className="space-y-3">
                    {seoScoreItems.map((check, i) => (
                      <div key={i} className="flex items-center justify-between gap-3 text-xs">
                        <span style={{ color: 'var(--ds-text-muted)' }}>{check.label}</span>
                        <span
                          className="font-semibold whitespace-nowrap shrink-0"
                          style={{ color: check.ok ? '#10B981' : '#F59E0B' }}
                        >
                          {check.ok ? '적용됨' : '점검 필요'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: POSTS & PORTFOLIO CMS */}
          {activeTab === 'posts' && (
            <div className="space-y-6">
              {editingPost ? (
                /* POST EDITOR FORM */
                <form
                  onSubmit={handleSavePost}
                  className="border p-6 md:p-8 space-y-6"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <div className="flex items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--ds-border)' }}>
                    <h2 className="font-display text-xl font-bold">
                      {isNewPost ? '새 게시글 / 작업물 작성' : '게시글 수정'}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setEditingPost(null)}
                      className="p-2 border cursor-pointer"
                      style={{
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">게시글 유형</label>
                      <select
                        value={editingPost.kind}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            kind: e.target.value as PostKind,
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        <option value="portfolio">포트폴리오 (작업물)</option>
                        <option value="insight">인사이트 (블로그 칼럼)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">카테고리</label>
                      <input
                        type="text"
                        value={editingPost.category}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, category: e.target.value })
                        }
                        placeholder="예: 로고 · BI/CI 또는 웹사이트 제작"
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        {editingPost.kind === 'portfolio' ? '클라이언트명' : '작성자명'}
                      </label>
                      <input
                        type="text"
                        value={editingPost.clientOrAuthor}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            clientOrAuthor: e.target.value,
                          })
                        }
                        placeholder="예: 아메시스트 글로벌"
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">제목</label>
                    <input
                      type="text"
                      required
                      value={editingPost.title}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, title: e.target.value })
                      }
                      placeholder="프로젝트 또는 게시글 제목을 입력하세요"
                      className="w-full px-3.5 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">발행일</label>
                      <input
                        type="date"
                        value={editingPost.publishedAt}
                        onChange={(e) =>
                          setEditingPost({ ...editingPost, publishedAt: e.target.value })
                        }
                        className="w-full px-3 py-2.5 text-sm border tabular-nums"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        {editingPost.kind === 'portfolio' ? '제작 기간' : '예상 읽기 시간'}
                      </label>
                      <input
                        type="text"
                        value={editingPost.durationOrReadTime}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            durationOrReadTime: e.target.value,
                          })
                        }
                        placeholder="예: 제작 기간 4주 / 읽기 4분"
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        핵심 성과 / 서브 하이라이트
                      </label>
                      <input
                        type="text"
                        value={editingPost.metricHighlight}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            metricHighlight: e.target.value,
                          })
                        }
                        placeholder="예: 문의 전환율 +140% 개선"
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>

                  <ImageSelector
                    label="대표 커버 이미지"
                    value={editingPost.imageUrl}
                    onChange={(url) => setEditingPost({ ...editingPost, imageUrl: url })}
                    helperText="이미지를 비워두면 아래에서 선택한 맞춤형 SVG 벡터 그래픽이 자동으로 표시됩니다."
                  />

                  {!editingPost.imageUrl && (
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        대체 벡터 아트워크 스타일 (이미지 미지정 시)
                      </label>
                      <select
                        value={editingPost.customVisualType}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            customVisualType: e.target.value as CustomVisualType,
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        <option value="svg-monogram">기하학 로고 모노그램 그리드</option>
                        <option value="svg-wireframe">웹사이트 벤토 와이어프레임</option>
                        <option value="svg-grid">UX 아키텍처 다이어그램</option>
                        <option value="svg-typography">에디토리얼 타이포그래피 스페시멘</option>
                      </select>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">요약 설명 (카드 노출)</label>
                    <textarea
                      rows={2}
                      value={editingPost.summary}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, summary: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">상세 본문 내용</label>
                    <textarea
                      rows={6}
                      value={editingPost.content}
                      onChange={(e) =>
                        setEditingPost({ ...editingPost, content: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        산출물 / 핵심 키워드 (쉼표로 구분)
                      </label>
                      <input
                        type="text"
                        value={deliverablesInput}
                        onChange={(e) => setDeliverablesInput(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">
                        검색 태그 (쉼표로 구분)
                      </label>
                      <input
                        type="text"
                        value={tagsInput}
                        onChange={(e) => setTagsInput(e.target.value)}
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t" style={{ borderColor: 'var(--ds-border)' }}>
                    <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editingPost.published}
                        onChange={(e) =>
                          setEditingPost({
                            ...editingPost,
                            published: e.target.checked,
                          })
                        }
                        className="w-4 h-4 accent-violet-500"
                      />
                      <span>즉시 웹사이트에 공개 발행</span>
                    </label>

                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setEditingPost(null)}
                        className="px-4 py-2 text-xs font-medium border cursor-pointer"
                        style={{
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        취소
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--ds-accent)',
                          color: 'var(--ds-accent-contrast)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        게시글 저장하기
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                /* POSTS LIST VIEW */
                <>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h1 className="font-display text-2xl font-bold">게시글 · 포트폴리오 관리</h1>
                      <p className="text-sm mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                        새로운 포트폴리오 작업물이나 브랜드 인사이트 게시글을 손쉽게 작성·수정·비공개 전환할 수 있습니다.
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => openCreatePost('portfolio')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold cursor-pointer"
                        style={{
                          backgroundColor: 'var(--ds-accent)',
                          color: 'var(--ds-accent-contrast)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        <Plus className="w-3.5 h-3.5" />
                        새 작업물
                      </button>
                      <button
                        type="button"
                        onClick={() => openCreatePost('insight')}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border cursor-pointer"
                        style={{
                          borderColor: 'var(--ds-border)',
                          backgroundColor: 'var(--ds-surface)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        <Plus className="w-3.5 h-3.5" style={{ color: 'var(--ds-accent)' }} />
                        새 게시글
                      </button>
                    </div>
                  </div>

                  {/* Filter & Search Bar */}
                  <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                    <div
                      className="inline-flex p-1 border self-start"
                      style={{
                        backgroundColor: 'var(--ds-surface)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    >
                      {(
                        [
                          { id: 'all', label: '전체' },
                          { id: 'portfolio', label: '포트폴리오' },
                          { id: 'insight', label: '인사이트' },
                        ] as const
                      ).map((tab) => (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPostFilter(tab.id)}
                          className="px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                          style={{
                            backgroundColor:
                              postFilter === tab.id ? 'var(--ds-accent)' : 'transparent',
                            color:
                              postFilter === tab.id
                                ? 'var(--ds-accent-contrast)'
                                : 'var(--ds-text-muted)',
                            borderRadius: '6px',
                          }}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>

                    <div className="relative w-full sm:w-72">
                      <Search
                        className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2"
                        style={{ color: 'var(--ds-text-muted)' }}
                      />
                      <input
                        type="text"
                        value={postQuery}
                        onChange={(e) => setPostQuery(e.target.value)}
                        placeholder="제목, 카테고리, 클라이언트 검색"
                        className="w-full pl-9 pr-3 py-2 text-xs border focus:outline-none focus:ring-2 focus:ring-violet-500"
                        style={{
                          backgroundColor: 'var(--ds-surface)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>

                  {/* Posts Table */}
                  <div
                    className="border overflow-x-auto"
                    style={{
                      backgroundColor: 'var(--ds-surface)',
                      borderColor: 'var(--ds-border)',
                      borderRadius: 'var(--ds-radius-card)',
                    }}
                  >
                    {filteredPosts.length === 0 ? (
                      <div className="py-12 text-center space-y-3">
                        <p className="text-sm" style={{ color: 'var(--ds-text-muted)' }}>
                          조건에 맞는 게시글이 없습니다.
                        </p>
                        <button
                          type="button"
                          onClick={() => openCreatePost('portfolio')}
                          className="text-xs font-semibold underline cursor-pointer"
                          style={{ color: 'var(--ds-accent)' }}
                        >
                          첫 게시글 작성하기
                        </button>
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                          <tr
                            className="border-b text-xs"
                            style={{
                              borderColor: 'var(--ds-border)',
                              color: 'var(--ds-text-muted)',
                            }}
                          >
                            <th className="py-3.5 px-4 font-medium">미리보기 · 제목</th>
                            <th className="py-3.5 px-4 font-medium">구분 · 카테고리</th>
                            <th className="py-3.5 px-4 font-medium">발행일</th>
                            <th className="py-3.5 px-4 font-medium">공개 상태</th>
                            <th className="py-3.5 px-4 font-medium text-right">관리</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y text-sm" style={{ borderColor: 'var(--ds-border)' }}>
                          {filteredPosts.map((post) => (
                            <tr key={post.id} style={{ borderColor: 'var(--ds-border)' }}>
                              <td className="py-3 px-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-14 h-10 shrink-0 rounded overflow-hidden border" style={{ borderColor: 'var(--ds-border)' }}>
                                    <VisualFrame
                                      imageUrl={post.imageUrl}
                                      customVisualType={post.customVisualType}
                                      title={post.title}
                                      aspectClass="w-full h-full"
                                    />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="font-semibold truncate max-w-[320px]">
                                      {post.title}
                                    </div>
                                    <div className="text-xs truncate" style={{ color: 'var(--ds-text-muted)' }}>
                                      {post.clientOrAuthor}
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3 px-4 text-xs whitespace-nowrap">
                                <span style={{ color: 'var(--ds-accent)' }}>
                                  {post.kind === 'portfolio' ? '포트폴리오' : '인사이트'}
                                </span>
                                <span className="mx-1.5" style={{ color: 'var(--ds-text-muted)' }}>
                                  ·
                                </span>
                                <span style={{ color: 'var(--ds-text-muted)' }}>{post.category}</span>
                              </td>
                              <td
                                className="py-3 px-4 text-xs tabular-nums whitespace-nowrap"
                                style={{ color: 'var(--ds-text-muted)' }}
                              >
                                {post.publishedAt}
                              </td>
                              <td className="py-3 px-4">
                                <button
                                  type="button"
                                  onClick={() => handleTogglePublished(post.id)}
                                  className="text-xs font-semibold cursor-pointer hover:underline"
                                  style={{
                                    color: post.published ? '#10B981' : 'var(--ds-text-muted)',
                                  }}
                                >
                                  {post.published ? '발행됨' : '임시저장'}
                                </button>
                              </td>
                              <td className="py-3 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => openEditPost(post)}
                                    className="px-2.5 py-1.5 text-xs font-medium border cursor-pointer"
                                    style={{
                                      borderColor: 'var(--ds-border)',
                                      borderRadius: '6px',
                                    }}
                                  >
                                    편집
                                  </button>
                                  <button
                                    type="button"
                                    aria-label="삭제"
                                    onClick={() => handleDeletePost(post.id)}
                                    className="p-1.5 text-rose-400 border cursor-pointer"
                                    style={{
                                      borderColor: 'var(--ds-border)',
                                      borderRadius: '6px',
                                    }}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* TAB 3: CONTENT & IMAGE EDITOR */}
          {activeTab === 'content' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold">텍스트 · 이미지 콘텐츠 편집</h1>
                <p className="text-sm mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                  브랜드 로고부터 히어로 카피, 서비스 단가, 고객 후기까지 웹사이트의 모든 문구와 이미지를 자유롭게 수정하세요.
                </p>
              </div>

              <div
                className="inline-flex flex-wrap gap-1 p-1 border"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  borderColor: 'var(--ds-border)',
                  borderRadius: 'var(--ds-radius-btn)',
                }}
              >
                {(
                  [
                    { id: 'hero', label: '히어로 · KPI 지표' },
                    { id: 'brand', label: '브랜드 로고 · 푸터' },
                    { id: 'services', label: '서비스 01–04' },
                    { id: 'testimonials', label: '고객 후기' },
                    { id: 'contact', label: '오피스 · 연락처' },
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setContentSection(sub.id)}
                    className="px-3.5 py-2 text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor:
                        contentSection === sub.id ? 'var(--ds-accent)' : 'transparent',
                      color:
                        contentSection === sub.id
                          ? 'var(--ds-accent-contrast)'
                          : 'var(--ds-text-muted)',
                      borderRadius: '6px',
                    }}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {/* Hero & KPIs */}
              {contentSection === 'hero' && (
                <div
                  className="border p-6 space-y-5"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">상단 위치 라벨</label>
                      <input
                        type="text"
                        value={siteData.content.hero.locationLabel}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            content: {
                              ...siteData.content,
                              hero: { ...siteData.content.hero, locationLabel: e.target.value },
                            },
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">히어로 소제목(키커)</label>
                      <input
                        type="text"
                        value={siteData.content.hero.kicker}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            content: {
                              ...siteData.content,
                              hero: { ...siteData.content.hero, kicker: e.target.value },
                            },
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">메인 헤드라인</label>
                    <input
                      type="text"
                      value={siteData.content.hero.headline}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          content: {
                            ...siteData.content,
                            hero: { ...siteData.content.hero, headline: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">히어로 소개 본문</label>
                    <textarea
                      rows={3}
                      value={siteData.content.hero.subheadline}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          content: {
                            ...siteData.content,
                            hero: { ...siteData.content.hero, subheadline: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">주 CTA 버튼 문구</label>
                      <input
                        type="text"
                        value={siteData.content.hero.primaryCtaLabel}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            content: {
                              ...siteData.content,
                              hero: { ...siteData.content.hero, primaryCtaLabel: e.target.value },
                            },
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">보조 링크 문구</label>
                      <input
                        type="text"
                        value={siteData.content.hero.secondaryCtaLabel}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            content: {
                              ...siteData.content,
                              hero: {
                                ...siteData.content.hero,
                                secondaryCtaLabel: e.target.value,
                              },
                            },
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>

                  <ImageSelector
                    label="히어로 대표 비주얼 이미지"
                    value={siteData.content.hero.heroImageUrl}
                    onChange={(url) =>
                      onUpdateSiteData({
                        ...siteData,
                        content: {
                          ...siteData.content,
                          hero: { ...siteData.content.hero, heroImageUrl: url },
                        },
                      })
                    }
                  />

                  <div className="pt-4 border-t space-y-3" style={{ borderColor: 'var(--ds-border)' }}>
                    <div className="text-xs font-semibold">하단 4개 핵심 성과 지표</div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {siteData.content.stats.map((stat, idx) => (
                        <div
                          key={stat.id}
                          className="p-4 border space-y-2"
                          style={{
                            backgroundColor: 'var(--ds-bg)',
                            borderColor: 'var(--ds-border)',
                            borderRadius: 'var(--ds-radius-btn)',
                          }}
                        >
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={stat.value}
                              onChange={(e) => {
                                const next = [...siteData.content.stats];
                                next[idx] = { ...stat, value: e.target.value };
                                onUpdateSiteData({
                                  ...siteData,
                                  content: { ...siteData.content, stats: next },
                                });
                              }}
                              placeholder="수치"
                              className="px-2.5 py-1.5 text-sm font-bold border"
                              style={{
                                backgroundColor: 'var(--ds-surface)',
                                borderColor: 'var(--ds-border)',
                                borderRadius: '6px',
                              }}
                            />
                            <input
                              type="text"
                              value={stat.label}
                              onChange={(e) => {
                                const next = [...siteData.content.stats];
                                next[idx] = { ...stat, label: e.target.value };
                                onUpdateSiteData({
                                  ...siteData,
                                  content: { ...siteData.content, stats: next },
                                });
                              }}
                              placeholder="지표명"
                              className="px-2.5 py-1.5 text-xs border"
                              style={{
                                backgroundColor: 'var(--ds-surface)',
                                borderColor: 'var(--ds-border)',
                                borderRadius: '6px',
                              }}
                            />
                          </div>
                          <input
                            type="text"
                            value={stat.detail}
                            onChange={(e) => {
                              const next = [...siteData.content.stats];
                              next[idx] = { ...stat, detail: e.target.value };
                              onUpdateSiteData({
                                ...siteData,
                                content: { ...siteData.content, stats: next },
                              });
                            }}
                            placeholder="설명"
                            className="w-full px-2.5 py-1.5 text-xs border"
                            style={{
                              backgroundColor: 'var(--ds-surface)',
                              borderColor: 'var(--ds-border)',
                              borderRadius: '6px',
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Brand & Footer */}
              {contentSection === 'brand' && (
                <div
                  className="border p-6 space-y-5"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">브랜드명 (한글)</label>
                      <input
                        type="text"
                        value={siteData.content.brandName}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            content: { ...siteData.content, brandName: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">헤더 로고 형태</label>
                      <select
                        value={siteData.content.logoType}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            content: {
                              ...siteData.content,
                              logoType: e.target.value as 'text' | 'image',
                            },
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        <option value="text">타이포그래피 워드마크 (텍스트)</option>
                        <option value="image">커스텀 로고 이미지 업로드</option>
                      </select>
                    </div>
                  </div>

                  {siteData.content.logoType === 'image' && (
                    <ImageSelector
                      label="헤더 로고 이미지"
                      value={siteData.content.logoImageUrl}
                      onChange={(url) =>
                        onUpdateSiteData({
                          ...siteData,
                          content: { ...siteData.content, logoImageUrl: url },
                        })
                      }
                      helperText="투명 배경 PNG 또는 SVG 파일을 업로드하면 헤더에 로고 이미지가 표시됩니다."
                    />
                  )}

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">푸터 슬로건</label>
                    <input
                      type="text"
                      value={siteData.content.footer.tagline}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          content: {
                            ...siteData.content,
                            footer: { ...siteData.content.footer, tagline: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">사업자 정보</label>
                    <input
                      type="text"
                      value={siteData.content.footer.businessInfo}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          content: {
                            ...siteData.content,
                            footer: { ...siteData.content.footer, businessInfo: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1.5">카피라이트 문구</label>
                    <input
                      type="text"
                      value={siteData.content.footer.copyright}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          content: {
                            ...siteData.content,
                            footer: { ...siteData.content.footer, copyright: e.target.value },
                          },
                        })
                      }
                      className="w-full px-3 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Services Editor */}
              {contentSection === 'services' && (
                <div className="space-y-4">
                  {siteData.content.services.map((srv, idx) => (
                    <div
                      key={srv.id}
                      className="border p-5 space-y-4"
                      style={{
                        backgroundColor: 'var(--ds-surface)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-card)',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-sm font-bold" style={{ color: 'var(--ds-accent)' }}>
                          서비스 {srv.number}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={srv.title}
                          onChange={(e) => {
                            const next = [...siteData.content.services];
                            next[idx] = { ...srv, title: e.target.value };
                            onUpdateSiteData({
                              ...siteData,
                              content: { ...siteData.content, services: next },
                            });
                          }}
                          className="px-3 py-2 text-sm font-semibold border"
                          style={{
                            backgroundColor: 'var(--ds-bg)',
                            borderColor: 'var(--ds-border)',
                            borderRadius: 'var(--ds-radius-btn)',
                          }}
                        />
                        <input
                          type="text"
                          value={srv.timeline}
                          onChange={(e) => {
                            const next = [...siteData.content.services];
                            next[idx] = { ...srv, timeline: e.target.value };
                            onUpdateSiteData({
                              ...siteData,
                              content: { ...siteData.content, services: next },
                            });
                          }}
                          placeholder="기간"
                          className="px-3 py-2 text-sm border"
                          style={{
                            backgroundColor: 'var(--ds-bg)',
                            borderColor: 'var(--ds-border)',
                            borderRadius: 'var(--ds-radius-btn)',
                          }}
                        />
                        <input
                          type="text"
                          value={srv.startingPrice}
                          onChange={(e) => {
                            const next = [...siteData.content.services];
                            next[idx] = { ...srv, startingPrice: e.target.value };
                            onUpdateSiteData({
                              ...siteData,
                              content: { ...siteData.content, services: next },
                            });
                          }}
                          placeholder="시작 비용"
                          className="px-3 py-2 text-sm border"
                          style={{
                            backgroundColor: 'var(--ds-bg)',
                            borderColor: 'var(--ds-border)',
                            borderRadius: 'var(--ds-radius-btn)',
                          }}
                        />
                      </div>
                      <input
                        type="text"
                        value={srv.subtitle}
                        onChange={(e) => {
                          const next = [...siteData.content.services];
                          next[idx] = { ...srv, subtitle: e.target.value };
                          onUpdateSiteData({
                            ...siteData,
                            content: { ...siteData.content, services: next },
                          });
                        }}
                        className="w-full px-3 py-2 text-xs border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                      <textarea
                        rows={2}
                        value={srv.description}
                        onChange={(e) => {
                          const next = [...siteData.content.services];
                          next[idx] = { ...srv, description: e.target.value };
                          onUpdateSiteData({
                            ...siteData,
                            content: { ...siteData.content, services: next },
                          });
                        }}
                        className="w-full px-3 py-2 text-xs border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Testimonials Editor */}
              {contentSection === 'testimonials' && (
                <div className="space-y-4">
                  {siteData.content.testimonials.map((t, idx) => (
                    <div
                      key={t.id}
                      className="border p-5 space-y-3"
                      style={{
                        backgroundColor: 'var(--ds-surface)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-card)',
                      }}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={t.authorName}
                          onChange={(e) => {
                            const next = [...siteData.content.testimonials];
                            next[idx] = { ...t, authorName: e.target.value };
                            onUpdateSiteData({
                              ...siteData,
                              content: { ...siteData.content, testimonials: next },
                            });
                          }}
                          placeholder="고객명"
                          className="px-3 py-2 text-sm border"
                          style={{
                            backgroundColor: 'var(--ds-bg)',
                            borderColor: 'var(--ds-border)',
                            borderRadius: 'var(--ds-radius-btn)',
                          }}
                        />
                        <input
                          type="text"
                          value={t.authorRole}
                          onChange={(e) => {
                            const next = [...siteData.content.testimonials];
                            next[idx] = { ...t, authorRole: e.target.value };
                            onUpdateSiteData({
                              ...siteData,
                              content: { ...siteData.content, testimonials: next },
                            });
                          }}
                          placeholder="직책"
                          className="px-3 py-2 text-sm border"
                          style={{
                            backgroundColor: 'var(--ds-bg)',
                            borderColor: 'var(--ds-border)',
                            borderRadius: 'var(--ds-radius-btn)',
                          }}
                        />
                        <input
                          type="text"
                          value={t.company}
                          onChange={(e) => {
                            const next = [...siteData.content.testimonials];
                            next[idx] = { ...t, company: e.target.value };
                            onUpdateSiteData({
                              ...siteData,
                              content: { ...siteData.content, testimonials: next },
                            });
                          }}
                          placeholder="회사명"
                          className="px-3 py-2 text-sm border"
                          style={{
                            backgroundColor: 'var(--ds-bg)',
                            borderColor: 'var(--ds-border)',
                            borderRadius: 'var(--ds-radius-btn)',
                          }}
                        />
                      </div>
                      <textarea
                        rows={2}
                        value={t.quote}
                        onChange={(e) => {
                          const next = [...siteData.content.testimonials];
                          next[idx] = { ...t, quote: e.target.value };
                          onUpdateSiteData({
                            ...siteData,
                            content: { ...siteData.content, testimonials: next },
                          });
                        }}
                        className="w-full px-3 py-2 text-xs border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                      <input
                        type="text"
                        value={t.outcome}
                        onChange={(e) => {
                          const next = [...siteData.content.testimonials];
                          next[idx] = { ...t, outcome: e.target.value };
                          onUpdateSiteData({
                            ...siteData,
                            content: { ...siteData.content, testimonials: next },
                          });
                        }}
                        placeholder="성과 요약"
                        className="w-full px-3 py-2 text-xs border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {/* Contact Editor */}
              {contentSection === 'contact' && (
                <div
                  className="border p-6 space-y-4"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">대표 이메일</label>
                      <input
                        type="email"
                        value={siteData.content.contactSection.email}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            content: {
                              ...siteData.content,
                              contactSection: {
                                ...siteData.content.contactSection,
                                email: e.target.value,
                              },
                            },
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1.5">전화번호</label>
                      <input
                        type="text"
                        value={siteData.content.contactSection.phone}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            content: {
                              ...siteData.content,
                              contactSection: {
                                ...siteData.content.contactSection,
                                phone: e.target.value,
                              },
                            },
                          })
                        }
                        className="w-full px-3 py-2.5 text-sm border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">스튜디오 주소</label>
                    <input
                      type="text"
                      value={siteData.content.contactSection.address}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          content: {
                            ...siteData.content,
                            contactSection: {
                              ...siteData.content.contactSection,
                              address: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">상담 운영 시간</label>
                    <input
                      type="text"
                      value={siteData.content.contactSection.businessHours}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          content: {
                            ...siteData.content,
                            contactSection: {
                              ...siteData.content.contactSection,
                              businessHours: e.target.value,
                            },
                          },
                        })
                      }
                      className="w-full px-3 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: DESIGN, THEME, COLORS & FONTS CUSTOMIZER */}
          {activeTab === 'design' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-bold">테마 · 색상 · 폰트 커스터마이징</h1>
                <p className="text-sm mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                  선택한 색상과 서체는 즉시 전체 웹사이트에 반영됩니다. 기본 블랙 & 퍼플 테마를 포함해 자유롭게 조합해 보세요.
                </p>
              </div>

              {/* Theme Presets */}
              <div className="space-y-3">
                <div className="text-xs font-semibold">큐레이션 테마 프리셋</div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {THEME_PRESETS.map((preset) => {
                    const active = siteData.theme.presetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyThemePreset(preset)}
                        className="p-4 border text-left transition-all cursor-pointer space-y-3"
                        style={{
                          backgroundColor: 'var(--ds-surface)',
                          borderColor: active ? 'var(--ds-accent)' : 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-card)',
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-5 h-5 rounded-full border"
                              style={{
                                backgroundColor: preset.backgroundColor,
                                borderColor: 'rgba(255,255,255,0.2)',
                              }}
                            />
                            <span
                              className="w-5 h-5 rounded-full"
                              style={{ backgroundColor: preset.accentColor }}
                            />
                          </div>
                          {active && (
                            <Check className="w-4 h-4" style={{ color: 'var(--ds-accent)' }} />
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-bold">{preset.name}</div>
                          <div className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--ds-text-muted)' }}>
                            {preset.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fine-grain Color Pickers + Font & Shape Controls */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div
                  className="lg:col-span-6 border p-6 space-y-5"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <div className="text-sm font-bold">세부 컬러 커스터마이징</div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {(
                      [
                        { key: 'backgroundColor', label: '배경 색상 (Canvas)' },
                        { key: 'surfaceColor', label: '카드/패널 표면색' },
                        { key: 'accentColor', label: '포인트 액센트 (보라색)' },
                        { key: 'textColor', label: '기본 텍스트 색상' },
                      ] as const
                    ).map((item) => (
                      <div
                        key={item.key}
                        className="p-3 border flex items-center justify-between gap-3"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        <div>
                          <div className="text-xs font-medium">{item.label}</div>
                          <div className="font-mono-tabular text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                            {siteData.theme[item.key]}
                          </div>
                        </div>
                        <input
                          type="color"
                          value={siteData.theme[item.key]}
                          onChange={(e) =>
                            onUpdateSiteData({
                              ...siteData,
                              theme: {
                                ...siteData.theme,
                                presetId: 'custom',
                                [item.key]: e.target.value,
                              },
                            })
                          }
                          className="w-9 h-9 rounded border-0 bg-transparent cursor-pointer"
                        />
                      </div>
                    ))}
                  </div>

                  {/* Quick Violet Shades */}
                  <div className="space-y-2">
                    <div className="text-xs font-medium" style={{ color: 'var(--ds-text-muted)' }}>
                      추천 보라색 포인트 스펙트럼
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: '로얄 바이올렛', hex: '#8B5CF6' },
                        { label: '딥 아메시스트', hex: '#9333EA' },
                        { label: '일렉트릭 퍼플', hex: '#7C3AED' },
                        { label: '라벤더 미스트', hex: '#A78BFA' },
                        { label: '플럼 마젠타', hex: '#C026D3' },
                      ].map((swatch) => (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() =>
                            onUpdateSiteData({
                              ...siteData,
                              theme: { ...siteData.theme, accentColor: swatch.hex },
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border cursor-pointer"
                          style={{
                            borderColor:
                              siteData.theme.accentColor.toLowerCase() === swatch.hex.toLowerCase()
                                ? 'var(--ds-accent)'
                                : 'var(--ds-border)',
                            backgroundColor: 'var(--ds-bg)',
                            borderRadius: 'var(--ds-radius-btn)',
                          }}
                        >
                          <span
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: swatch.hex }}
                          />
                          <span>{swatch.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Typography & Radius */}
                <div
                  className="lg:col-span-6 border p-6 space-y-5"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <div className="text-sm font-bold">폰트 조합 · 비율 · 라운드 스타일</div>

                  <div className="space-y-2.5">
                    <label className="block text-xs font-medium">한글 · 영문 타이포그래피 페어링</label>
                    <div className="space-y-2">
                      {FONT_PAIRINGS.map((font) => {
                        const active = siteData.theme.fontPairingId === font.id;
                        return (
                          <button
                            key={font.id}
                            type="button"
                            onClick={() =>
                              onUpdateSiteData({
                                ...siteData,
                                theme: { ...siteData.theme, fontPairingId: font.id },
                              })
                            }
                            className="w-full p-3 border text-left flex items-center justify-between gap-3 cursor-pointer"
                            style={{
                              backgroundColor: 'var(--ds-bg)',
                              borderColor: active ? 'var(--ds-accent)' : 'var(--ds-border)',
                              borderRadius: 'var(--ds-radius-btn)',
                            }}
                          >
                            <div>
                              <div className="text-xs font-bold">{font.name}</div>
                              <div className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                                {font.description}
                              </div>
                            </div>
                            {active && (
                              <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--ds-accent)' }} />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                        <span>전체 폰트 크기 배율</span>
                        <span className="font-mono-tabular">
                          {Math.round(siteData.theme.fontScale * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.9}
                        max={1.12}
                        step={0.02}
                        value={siteData.theme.fontScale}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            theme: {
                              ...siteData.theme,
                              fontScale: parseFloat(e.target.value),
                            },
                          })
                        }
                        className="w-full accent-violet-500 cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-medium mb-1.5">모서리 라운드 스타일</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'sharp', label: '직각' },
                            { id: 'soft', label: '모던' },
                            { id: 'rounded', label: '라운드' },
                          ] as Array<{ id: BorderRadiusStyle; label: string }>
                        ).map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() =>
                              onUpdateSiteData({
                                ...siteData,
                                theme: { ...siteData.theme, borderRadiusStyle: r.id },
                              })
                            }
                            className="py-2 text-xs font-medium border cursor-pointer"
                            style={{
                              backgroundColor:
                                siteData.theme.borderRadiusStyle === r.id
                                  ? 'var(--ds-accent)'
                                  : 'var(--ds-bg)',
                              color:
                                siteData.theme.borderRadiusStyle === r.id
                                  ? 'var(--ds-accent-contrast)'
                                  : 'var(--ds-text-muted)',
                              borderColor: 'var(--ds-border)',
                              borderRadius: 'var(--ds-radius-btn)',
                            }}
                          >
                            {r.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: SEO & SOCIAL MEDIA INTEGRATION */}
          {activeTab === 'seo' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-display text-2xl font-bold">SEO 도구 · 소셜 미디어 연동</h1>
                <p className="text-sm mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                  검색엔진 메타 태그를 편집하고 구글 검색 결과 및 카카오톡·SNS 공유 미리보기를 실시간으로 점검하세요.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* SEO Editor */}
                <div
                  className="lg:col-span-7 border p-6 space-y-5"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <h2 className="font-display text-base font-bold">검색엔진 최적화 (Meta & OpenGraph)</h2>

                  <div>
                    <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                      <span>메타 타이틀 (Title)</span>
                      <span
                        className="font-mono-tabular"
                        style={{ color: seoTitleLen > 60 ? '#F59E0B' : 'var(--ds-text-muted)' }}
                      >
                        {seoTitleLen} / 60자 권장
                      </span>
                    </div>
                    <input
                      type="text"
                      value={siteData.seo.metaTitle}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          seo: { ...siteData.seo, metaTitle: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                      <span>메타 설명 (Meta Description)</span>
                      <span
                        className="font-mono-tabular"
                        style={{ color: seoDescLen > 160 ? '#F59E0B' : 'var(--ds-text-muted)' }}
                      >
                        {seoDescLen} / 160자 권장
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={siteData.seo.metaDescription}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          seo: { ...siteData.seo, metaDescription: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2.5 text-sm border"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium mb-1.5">핵심 검색 키워드</label>
                      <input
                        type="text"
                        value={siteData.seo.keywords}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            seo: { ...siteData.seo, keywords: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2.5 text-xs border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium mb-1.5">대표 도메인 URL</label>
                      <input
                        type="url"
                        value={siteData.seo.siteUrl}
                        onChange={(e) =>
                          onUpdateSiteData({
                            ...siteData,
                            seo: { ...siteData.seo, siteUrl: e.target.value },
                          })
                        }
                        className="w-full px-3 py-2.5 text-xs border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      />
                    </div>
                  </div>

                  <ImageSelector
                    label="소셜 공유(OpenGraph) 대표 썸네일"
                    value={siteData.seo.ogImageUrl}
                    onChange={(url) =>
                      onUpdateSiteData({
                        ...siteData,
                        seo: { ...siteData.seo, ogImageUrl: url },
                      })
                    }
                  />

                  <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                    <input
                      type="checkbox"
                      checked={siteData.seo.robotsIndex}
                      onChange={(e) =>
                        onUpdateSiteData({
                          ...siteData,
                          seo: { ...siteData.seo, robotsIndex: e.target.checked },
                        })
                      }
                      className="w-4 h-4 accent-violet-500"
                    />
                    <span>검색엔진 로봇 색인 허용 (index, follow)</span>
                  </label>
                </div>

                {/* Live Previews */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Google Search Preview */}
                  <div
                    className="border p-5 space-y-3"
                    style={{
                      backgroundColor: 'var(--ds-surface)',
                      borderColor: 'var(--ds-border)',
                      borderRadius: 'var(--ds-radius-card)',
                    }}
                  >
                    <div className="text-xs font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                      Google 검색 결과 실시간 미리보기
                    </div>
                    <div
                      className="p-4 border space-y-1"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    >
                      <div className="text-[11px] truncate" style={{ color: 'var(--ds-text-muted)' }}>
                        {siteData.seo.siteUrl}
                      </div>
                      <div className="text-base font-medium text-violet-400 leading-snug">
                        {siteData.seo.metaTitle || '제목 미입력'}
                      </div>
                      <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--ds-text-muted)' }}>
                        {siteData.seo.metaDescription || '설명 문구를 입력하면 검색 스니펫이 표시됩니다.'}
                      </p>
                    </div>
                  </div>

                  {/* Social Share OpenGraph Preview */}
                  <div
                    className="border p-5 space-y-3"
                    style={{
                      backgroundColor: 'var(--ds-surface)',
                      borderColor: 'var(--ds-border)',
                      borderRadius: 'var(--ds-radius-card)',
                    }}
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--ds-text-muted)' }}>
                      <Share2 className="w-3.5 h-3.5" style={{ color: 'var(--ds-accent)' }} />
                      <span>카카오톡 · 소셜 공유 카드 미리보기</span>
                    </div>
                    <div
                      className="border overflow-hidden"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    >
                      <VisualFrame
                        imageUrl={siteData.seo.ogImageUrl}
                        customVisualType="svg-wireframe"
                        title={siteData.seo.ogTitle || siteData.seo.metaTitle}
                        aspectClass="aspect-[16/9]"
                      />
                      <div className="p-3.5 space-y-1">
                        <div className="text-xs font-bold truncate">
                          {siteData.seo.ogTitle || siteData.seo.metaTitle}
                        </div>
                        <div className="text-[11px] line-clamp-2" style={{ color: 'var(--ds-text-muted)' }}>
                          {siteData.seo.ogDescription || siteData.seo.metaDescription}
                        </div>
                        <div className="text-[10px] pt-1" style={{ color: 'var(--ds-accent)' }}>
                          {siteData.seo.siteUrl}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Social Links Manager */}
              <div
                className="border p-6 space-y-4"
                style={{
                  backgroundColor: 'var(--ds-surface)',
                  borderColor: 'var(--ds-border)',
                  borderRadius: 'var(--ds-radius-card)',
                }}
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold">소셜 미디어 채널 연동 설정</h2>
                  <span className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    활성화된 채널만 웹사이트 문의 섹션과 푸터에 노출됩니다
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {siteData.socials.map((soc, idx) => (
                    <div
                      key={soc.id}
                      className="p-4 border space-y-3"
                      style={{
                        backgroundColor: 'var(--ds-bg)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-btn)',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold">{soc.label}</span>
                        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                          <input
                            type="checkbox"
                            checked={soc.enabled}
                            onChange={(e) => {
                              const next = [...siteData.socials];
                              next[idx] = { ...soc, enabled: e.target.checked };
                              onUpdateSiteData({ ...siteData, socials: next });
                            }}
                            className="w-4 h-4 accent-violet-500"
                          />
                          <span>노출</span>
                        </label>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={soc.handle}
                          onChange={(e) => {
                            const next = [...siteData.socials];
                            next[idx] = { ...soc, handle: e.target.value };
                            onUpdateSiteData({ ...siteData, socials: next });
                          }}
                          placeholder="표시 아이디 / 채널명"
                          className="px-2.5 py-2 text-xs border"
                          style={{
                            backgroundColor: 'var(--ds-surface)',
                            borderColor: 'var(--ds-border)',
                            borderRadius: '6px',
                          }}
                        />
                        <div className="flex gap-1.5">
                          <input
                            type="url"
                            value={soc.url}
                            onChange={(e) => {
                              const next = [...siteData.socials];
                              next[idx] = { ...soc, url: e.target.value };
                              onUpdateSiteData({ ...siteData, socials: next });
                            }}
                            placeholder="https://..."
                            className="flex-1 min-w-0 px-2.5 py-2 text-xs border"
                            style={{
                              backgroundColor: 'var(--ds-surface)',
                              borderColor: 'var(--ds-border)',
                              borderRadius: '6px',
                            }}
                          />
                          {soc.url && (
                            <a
                              href={soc.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 border flex items-center justify-center"
                              style={{
                                borderColor: 'var(--ds-border)',
                                borderRadius: '6px',
                              }}
                              aria-label={`${soc.label} 이동`}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: CLIENT INQUIRIES */}
          {activeTab === 'inquiries' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-display text-2xl font-bold">프로젝트 문의 관리</h1>
                <p className="text-sm mt-1" style={{ color: 'var(--ds-text-muted)' }}>
                  웹사이트 문의 폼을 통해 접수된 실시간 상담 요청 내역입니다.
                </p>
              </div>

              {inquiries.length === 0 ? (
                <div
                  className="border py-16 text-center space-y-2"
                  style={{
                    backgroundColor: 'var(--ds-surface)',
                    borderColor: 'var(--ds-border)',
                    borderRadius: 'var(--ds-radius-card)',
                  }}
                >
                  <p className="text-sm font-medium">접수된 프로젝트 문의가 없습니다.</p>
                  <p className="text-xs" style={{ color: 'var(--ds-text-muted)' }}>
                    고객이 웹사이트 하단 폼에서 문의를 남기면 이 목록에 실시간으로 추가됩니다.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="border p-6 space-y-4"
                      style={{
                        backgroundColor: 'var(--ds-surface)',
                        borderColor: 'var(--ds-border)',
                        borderRadius: 'var(--ds-radius-card)',
                      }}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--ds-border)' }}>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-lg font-bold">{inq.name}</span>
                            {inq.company && (
                              <span className="text-sm" style={{ color: 'var(--ds-text-muted)' }}>
                                · {inq.company}
                              </span>
                            )}
                          </div>
                          <div className="text-xs mt-1 tabular-nums" style={{ color: 'var(--ds-text-muted)' }}>
                            {inq.email} {inq.phone ? `· ${inq.phone}` : ''} ·{' '}
                            {new Date(inq.createdAt).toLocaleString('ko-KR')}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            value={inq.status}
                            onChange={(e) =>
                              onUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus)
                            }
                            className="px-3 py-1.5 text-xs font-semibold border cursor-pointer"
                            style={{
                              backgroundColor: 'var(--ds-bg)',
                              borderColor: 'var(--ds-border)',
                              borderRadius: 'var(--ds-radius-btn)',
                              color:
                                inq.status === 'new'
                                  ? 'var(--ds-accent)'
                                  : inq.status === 'consulting'
                                  ? '#F59E0B'
                                  : '#10B981',
                            }}
                          >
                            <option value="new">신규 접수</option>
                            <option value="consulting">상담 진행중</option>
                            <option value="completed">계약 · 완료</option>
                          </select>
                          <button
                            type="button"
                            aria-label="문의 삭제"
                            onClick={() => onDeleteInquiry(inq.id)}
                            className="p-2 text-rose-400 border cursor-pointer"
                            style={{
                              borderColor: 'var(--ds-border)',
                              borderRadius: 'var(--ds-radius-btn)',
                            }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-4 text-xs">
                        <div>
                          <span style={{ color: 'var(--ds-text-muted)' }}>의뢰 분야: </span>
                          <span className="font-semibold" style={{ color: 'var(--ds-accent)' }}>
                            {inq.serviceType}
                          </span>
                        </div>
                        <div>
                          <span style={{ color: 'var(--ds-text-muted)' }}>예상 예산: </span>
                          <span className="font-semibold tabular-nums">{inq.budget}</span>
                        </div>
                      </div>

                      <p
                        className="text-sm leading-relaxed p-4 border"
                        style={{
                          backgroundColor: 'var(--ds-bg)',
                          borderColor: 'var(--ds-border)',
                          borderRadius: 'var(--ds-radius-btn)',
                        }}
                      >
                        {inq.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
