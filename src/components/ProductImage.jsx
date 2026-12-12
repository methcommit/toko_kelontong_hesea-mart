import { useMemo, useState } from "react";
import { generateProductDataURI } from "../utils/svgGenerator";

export default function ProductImage({ product, className = "", style = {} }) {
  const nama = product?.nama || product?.name || "Produk";
  const kategori = product?.kategori || product?.category || "";
  const rawImg = (product?.gambar || product?.image || product?.foto || "").trim();
  const initialSrc =
    rawImg && !rawImg.startsWith("http") && !rawImg.startsWith("data:") && !rawImg.startsWith("/")
      ? `/${rawImg}`
      : rawImg;

  const fallbackSrc = useMemo(
    () => generateProductDataURI(nama, kategori),
    [nama, kategori]
  );

  const [useFallback, setUseFallback] = useState(!initialSrc);

  return (
    <img
      src={useFallback ? fallbackSrc : initialSrc}
      alt={nama}
      className={className}
      loading="lazy"
      style={{ background: "#ffffff", objectFit: "contain", ...style }}
      onError={() => {
        if (!useFallback) setUseFallback(true);
      }}
    />
  );
}
