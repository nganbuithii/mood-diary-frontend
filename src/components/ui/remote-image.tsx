"use client";

import Image, { type ImageLoader, type ImageProps } from "next/image";

const CLOUDINARY_UPLOAD = /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)/;
const ITUNES_ARTWORK_SIZE = /\/\d+x\d+bb\./;

const cloudinaryLoader: ImageLoader = ({ src, width, quality }) =>
  src.replace(CLOUDINARY_UPLOAD, `$1c_limit,w_${width},q_${quality ?? "auto"},f_auto/`);

const itunesLoader: ImageLoader = ({ src, width }) => src.replace(ITUNES_ARTWORK_SIZE, `/${width}x${width}bb.`);

function pickLoader(src: string): ImageLoader | undefined {
  if (CLOUDINARY_UPLOAD.test(src)) return cloudinaryLoader;
  if (src.includes(".mzstatic.com/") && ITUNES_ARTWORK_SIZE.test(src)) return itunesLoader;
  return undefined;
}

type RemoteImageProps = Omit<ImageProps, "src" | "loader" | "unoptimized"> & { src: string };

export function RemoteImage({ src, alt, ...props }: RemoteImageProps) {
  const loader = pickLoader(src);
  return <Image src={src} alt={alt} loader={loader} unoptimized={!loader} {...props} />;
}
