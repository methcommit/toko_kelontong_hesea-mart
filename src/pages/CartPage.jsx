import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { StorageService } from "../services/storageService";
import { STORE_CONFIG } from "../data/storeConfig";
import { formatRupiah, formatWaktuLengkap, normalizeProductData } from "../utils/formatters";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import CustomerNavbar from "../components/CustomerNavbar";
import CustomerFooter from "../components/CustomerFooter";
import ProductImage from "../components/ProductImage";

export default function CartPage() {
  const { cart, updateCartQty, removeFromCart, refreshCart } = useCart();
  const { showToast } = useToast();

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [namaPelanggan, setNamaPelanggan] = useState("");
  const [noWhatsapp, setNoWhatsapp] = useState("");
  const [metodePembayaran, setMetodePembayaran] = useState("Tunai");
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    const [prods, ords] = await Promise.all([
      StorageService.getProducts(),
      StorageService.getOrders(),
    ]);
    setProducts((Array.isArray(prods) ? prods : []).map(normalizeProductData));
    setOrders(Array.isArray(ords) ? ords : []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const cartDetails = cart
    .map((item) => {
      const product = products.find((p) => String(p.id) === String(item.productId));
      if (!product) return null;
      return { ...item, product, itemTotal: product.hargaJual * item.qty };
    })
    .filter(Boolean);

  const totalQty = cartDetails.reduce((sum, c) => sum + c.qty, 0);
  const subtotal = cartDetails.reduce((sum, c) => sum + c.itemTotal, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nama = namaPelanggan.trim();
    const cleanWa = noWhatsapp.replace(/\D/g, "");

    if (!nama || nama.length < 2) {
      showToast("Mohon masukkan nama lengkap Anda.", "error");
      return;
    }
    if (cleanWa.length < 9) {
      showToast("Mohon masukkan nomor WhatsApp yang valid (minimal 9 digit angka).", "error");
      return;
    }

    setSubmitting(true);
    const res = await StorageService.createOnlineOrder({
      namaPelanggan: nama,
      noWhatsapp: cleanWa,
      metodePembayaran,
    });
    setSubmitting(false);

    if (!res.ok) {
      showToast(res.message || "Gagal membuat pesanan.", "error");
      return;
    }

    refreshCart();
    setConfirmedOrder(res.order);
    setNamaPelanggan("");
    setNoWhatsapp("");
    setMetodePembayaran("Tunai");
    await loadData();
    showToast(`Pesanan ${res.order.id} berhasil dikirim ke sistem Hesea Mart!`);
  };

  const getOrderBadgeClass = (status) => {
    const map = {
      Baru: "badge-info",
      Diproses: "badge-warning",
      "Siap Diambil": "badge-indigo",
      Selesai: "badge-success",
    };
    return map[status] || "badge-info";
  };

  return (
    <>
      <CustomerNavbar />
      <section className="page-banner">
        <div className="container">
          <h1>Daftar Pesanan &amp; Pemesanan Ambil di Toko</h1>
          <p>
            Periksa daftar belanjaan Anda, konfirmasi pesanan, dan pantau status penyiapan barang
            di Hesea Mart.
          </p>
        </div>
      </section>

      <main className="section">
        <div className="container">
          {confirmedOrder && (
            <div style={{ marginBottom: "20px" }}>
              <div className="alert alert-info" style={{ borderLeft: "5px solid var(--green-800)" }}>
                <h3 style={{ color: "var(--green-900)", marginBottom: "6px" }}>
                  Pesanan Berhasil Dicatat!
                </h3>
                <p style={{ marginBottom: "8px" }}>
                  Nomor Pesanan: <strong>{confirmedOrder.id}</strong> &bull; Status:{" "}
                  <span className="badge badge-info">{confirmedOrder.status}</span>
                </p>
                <p style={{ fontSize: "0.88rem", marginBottom: "8px" }}>
                  Atas Nama: <strong>{confirmedOrder.namaPelanggan}</strong> (
                  {confirmedOrder.noWhatsapp})<br />
                  Metode Pembayaran: <strong>{confirmedOrder.metodePembayaran}</strong> &bull;
                  Total: <strong>{formatRupiah(confirmedOrder.total)}</strong>
                </p>
                <p style={{ fontSize: "0.85rem", color: "var(--green-900)" }}>
                  <strong>Catatan Pengambilan:</strong> Silakan ambil pesanan langsung di toko
                  Hesea Mart ({STORE_CONFIG.alamat}) pada jam operasional{" "}
                  {STORE_CONFIG.jamOperasional}.
                </p>
              </div>
            </div>
          )}

          <div className="checkout-layout">
            <div>
              <div className="panel-card" style={{ marginBottom: "24px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: "10px",
                  }}
                >
                  <h2 style={{ marginBottom: 0 }}>Keranjang Belanja Anda</h2>
                  <span className="badge badge-success">{totalQty} barang</span>
                </div>

                {cartDetails.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "28px 12px" }}>
                    <p style={{ color: "var(--text-muted)", marginBottom: "14px" }}>
                      Daftar pesanan Anda masih kosong. Silakan pilih kebutuhan harian dari katalog
                      kami.
                    </p>
                    <Link to="/katalog" className="btn btn-primary">
                      Lihat Katalog Produk
                    </Link>
                  </div>
                ) : (
                  cartDetails.map(({ product, qty, itemTotal }) => (
                    <div className="cart-item" key={product.id}>
                      <div className="cart-item-info">
                        <ProductImage product={product} />
                        <div>
                          <strong style={{ display: "block", color: "var(--text-main)" }}>
                            {product.nama}
                          </strong>
                          <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>
                            {formatRupiah(product.hargaJual)} / unit &bull; Sisa stok: {product.stok}
                          </span>
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                        <div className="qty-control">
                          <button
                            type="button"
                            aria-label="Kurangi"
                            onClick={() => updateCartQty(product.id, qty - 1)}
                          >
                            -
                          </button>
                          <span>{qty}</span>
                          <button
                            type="button"
                            aria-label="Tambah"
                            disabled={qty >= product.stok}
                            onClick={() => updateCartQty(product.id, qty + 1)}
                          >
                            +
                          </button>
                        </div>
                        <strong
                          style={{
                            minWidth: "95px",
                            textAlign: "right",
                            color: "var(--green-900)",
                          }}
                        >
                          {formatRupiah(itemTotal)}
                        </strong>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            removeFromCart(product.id);
                            showToast("Produk dihapus dari daftar pesanan.");
                          }}
                        >
                          Hapus
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="panel-card">
                <h3>Status Pesanan Online Anda</h3>
                <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: "14px" }}>
                  Status pesanan di bawah ini terhubung langsung dengan sistem kasir/admin Hesea
                  Mart (<strong>Baru &rarr; Diproses &rarr; Siap Diambil &rarr; Selesai</strong>).
                </p>
                {orders.length === 0 ? (
                  <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
                    Belum ada riwayat pesanan online.
                  </p>
                ) : (
                  orders.map((o) => {
                    const items = Array.isArray(o.items) ? o.items : [];
                    return (
                      <div className="order-history-card" key={o.id}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "8px",
                            flexWrap: "wrap",
                            marginBottom: "6px",
                          }}
                        >
                          <strong>
                            {o.id} &mdash; {o.namaPelanggan}
                          </strong>
                          <span className={`badge ${getOrderBadgeClass(o.status)}`}>
                            {o.status}
                          </span>
                        </div>
                        <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginBottom: "4px" }}>
                          {items.map((i) => `${i.nama} (${i.qty}x)`).join(", ")}
                        </p>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "0.84rem",
                            color: "var(--text-light)",
                          }}
                        >
                          <span>
                            {formatWaktuLengkap(o.tanggal)} &bull; {o.metodePembayaran}
                          </span>
                          <strong style={{ color: "var(--green-900)" }}>
                            {formatRupiah(o.total)}
                          </strong>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="panel-card">
              <h2>Formulir Pemesanan Ambil di Toko</h2>

              <div className="alert alert-warning" style={{ fontSize: "0.85rem" }}>
                <strong>Ketentuan Penting:</strong> Pesanan diambil langsung di toko{" "}
                <strong>Hesea Mart</strong> (Komp. Griya Kampus, Padang Bulan). Toko{" "}
                <strong>tidak menyediakan layanan antar</strong>.
              </div>

              <div style={{ marginBottom: "16px" }}>
                <div className="summary-row">
                  <span>Subtotal Barang</span>
                  <strong>{formatRupiah(subtotal)}</strong>
                </div>
                <div className="summary-row">
                  <span>Biaya Pengantaran</span>
                  <span>Rp 0 (Ambil di Toko)</span>
                </div>
                <div className="summary-row summary-total">
                  <span>Total Pembayaran</span>
                  <span>{formatRupiah(subtotal)}</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="order-customer-name">Nama Pelanggan *</label>
                  <input
                    type="text"
                    id="order-customer-name"
                    className="form-control"
                    placeholder="Masukkan nama Anda"
                    value={namaPelanggan}
                    onChange={(e) => setNamaPelanggan(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="order-customer-wa">Nomor WhatsApp Aktif *</label>
                  <input
                    type="tel"
                    id="order-customer-wa"
                    className="form-control"
                    placeholder="Contoh: 081234567890"
                    inputMode="numeric"
                    value={noWhatsapp}
                    onChange={(e) => setNoWhatsapp(e.target.value.replace(/\D/g, ""))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Pilih Metode Pembayaran *</label>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "4px" }}>
                    <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                      <input
                        type="radio"
                        name="metodePembayaran"
                        value="Tunai"
                        checked={metodePembayaran === "Tunai"}
                        onChange={(e) => setMetodePembayaran(e.target.value)}
                      />
                      Tunai (Bayar langsung saat mengambil barang di kasir)
                    </label>
                    <label style={{ fontWeight: 500, display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
                      <input
                        type="radio"
                        name="metodePembayaran"
                        value="QRIS"
                        checked={metodePembayaran === "QRIS"}
                        onChange={(e) => setMetodePembayaran(e.target.value)}
                      />
                      QRIS Hesea Mart (Scan QRIS toko saat pengambilan)
                    </label>
                  </div>
                </div>

                {metodePembayaran === "QRIS" && (
                  <div className="alert alert-info" style={{ fontSize: "0.84rem" }}>
                    <strong>Simulasi Pembayaran QRIS:</strong>
                    <br />
                    Pemindaian QRIS dilakukan secara langsung di meja kasir Hesea Mart saat Anda
                    mengambil pesanan.
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary btn-lg"
                  style={{ width: "100%", marginTop: "6px" }}
                  disabled={cartDetails.length === 0 || submitting}
                >
                  {submitting ? "Mengirim Pesanan..." : "Konfirmasi Pesanan Ambil di Toko"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
      <CustomerFooter />
    </>
  );
}
