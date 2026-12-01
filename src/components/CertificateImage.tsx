import type { Certificate } from '../content/types.ts';
import { useLanguage } from '../i18n/useLanguage.ts';
import ZoomableImage from './ZoomableImage.tsx';

export default function CertificateImage({ certificate }: { certificate: Certificate }) {
  const { pick } = useLanguage();
  const title = pick(certificate.title);

  return (
    <figure className="max-w-xs">
      <ZoomableImage
        src={certificate.image}
        title={title}
        width={certificate.width}
        height={certificate.height}
        className="rounded-xl"
      />
      <figcaption className="mt-2 text-sm text-muted">{title}</figcaption>
    </figure>
  );
}
