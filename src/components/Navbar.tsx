import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SiteContent } from '../types/cms';

interface NavbarProps {
  content: SiteContent;
  onOpenAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ content, onOpenAdmin }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: '포트폴리오', href: '#portfolio' },
    { label: '서비스', href: '#services' },
    { label: '인사이트', href: '#insights' },
    { label: '스튜디오', href: '#studio' },
  ];

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className="sticky top-0 z-40 border-b backdrop-blur-md transition-colors duration-200"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--ds-bg) 88%, transparent)',
        borderColor: 'var(--ds-border)',
      }}
    >
      <div className="max-w-[1320px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#top"
          className="font-display text-lg md:text-xl font-bold tracking-tight whitespace-nowrap shrink-0 flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded"
          style={{ color: 'var(--ds-text)' }}
        >
          {content.logoType === 'image' && content.logoImageUrl ? (
            <img
              src={content.logoImageUrl}
              alt={content.brandName}
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain"
            />
          ) : (
            <span>{content.brandName}</span>
          )}
        </a>

        {/* Zone 2: 5 clean single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.href);
              }}
              className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:underline underline-offset-4"
              style={{ color: 'var(--ds-text-muted)' }}
              onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--ds-text)')}
              onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--ds-text-muted)')}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:underline underline-offset-4 cursor-pointer"
            style={{ color: 'var(--ds-accent)' }}
          >
            관리자
          </button>
        </nav>

        {/* Zone 3: 1 primary action CTA (and mobile menu button) */}
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#contact');
            }}
            className="hidden md:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-transform duration-150 hover:opacity-90 active:scale-[0.98]"
            style={{
              backgroundColor: 'var(--ds-accent)',
              color: 'var(--ds-accent-contrast)',
              borderRadius: 'var(--ds-radius-btn)',
            }}
          >
            프로젝트 의뢰
          </a>

          <button
            type="button"
            aria-label={mobileOpen ? '메뉴 닫기' : '메뉴 열기'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border cursor-pointer"
            style={{
              borderColor: 'var(--ds-border)',
              color: 'var(--ds-text)',
            }}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="md:hidden border-t px-5 py-5 space-y-3"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
          }}
        >
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick(item.href);
              }}
              className="block py-2.5 text-base font-medium"
              style={{ color: 'var(--ds-text)' }}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAdmin();
            }}
            className="block w-full text-left py-2.5 text-base font-semibold cursor-pointer"
            style={{ color: 'var(--ds-accent)' }}
          >
            관리자 대시보드
          </button>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#contact');
            }}
            className="block w-full text-center py-3 text-sm font-semibold mt-2"
            style={{
              backgroundColor: 'var(--ds-accent)',
              color: 'var(--ds-accent-contrast)',
              borderRadius: 'var(--ds-radius-btn)',
            }}
          >
            프로젝트 의뢰
          </a>
        </div>
      )}
    </header>
  );
};
