import Image from "next/image";
import { isCmsMedia } from "../../lib/media-paths";

export function isFounderPhoto(src?: string) {
  return (
    !src ||
    src === "/images/jasur-ungarov.jpg" ||
    src === "/images/jasur-ungarov-900.avif"
  );
}

export function FounderImage({
  src,
  variant,
}: {
  src?: string;
  variant: "hero" | "about";
}) {
  const hero = variant === "hero";
  const sizes = hero
    ? "(max-width: 700px) clamp(196px, 54vw, 294px), (max-width: 940px) 65vw, (max-width: 1350px) 54vw, 730px"
    : "(max-width: 650px) min(94vw, 480px), (max-width: 1384px) 36vw, 490px";
  if (src && !isFounderPhoto(src)) {
    return (
      <Image
        src={src}
        unoptimized={isCmsMedia(src)}
        alt="Jasur Ungarov"
        fill
        sizes={sizes}
        priority={hero}
      />
    );
  }

  // The owner's transparent PNG is the lossless source for Next's responsive variants.
  if (hero) {
    return (
      <Image
        src="/hero-rasm.png"
        alt="Jasur Ungarov"
        fill
        sizes={sizes}
        priority
        fetchPriority="high"
        quality={94}
      />
    );
  }

  const widths = [480, 800, 1090];
  const asset = (width: number) => `/images/jasur-about-${width}.webp`;
  return (
    <picture>
      <source
        type="image/webp"
        sizes={sizes}
        srcSet={widths.map((width) => `${asset(width)} ${width}w`).join(", ")}
      />
      <Image
        src={asset(widths[widths.length - 1])}
        alt="Jasur Ungarov"
        fill
        unoptimized
        loading="eager"
      />
    </picture>
  );
}
