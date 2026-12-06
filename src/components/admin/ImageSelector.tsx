import React, { useRef } from 'react';
import { Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { GENERATED_GALLERY_ASSETS } from '../../data/defaultSiteData';

interface ImageSelectorProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  helperText?: string;
}

export const ImageSelector: React.FC<ImageSelectorProps> = ({
  label,
  value,
  onChange,
  helperText,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <label className="block text-xs font-semibold">{label}</label>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-xs text-rose-400 hover:underline cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            이미지 비우기
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <div
          className="w-28 h-20 shrink-0 border overflow-hidden flex items-center justify-center"
          style={{
            backgroundColor: 'var(--ds-bg)',
            borderColor: 'var(--ds-border)',
            borderRadius: 'var(--ds-radius-btn)',
          }}
        >
          {value ? (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon className="w-5 h-5" style={{ color: 'var(--ds-text-muted)' }} />
          )}
        </div>

        <div className="flex-1 w-full space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="이미지 URL 입력 또는 파일 업로드"
              className="flex-1 min-w-0 px-3 py-2 text-xs border focus:outline-none focus:ring-2 focus:ring-violet-500"
              style={{
                backgroundColor: 'var(--ds-bg)',
                borderColor: 'var(--ds-border)',
                borderRadius: 'var(--ds-radius-btn)',
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border whitespace-nowrap shrink-0 cursor-pointer hover:opacity-85"
              style={{
                backgroundColor: 'var(--ds-surface-alt)',
                borderColor: 'var(--ds-border)',
                borderRadius: 'var(--ds-radius-btn)',
              }}
            >
              <Upload className="w-3.5 h-3.5" style={{ color: 'var(--ds-accent)' }} />
              파일 업로드
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {GENERATED_GALLERY_ASSETS.map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => onChange(asset.url)}
                className="px-2 py-1 text-[11px] border transition-colors cursor-pointer"
                style={{
                  backgroundColor:
                    value === asset.url ? 'var(--ds-accent)' : 'var(--ds-bg)',
                  color:
                    value === asset.url
                      ? 'var(--ds-accent-contrast)'
                      : 'var(--ds-text-muted)',
                  borderColor: 'var(--ds-border)',
                  borderRadius: '6px',
                }}
              >
                {asset.label.split(' (')[0]}
              </button>
            ))}
          </div>

          {helperText && (
            <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
              {helperText}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
