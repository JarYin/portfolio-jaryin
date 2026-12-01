import { X } from 'lucide-react';
import { useRef } from 'react';
import { useLanguage } from '../i18n/useLanguage.ts';

interface ZoomableImageProps {
  src: string;
  title: string;
  width: number;
  height: number;
  /** เอกสารที่มีตัวหนังสือเล็ก: ตอนขยายให้กว้างพออ่านได้ แล้วเลื่อนดูในกรอบแทนการย่อให้พอดีจอ */
  isDocument?: boolean;
  className?: string;
}

/** ภาพย่อบนหน้าเว็บ กดเพื่อขยายในกล่องซ้อน */
export default function ZoomableImage({
  src,
  title,
  width,
  height,
  isDocument = false,
  className = '',
}: ZoomableImageProps) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`${t('actions.enlarge')}: ${title}`}
        className={`block w-full cursor-zoom-in overflow-hidden border border-line bg-white ${className}`}
      >
        <img src={src} alt="" width={width} height={height} loading="lazy" className="h-auto w-full" />
      </button>

      <dialog
        ref={dialog}
        aria-label={title}
        // คลิกพื้นหลังนอกภาพเพื่อปิด
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        className="m-auto w-[min(96vw,64rem)] overflow-visible bg-transparent backdrop:bg-ink/70"
      >
        <div className="rounded-2xl bg-white p-3">
          <div className="mb-2 flex justify-end">
            <button type="button" onClick={() => dialog.current?.close()} className="button button-quiet cursor-pointer">
              <X aria-hidden="true" size={18} />
              {t('actions.close')}
            </button>
          </div>
          <div className="max-h-[75vh] overflow-auto overscroll-contain rounded-lg">
            <img
              src={src}
              alt={title}
              width={width}
              height={height}
              loading="lazy"
              className={
                isDocument
                  ? 'h-auto w-full min-w-[44rem]'
                  : 'mx-auto h-auto max-h-[75vh] w-auto max-w-full'
              }
            />
          </div>
        </div>
      </dialog>
    </>
  );
}
