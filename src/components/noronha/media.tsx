/* Imagens da Noronha Edition: WebP de 1000 px no mobile e 2000 px no desktop
   (geradas por `npm run media:noronha` a partir dos masters aprovados). */
export const nimg = (id: string, mobile = false) => `/media/noronha/img/${id}${mobile ? "_m" : ""}.webp`;

export function Pic({
  id, alt, className = "", eager = false, sizes = "100vw",
}: { id: string; alt: string; className?: string; eager?: boolean; sizes?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={nimg(id)}
      srcSet={`${nimg(id, true)} 1000w, ${nimg(id)} 2000w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
