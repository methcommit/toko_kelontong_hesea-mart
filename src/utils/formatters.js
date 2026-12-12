export function formatRupiah(angka) {
  const num = Number(angka) || 0;
  return "Rp " + num.toLocaleString("id-ID");
}

export function formatTanggal(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return String(isoString);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatWaktuLengkap(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return String(isoString);
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function hariIniISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function normalizeProductData(raw) {
  if (!raw) return null;
  const gambarRaw = (raw.gambar || raw.image || raw.foto || "").trim();
  // Ensure relative assets/ paths work regardless of nested routes
  const gambar =
    gambarRaw && !gambarRaw.startsWith("http") && !gambarRaw.startsWith("data:") && !gambarRaw.startsWith("/")
      ? `/${gambarRaw}`
      : gambarRaw;

  return {
    ...raw,
    id: raw.id,
    nama: raw.nama || raw.name || "Produk",
    kategori: (raw.kategori || raw.category || "Umum").trim(),
    hargaBeli: Number(raw.hargaBeli ?? raw.harga_beli ?? 0),
    hargaJual: Number(raw.hargaJual ?? raw.harga_jual ?? raw.harga ?? raw.price ?? 0),
    stok: Number(raw.stok ?? raw.stock ?? 0),
    satuan: raw.satuan || raw.unit || "pcs",
    deskripsi:
      raw.deskripsi ||
      raw.description ||
      "Ambil langsung di toko, bayar tunai atau QRIS.",
    gambar,
  };
}
