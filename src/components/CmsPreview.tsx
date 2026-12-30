import { responsiveImage } from "@/lib/responsive-image";

type PreviewProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
};

export default function CmsPreview({ src, alt, width, height, sizes }: PreviewProps) {
  // Cloudinary provides the variants. Local uploads keep their original CMS URL.
  // eslint-disable-next-line @next/next/no-img-element
  return <img {...responsiveImage(src, sizes ?? width + "px")} alt={alt}
    width={width} height={height} loading="lazy" decoding="async" />;
}
