import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { profile } from '../content/portfolio.ts';
import { useLanguage } from '../i18n/useLanguage.ts';

/** สำรองสำหรับคนที่ไม่ได้ใช้ Gmail: คัดลอกที่อยู่ไปวางในแอปอีเมลเอง */
export default function CopyEmailButton({ className = '' }: { className?: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const Icon = copied ? Check : Copy;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // เบราว์เซอร์ไม่อนุญาต: ที่อยู่ยังแสดงบนหน้าให้เลือกคัดลอกเองได้
    }
  };

  return (
    <button type="button" onClick={copy} className={`cursor-pointer ${className}`}>
      <Icon aria-hidden="true" size={18} />
      <span aria-live="polite">{t(copied ? 'actions.copied' : 'actions.copyEmail')}</span>
    </button>
  );
}
