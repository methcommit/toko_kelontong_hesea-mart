import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { StorageService } from "../services/storageService";
import { formatRupiah, normalizeProductData } from "../utils/formatters";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import CustomerNavbar from "../components/CustomerNavbar";
import CustomerFooter from "../components/CustomerFooter";
import ProductImage from "../components/ProductImage";
import ProductDetailModal from "../components/ProductDetailModal";

const DEFAULT_CATS = [
  ["all", "🛒", "Semua", "Semua barang"],
  ["sembako", "🍚", "Sembako", "Beras, minyak, bumbu"],
  ["minuman", "🥤", "Minuman", "Susu, air, teh, kopi"],
  ["makanan", "🍜", "Makanan", "Mi instan, snack, roti"],
  ["kebutuhan rumah tangga", "🧴", "Kebutuhan Rumah Tangga", "Sabun, kebersihan, mandi"],
  ["gas dan air galon", "🔥", "Gas dan Air Galon", "LPG, air galon"],
  ["perlengkapan lainnya", "📦", "Perlengkapan Lainnya", "Kebutuhan rumah & toko"],
];

const EXTRA_ICONS = ["🏷️", "✏️", "🛍️", "⭐"];

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const { addToCart } = useCart();
  const { showToast } = useToast();

  useEffect(() => {
    let active = true;
    StorageService.getProducts()
      .then((list) => {
        if (active) setProducts((Array.isArray(list) ? list : []).map(normalizeProductData));
      })
      .catch(() => {
        if (active) setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const cats = [...DEFAULT_CATS];
    const seen = new Set(cats.map((c) => c[0].toLowerCase()));
    let extraIdx = 0;

    products.forEach((p) => {
      const kat = p.kategori;
      if (!kat) return;
      const key = kat.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        cats.push([key, EXTRA_ICONS[extraIdx % EXTRA_ICONS.length], kat, "Kategori produk"]);
        extraIdx += 1;
      }
    });
    return cats;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return products.filter((p) => {
      const matchCat = category === "all" || p.kategori.toLowerCase() === category;
      const text = `${p.nama} ${p.kategori} ${p.deskripsi}`.toLowerCase();
      return matchCat && text.includes(q);
    });
  }, [products, category, keyword]);

  const cheapProducts = useMemo(() => {
    return products
      .filter((p) => p.stok > 0)
      .sort((a, b) => a.hargaJual - b.hargaJual)
      .slice(0, 4);
  }, [products]);

  const lowStockProducts = useMemo(() => {
    return products.filter((p) => p.stok > 0 && p.stok <= 5).slice(0, 4);
  }, [products]);

  const handleAdd = async (product, qty = 1) => {
    const res = await addToCart(product.id, qty);
    if (!res.ok) {
      showToast(res.message || "Gagal menambahkan produk.", "error");
      return;
    }
    showToast(`${product.nama} (${qty} ${product.satuan}) masuk ke keranjang!`);
  };

  const renderCard = (p) => (
    <article className="hm-card" key={p.id}>
      <button type="button" className="hm-info" onClick={() => setSelectedProduct(p)}>
        <div className="hm-thumb">
          <ProductImage product={p} />
        </div>
        <span className="hm-name">{p.nama}</span>
        <span className="hm-price">{formatRupiah(p.hargaJual)}</span>
        <span className="hm-stock">
          {p.stok > 0 ? `Stok ${p.stok} ${p.satuan}` : "Habis"}
        </span>
      </button>
      <button
        type="button"
        className="hm-btn"
        disabled={p.stok <= 0}
        onClick={() => handleAdd(p, 1)}
      >
        + Keranjang
      </button>
    </article>
  );

  const showShelves = keyword.trim() === "" && category === "all";

  return (
    <>
      <CustomerNavbar />
      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <span className="hero-pill">Toko Kelontong Modern &bull; Padang Bulan, Medan</span>
              <h1>Kebutuhan Harian Lengkap, Harga Jelas, Ambil Praktis di Hesea Mart</h1>
              <p>
                Cek ketersediaan beras, minyak goreng, telur, mi instan, gas LPG 3 kg, hingga air
                galon secara online sebelum datang ke toko. Tidak perlu menunggu balasan pesan
                lagi.
              </p>
              <div className="hero-actions">
                <Link to="/katalog" className="btn btn-white btn-lg">
                  Lihat Katalog Produk
                </Link>
                <Link to="/profil-toko" className="btn btn-ghost btn-lg">
                  Lokasi &amp; Jam Buka
                </Link>
              </div>
            </div>

            <aside className="hero-card">
              <h3>Informasi Cepat Toko</h3>
              <ul className="hero-info-list">
                <li>
                  <strong>Jam Operasional</strong>
                  Setiap Hari Pukul 08.00–23.00 WIB
                </li>
                <li>
                  <strong>Alamat Toko</strong>
                  Komp. Griya Kampus, Gg. Susuk II Blok A7, Padang Bulan, Medan Baru
                </li>
                <li>
                  <strong>Sistem Pemesanan</strong>
                  Pesan online dari rumah/kos, ambil barang langsung di toko (tanpa layanan antar)
                </li>
              </ul>
            </aside>
          </div>
        </section>

        <section className="hm-home">
          <div className="hm-hero">
            <h2>Halo, mau belanja apa hari ini?</h2>
            <p>Pesan online, ambil di toko. Buka 08.00–23.00 WIB, bayar tunai atau QRIS.</p>
            <input
              type="search"
              className="hm-search"
              placeholder="Cari beras, minyak, gas, galon, mi..."
              aria-label="Cari barang"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>

          {showShelves && (
            <div id="hm-shelves">
              {cheapProducts.length > 0 && (
                <div>
                  <h3 className="hm-title">Belanja hemat</h3>
                  <div className="hm-grid">{cheapProducts.map(renderCard)}</div>
                </div>
              )}
              {lowStockProducts.length > 0 && (
                <div>
                  <h3 className="hm-title">Buruan, stok menipis</h3>
                  <div className="hm-grid">{lowStockProducts.map(renderCard)}</div>
                </div>
              )}
            </div>
          )}

          <h3 className="hm-title">Kategori</h3>
          <div className="hm-cats">
            {categories.map(([key, icon, label, hint]) => (
              <button
                type="button"
                key={key}
                className={`hm-cat${key.toLowerCase() === category.toLowerCase() ? " active" : ""}`}
                onClick={() => setCategory(key.toLowerCase())}
              >
                <i aria-hidden="true">{icon}</i>
                {label}
                <small>{hint}</small>
              </button>
            ))}
          </div>

          <h3 className="hm-title" style={{ marginTop: 0 }}>
            Daftar barang
          </h3>
          <div className="hm-grid">
            {loading ? (
              <p style={{ gridColumn: "1/-1" }}>Memuat daftar produk...</p>
            ) : !products.length ? (
              <p style={{ gridColumn: "1/-1" }}>
                Data produk belum tersedia. Cek apakah backend aktif dan endpoint{" "}
                <code>/api/products</code> mengembalikan daftar produk.
              </p>
            ) : !filteredProducts.length ? (
              <p style={{ gridColumn: "1/-1" }}>
                Barang tidak ditemukan. Coba kata atau kategori lain.
              </p>
            ) : (
              filteredProducts.map(renderCard)
            )}
          </div>

          <h3 className="hm-title">Cara belanja</h3>
          <ol className="hm-steps">
            <li>
              <b>1. Pilih barang</b>Masukkan ke keranjang.
            </li>
            <li>
              <b>2. Kirim pesanan</b>Selesaikan dari keranjang.
            </li>
            <li>
              <b>3. Ambil di toko</b>Bayar tunai atau QRIS.
            </li>
          </ol>

          <h3 className="hm-title">Layanan pelanggan</h3>
          <div className="hm-links">
            <Link to="/pesanan-saya">
              Lacak pesanan<small>Cek apakah sudah siap diambil.</small>
            </Link>
            <Link to="/cek-kasbon">
              Cek kasbon<small>Lihat sisa tagihanmu.</small>
            </Link>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <div className="info-grid">
              <div className="info-box">
                <h3>Jam Operasional Harian</h3>
                <p style={{ color: "var(--text-muted)" }}>
                  Hesea Mart melayani pelanggan setiap hari mulai pukul{" "}
                  <strong>08.00 hingga 23.00 WIB</strong>.
                </p>
              </div>
              <div className="info-box">
                <h3>Lokasi Mudah Dijangkau</h3>
                <p style={{ color: "var(--text-muted)" }}>
                  Komp. Griya Kampus, Gg. Susuk II Blok A7, Padang Bulan, Kec. Medan Baru, Kota
                  Medan, Sumatera Utara 20155.
                </p>
              </div>
              <div className="info-box">
                <h3>Kontak WhatsApp Toko</h3>
                <p style={{ color: "var(--text-muted)", marginBottom: "10px" }}>
                  Butuh konfirmasi cepat untuk tabung gas LPG atau galon? Hubungi kami di{" "}
                  <strong>0812-0000-0000</strong>.
                </p>
                <Link to="/profil-toko" className="btn btn-secondary btn-sm">
                  Lihat Profil Lengkap Toko
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Link to="/keranjang" className="hm-floating-cart">
        🛒 Lihat keranjang
      </Link>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAdd}
      />
      <CustomerFooter />
    </>
  );
}
