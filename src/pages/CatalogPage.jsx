import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { StorageService } from "../services/storageService";
import { KATEGORI_PRODUK, STORE_CONFIG } from "../data/storeConfig";
import { formatRupiah, normalizeProductData } from "../utils/formatters";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import CustomerNavbar from "../components/CustomerNavbar";
import CustomerFooter from "../components/CustomerFooter";
import ProductImage from "../components/ProductImage";
import ProductDetailModal from "../components/ProductDetailModal";

const ITEMS_PER_PAGE = 8;

export default function CatalogPage() {
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get("kategori");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    initialCat && KATEGORI_PRODUK.includes(initialCat) ? initialCat : "ALL"
  );
  const [sortBy, setSortBy] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);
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

  const filteredProducts = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    const list = products.filter((p) => {
      const matchName =
        p.nama.toLowerCase().includes(keyword) ||
        (p.deskripsi && p.deskripsi.toLowerCase().includes(keyword));
      const matchCat = category === "ALL" || p.kategori === category;
      return matchName && matchCat;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => a.hargaJual - b.hargaJual);
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => b.hargaJual - a.hargaJual);
    }
    if (sortBy === "name-asc") {
      return [...list].sort((a, b) => a.nama.localeCompare(b.nama, "id"));
    }
    return list;
  }, [products, search, category, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageItems = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  const handleAdd = async (product, qty = 1) => {
    const res = await addToCart(product.id, qty);
    if (!res.ok) {
      showToast(res.message || "Gagal menambahkan produk ke keranjang.", "error");
      return;
    }
    showToast(
      qty > 1
        ? `${qty}x "${product.nama}" berhasil masuk ke daftar pesanan.`
        : `"${product.nama}" ditambahkan ke daftar pesanan.`
    );
  };

  const renderStockBadge = (stok) => {
    if (stok <= 0) return <span className="badge badge-danger">Stok Habis</span>;
    if (stok <= STORE_CONFIG.batasStokMenipis) {
      return <span className="badge badge-warning">Stok Menipis ({stok})</span>;
    }
    return <span className="badge badge-success">Tersedia ({stok})</span>;
  };

  const goToPage = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 160, behavior: "smooth" });
  };

  return (
    <>
      <CustomerNavbar />
      <section className="page-banner">
        <div className="container">
          <h1>Katalog Produk Hesea Mart</h1>
          <p>
            Cari kebutuhan harian, periksa ketersediaan stok, dan tambahkan barang ke daftar
            pesanan untuk diambil di toko.
          </p>
        </div>
      </section>

      <main className="section">
        <div className="container">
          <div className="filter-panel">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="catalog-search">Cari Nama Produk</label>
              <input
                type="search"
                id="catalog-search"
                className="form-control"
                placeholder="Contoh: Beras, Minyak goreng, Telur, Gas LPG..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="catalog-category">Filter Kategori</label>
              <select
                id="catalog-category"
                className="form-control"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="ALL">Semua Kategori</option>
                {KATEGORI_PRODUK.map((kat) => (
                  <option key={kat} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="catalog-sort">Urutkan Harga / Nama</label>
              <select
                id="catalog-sort"
                className="form-control"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="default">Urutan Standar</option>
                <option value="price-asc">Harga: Terendah ke Tertinggi</option>
                <option value="price-desc">Harga: Tertinggi ke Terendah</option>
                <option value="name-asc">Nama Produk: A - Z</option>
              </select>
            </div>
          </div>

          <div className="catalog-toolbar">
            <span>
              {loading
                ? "Memuat daftar produk..."
                : `Menampilkan ${pageItems.length} dari ${filteredProducts.length} produk tersedia`}
            </span>
            <span>
              <em>*Harga tercantum merupakan data katalog toko.</em>
            </span>
          </div>

          <div className="product-grid">
            {!loading && pageItems.length === 0 ? (
              <div
                className="panel-card"
                style={{ gridColumn: "1 / -1", textAlign: "center", padding: "36px" }}
              >
                <h3>Produk tidak ditemukan</h3>
                <p style={{ color: "var(--text-muted)", marginTop: "6px" }}>
                  Coba gunakan kata kunci pencarian lain atau pilih &quot;Semua Kategori&quot;.
                </p>
              </div>
            ) : (
              pageItems.map((p) => {
                const habis = p.stok <= 0;
                return (
                  <article className="product-card" key={p.id}>
                    <div
                      className="product-thumb"
                      style={{ background: "#ffffff" }}
                      onClick={() => setSelectedProduct(p)}
                    >
                      <ProductImage product={p} />
                    </div>
                    <div className="product-body">
                      <div className="product-meta-top">
                        <span className="product-category">{p.kategori}</span>
                        {renderStockBadge(p.stok)}
                      </div>
                      <h3 className="product-title" onClick={() => setSelectedProduct(p)}>
                        {p.nama}
                      </h3>
                      <div className="product-price">{formatRupiah(p.hargaJual)}</div>
                      <div className="product-stock-note">
                        {habis
                          ? "Maaf, barang sedang kosong di rak."
                          : `Tersedia di toko: ${p.stok} ${p.satuan}`}
                      </div>
                      <div className="product-actions">
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedProduct(p)}
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={habis}
                          onClick={() => handleAdd(p, 1)}
                        >
                          {habis ? "Stok Habis" : "+ Pesan"}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })
            )}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="page-btn"
                disabled={safePage === 1}
                onClick={() => goToPage(safePage - 1)}
              >
                &laquo; Sebelumnya
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  type="button"
                  key={num}
                  className={`page-btn${num === safePage ? " active" : ""}`}
                  onClick={() => goToPage(num)}
                >
                  {num}
                </button>
              ))}
              <button
                type="button"
                className="page-btn"
                disabled={safePage === totalPages}
                onClick={() => goToPage(safePage + 1)}
              >
                Berikutnya &raquo;
              </button>
            </div>
          )}
        </div>
      </main>

      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAdd}
      />
      <CustomerFooter />
    </>
  );
}
