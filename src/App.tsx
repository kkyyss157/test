import { useCallback, useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { PublicSite } from './components/PublicSite';
import { DEFAULT_INQUIRIES, DEFAULT_SITE_DATA } from './data/defaultSiteData';
import { InquiryItem, InquiryStatus, SiteData } from './types/cms';
import { applySeoToDocument, applyThemeToDocument } from './utils/themeSync';

const LOCAL_STORAGE_KEY = 'ding_studio_cms_v1';

export default function App() {
  const [siteData, setSiteData] = useState<SiteData>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as SiteData;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_SITE_DATA;
  });

  const [inquiries, setInquiries] = useState<InquiryItem[]>(DEFAULT_INQUIRIES);
  const [viewMode, setViewMode] = useState<'public' | 'admin'>('public');
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Sync theme variables and SEO meta tags immediately whenever siteData changes
  useEffect(() => {
    applyThemeToDocument(siteData.theme);
    applySeoToDocument(siteData.seo);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(siteData));
    } catch {
      // ignore quota errors
    }
  }, [siteData]);

  // Initial load from Express backend
  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const [siteRes, inqRes] = await Promise.all([
          fetch('/api/site-data'),
          fetch('/api/inquiries'),
        ]);
        if (siteRes.ok) {
          const json = (await siteRes.json()) as { exists: boolean; data: SiteData | null };
          if (active && json.exists && json.data) {
            setSiteData(json.data);
          }
        }
        if (inqRes.ok) {
          const inqJson = (await inqRes.json()) as { inquiries: InquiryItem[] };
          if (active && Array.isArray(inqJson.inquiries) && inqJson.inquiries.length > 0) {
            setInquiries(inqJson.inquiries);
          }
        }
      } catch {
        // Offline / preview fallback silently keeps localStorage/defaults
      }
    }
    loadInitial();
    return () => {
      active = false;
    };
  }, []);

  const handleSaveNow = useCallback(
    async (dataToSave?: SiteData) => {
      const target = dataToSave ?? siteData;
      setIsSaving(true);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(target));
        const res = await fetch('/api/site-data', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(target),
        });
        if (res.ok) {
          setLastSavedAt(new Date().toISOString());
        }
      } catch {
        setLastSavedAt(new Date().toISOString());
      } finally {
        setIsSaving(false);
      }
    },
    [siteData]
  );

  const handleResetDefaults = useCallback(async () => {
    setIsSaving(true);
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      await fetch('/api/site-data/reset', { method: 'POST' });
    } catch {
      // ignore
    } finally {
      setSiteData(DEFAULT_SITE_DATA);
      setLastSavedAt(new Date().toISOString());
      setIsSaving(false);
    }
  }, []);

  const handleSubmitInquiry = useCallback(
    async (payload: {
      name: string;
      company: string;
      email: string;
      phone: string;
      serviceType: string;
      budget: string;
      message: string;
    }): Promise<boolean> => {
      try {
        const res = await fetch('/api/inquiries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          const data = (await res.json()) as { inquiry: InquiryItem };
          setInquiries((prev) => [data.inquiry, ...prev]);
          return true;
        }
      } catch {
        // Fallback local insertion
        const localItem: InquiryItem = {
          id: `inq_${Date.now()}`,
          ...payload,
          status: 'new',
          createdAt: new Date().toISOString(),
        };
        setInquiries((prev) => [localItem, ...prev]);
        return true;
      }
      return false;
    },
    []
  );

  const handleUpdateInquiryStatus = useCallback(
    async (id: string, status: InquiryStatus) => {
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      try {
        await fetch(`/api/inquiries/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });
      } catch {
        // ignore
      }
    },
    []
  );

  const handleDeleteInquiry = useCallback(async (id: string) => {
    setInquiries((prev) => prev.filter((item) => item.id !== id));
    try {
      await fetch(`/api/inquiries/${id}`, { method: 'DELETE' });
    } catch {
      // ignore
    }
  }, []);

  if (viewMode === 'admin') {
    return (
      <AdminDashboard
        siteData={siteData}
        inquiries={inquiries}
        isSaving={isSaving}
        lastSavedAt={lastSavedAt}
        onUpdateSiteData={setSiteData}
        onSaveNow={handleSaveNow}
        onResetDefaults={handleResetDefaults}
        onUpdateInquiryStatus={handleUpdateInquiryStatus}
        onDeleteInquiry={handleDeleteInquiry}
        onExitAdmin={() => {
          window.scrollTo({ top: 0, behavior: 'auto' });
          setViewMode('public');
        }}
      />
    );
  }

  return (
    <PublicSite
      siteData={siteData}
      onOpenAdmin={() => {
        window.scrollTo({ top: 0, behavior: 'auto' });
        setViewMode('admin');
      }}
      onSubmitInquiry={handleSubmitInquiry}
    />
  );
}
